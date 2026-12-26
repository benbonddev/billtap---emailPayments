# SCOPE: the scope ledger

## Triage 1

Trigger: scope growth, or the designer asks (dispatch 14; transcribed verbatim from the worker's returned text under D-010).

## Direction

The smallest coherent repair is the change set as drafted, all eight entries. C1 and C2 fix the lineage move and give one last-held rule. C3 removes supplied order. C4 to C6 handle a claim that fits several payments. C7 makes a card list what it names. C8 refuses a repeated claim kind. All six listed change entries stay in. Six chips stay out as tickets. F6's clock half and X5 are one obligation on the layer that injects the clock. Nothing here needs the owner.

The widened entries belong because the owner's request for this cycle makes it part of the item to "re-ground a recurring defect class rather than re-patch it" (SOURCE.md, Request; D-008 says the same). Two classes drive C3 to C7, and both have come back:
- (A) A supplied order reaches the result. NOTES A31 (3) closed it for the user's entries only. F2 and F6 are the same class on two more collections.
- (B) One of several fitting payments is taken by position. A30 (2) and A31 (2) closed it for entries. F2, F3 and the credit path are members that were missed.

One misreading drives most of the list: a fixed order was treated as a rule. Sorting makes a positional pick repeatable. It does not make it right. `billAttempts` is sorted, and the first of two failed payments still decides between ignore and ask (p1-g6, case G), which is why the review's dismissal of that pick does not hold. Three consequences for C3:
1. C3's order must not become the chooser. Once a claim's amounts are sorted by meaning, the fallback for a card tracked by its minimum (`decide.ts:281`) always takes `due` ahead of `statement_balance`, by the alphabet, while the two branches beside it (`:284-285`) prefer the statement balance. Where a reader takes the first or last of a sorted list as a choice (that fallback, the last overlay at `combine.ts:51-69`, failed ahead of returned in one reading), have the reader state its preference, or record the tie-break as a proposed rule with its reason. It is not an established contract.
2. The order a unit reads must be the order replay rebuilds. `decide` appends the records earlier claims create (`state.ts:93, :123, :216`) and stores that state in the context (`decide.ts:993-1001`). If C3 sorts what is supplied at entry and replay sorts the whole stored context, a later claim's readers and its replay see different orders.
3. C2 and C3 make id text a tie-break in more places. Name each as a premise: an id reads `@N:M` inside the call that creates the record and differently after S6's rename (X6).

C8's refusal is the design's own (DD-47; C6 in the handoff), so it is not a new policy. Keep the answer a user's email gets where C6 puts it, at the seam, as an ignored email. Shape the engine's check so the seam can call it and answer without catching an exception. The throw is then the caller-error path only.

The rule at its scope: at every engine entry point (`decide`, `replay`, `displace`) and for every claim kind, no supplied order decides a result. On every path that already asks (receipts, credits, corrections), a claim that fits several payments asks and names them all. A card lists every occurrence that holds a payment it names. Consumers to check:
- S6's card stamping. C7 can put a key the host read no longer has on a card, and such a key has no fingerprint (p1f-g4 Mission 1, point 4).
- S6's stored contexts and its id rename.
- The store's key order.

Beyond the listed ids:
- Class (B) is still open across collections. An email payment and a user's entry that both fit a receipt or a credit resolve to the earlier test's match, and the other is never examined (`owner.ts:444-457` ahead of `:480`; `:711-714` ahead of `:717`; p1-g3 p4b to p4d; p1f-g3 F6). Chip it or take it on purpose.
- X1 is a money-path defect in S3's own code that one `decide` call reaches. This repair does not need it, but S3's gate cannot honestly pass with it open. When it is worked is the coordinator's call.

| Item | Disposition | Reason and evidence | Follow-up | decided-by |
|---|---|---|---|---|
| C3 | `fix-now` | Class (A), which the owner's request and D-008 put inside this item. C5 and C2 already fix F2 and F6; C3 is the class. Left out, these members stay, each reproduced in the reports and each read at f91b06b: the last overlay wins (`combine.ts:51-69`; p1-g6 O3, ask or ignore); the first amount of a meaning wins (`relate.ts:141-158`, `decide.ts:281`; O7, expected $50 or $90; O8, Auto or Ask); equal-rank claims keep supply order (`decide.ts:79-83`; O10, p1f-g3 probe C, the payment's end date); other events' order reaches a receipt (`owner.ts:96-100`; p1f-g3 probe B). No contract gives any supplied collection an order (p1-g6 M21), so the three entry points are the cheapest layer. Supported inference: supply order also reaches `changes` (`decide.ts:324-326`), which DD-12's content digest covers (handoff `:299-306`); no digest code exists yet. Counterexample tested: no collection's order carries meaning by contract (events are keyed by `eventIndex`; 03:39 orders kinds, not claims within a rank), and no stored decision exists to replay differently. | Yours as drafted, with the three cautions in Direction. Proof: for each reproduced case, every permutation of every supplied collection gives equal proposals and equal replays. Which outcome is right comes from 03, never from the code. | architect-recommendation |
| C4 | `fix-now` | F3's root is that the undone-payment test is a first-match shortcut ahead of every other test (`owner.ts:423-433`). Guarding it only when a number names a live payment would re-patch: with no number, an undone and a live payment that both fit by amount and date still name only the undone one (p1-g3 a3; two undone ones, p0a and p0b). That is class (B) (03:29; A30 (2), A31 (2)). The entry keeps both existing rules: an identifier naming a live and an ended payment names the live one (A23 (1); `owner.ts:436-438`), and a different email about an undone payment asks and never records it again (`owner.ts:423`; `reviewCycle3.test.ts:80-92`). Counterexample tested: a tie with an undone payment turns an automatic attach into an ask, the direction principle 7 prefers. | Yours as drafted. The owner's two conditions for an extension apply: carry over every condition of the original path, and test the negative cases (one live match with no undone one still attaches; a number naming only an undone payment still asks about it). | architect-recommendation |
| C5 | `fix-now` | F2, plus the failed-attempt test beside it. Both set one relation from one picked failure (`owner.ts:459-462`, `:468-477`). The review dismissed the attempt test as safe. p1-g6 case G shows it is not: the pick is by payment date then id text, and the picked one's end date alone decides ignore or ask, so the same two failed payments give either outcome according to which holds the smaller id. 03:157 has a receipt dated after a failure ask. One function, one relation rule, one harm: a likely retry payment kept silently as evidence. | Yours as drafted. | architect-recommendation |
| C6 | `fix-now` | No cycle-18 finding names credits. It belongs because A31 (3) already wrote this rule for this resolver (several entries a credit could refund are all named; `owner.ts:715-733`), and the email-payment half still takes the first (`owner.ts:706-714`; p1f-g3 F1). The outcome is already an ask (03 rule 4, `:44`), so nothing new is asked of the user; only what the card names changes. Left out, the card names one payment and one cycle, and the `not_paid` answer reopens that cycle (03:114) when the refund may be the other payment's. | Yours as drafted. Same two conditions as C4. | architect-recommendation |
| C7 | `fix-now` | F4's root is one construction rule: a single-owner card lists the unit's occurrence only, while naming payments that sit elsewhere (`decide.ts:609, :618, :767`; p1-g4 V1, V3, W6, W7). DD-23 makes a card stale exactly when a revision of an occurrence it shows moves (DECISIONS:98), so an unlisted occurrence is unguarded. Fixing `which_payment_failed` alone leaves the ask cards with the same hole (W6), and C4, C5 and C6 each add cards that name several payments. The wider rule is what keeps F4's fix true against this repair's own changes. | Yours as drafted. Say what the card lists when a named payment's last-held allocation sits on a key the host read no longer has (p1f-g1 Mission 4). | architect-recommendation |
| C8 | `fix-now` | Not a new refusal. DD-47 refuses a repeated key within one interpretation (DECISIONS:176), and C6 gives the seam's answer for it: an ignored email with reason `malformed_evidence` (handoff `:641-642`). C8 refuses the same inputs for the same reason at the engine's own entry. The seam does not exist (`src/app/` holds types only), so without C8 the built engine still returns two decisions under one key, the second of which does not replay (`decide.ts:83, :118-123`; `replay.ts:43`; F5). Counterexamples tested: Phase 1 gives one payment claim per email (02:239); line items are deferred (05:109) and would carry distinct event indexes, which C8 leaves accepted (p1f-g5 Mission 4: the two-event cases were order-free and replayed). No stored decision can hold the shape: nothing at f91b06b writes a Decision outside tests. | Yours as drafted. Keep the recoverable answer at the seam (Direction) and record that half as S6's obligation. | architect-recommendation |
| F6 (device-clock part) | `other-layer` | C2 fixes the finding's first half. The clock half is real: `reversedAt` is written from `now.device` (`decide.ts:325, :841`) and ranked as text (`combine.ts:296-297`), so a device clock set back between two reversals of one payment puts its one row on the cycle it left, and the add-back of 03:161 with it. That the instant is a device instant is already decided (NOTES section 6, item 16; DD-15, DECISIONS:90). The records hold no clock-free key: allocation ids are not creation-ordered (handoff `:299-306`) and an Allocation has no ordinal (`records.ts:122-125`). Anchored time would not cover every writer, because re-decisions without an anchor still reach Reopen and Correct (handoff `:424-425`, `:440-444`). The cheap place is where the clock is injected. | Layer: S6, which supplies `now.device` and `DisplaceInput.now`, with the store keeping what that needs. Mechanism: the record instant S6 injects is never earlier than the latest instant already written in that store. In this repair: C2 names the premise under "Relies on", and the obligation and its test are recorded for S6 in `context/CONTRACTS.md` at the S3 close (D-008's route for a P3). Acceptance at S6: with the device clock set back between a reschedule and a later failure of one payment, the failure's allocation still ranks last. | architect-recommendation |
| X1 | `ticket` | A separate defect from F1, real and specified. `apply_statement` writes the expected amount and leaves the balance assertion (`state.ts:142-151`). The combined view takes the balance branch whenever an assertion exists (`combine.ts:148-159`). 03:161 has a newer statement replace it. One `decide` call reaches it (p1f-g1 Mission 2). F1's required behavior does not need it: with C1 the moved cycle adds the returned payment back, with or without a later statement. | Ticket T-X1 below: S3 engine, money path. | architect-recommendation |
| X2 | `ticket` | Three defects in `move_cycle_state`, none of them F1's cause (C1 leaves that change alone). (a) A field the source holds overwrites the successor's own, with no recency test (`state.ts:187-192`; p1f-g1 Mission 1 probe). (b) `closedRedacted` is a required boolean, so the source's `false` overwrites a successor's `true` (`state.ts:188-190`); nothing built sets it true yet (p1f-g1 Mission 3). (c) Hold instants move unchanged (`state.ts:27-30`; `displace.ts:62-70`), as A12 (2) says; 03:268 wants holds re-evaluated, and hold instants are S4's (NOTES section 0, item 2). Part (a) can read settled wrongly, but only for a successor that already holds state, which turns on S6's run order or on two keys replaced by one. | Ticket T-X2 below, in three parts with their owners. | architect-recommendation |
| X3 | `ticket` | Near class (B), but not the same rule. The rule this repair extends ends in an ask that names every candidate. A scheduled claim has no ask (03 rule 8, `:55`: Pending or Notice) and has its own stated risk rule (A29 (4)). The reproduced picks on states built writers produce change no money: evidence attached to one of two equal matches (p1f-g3 G2, G4). The two harmful shapes need a state no built writer produces (supported inference from the writers read): a payment with no allocation at all (G3; every `create_attempt` comes with an `allocate`, `decide.ts:745-750, :852-859`), and two live payments under one schedule ID (G7; a notice naming a known ID reschedules or attaches, `owner.ts:578-588`). | Ticket T-X3 below. | architect-recommendation |
| X4 | `ticket` | Both halves sit on the several-bills path, which F4 did not report and C7 does not touch. `several()` builds its cards from occurrences only, so a Reconcile or Review card there names no payment at all, and a bill's own several-payment result is cut to its first occurrence (`decide.ts:664-692`; p1-g4 W1, W2). The past-due shift is applied to a single owner only (`decide.ts:557-562`; W10b). Either fix needs a decision on how a bill pick and a payment pick share one card, and what `act` does for these cards is unspecified (p1f-g4 Mission 3). | Ticket T-X4 below. | architect-recommendation |
| X5 | `other-layer` | The same concern as F6's clock half. | One obligation, carried by F6's row; no separate ticket. The chip's acceptance is the S6 test named there. | architect-recommendation |
| X6 | `ticket` | Not a defect in built behavior: the rename is S6's and S6 does not exist. It matters here as a premise, because C2 and C3 make id text a tie-break. The ids a decision reads (`@N:M`, `state.ts:9-12`) are stored in its context (`decide.ts:993-1001`) and in `owner` (`owner.ts:151-153`; observed in p1f-g6 Mission 5, not re-run here). | Ticket T-X6 below: an obligation on S6. The drafted acceptance (rename every field, `inputs` included) would change the ids replay sorts by; the ticket restates it as the replay promise. | architect-recommendation |
| X7 | `ticket` | After C3 the order no longer decides, so principle 3 is met. What remains is input that breaks the claim's own shape rule (one amount of its kind for a payment claim, handoff `:195`), which nothing yet produces (no parser exists). Unlike C8, no decision says what happens to it: C6 names only a repeated key. Refusing is one option. 02:239's treatment of several candidate amounts (no amount, so the receipt asks) is another, and fits principle 5 better. That choice belongs to the seam's design. | Ticket T-X7 below. In this repair, C3 names the premise. | architect-recommendation |

### Tickets

**T-X1. A newer statement does not replace a balance assertion** (S3 engine; money path; found by fix-C18)
- Observed: as in the row. Probe: an assertion of $0 as of 09-20, then a statement of 10-01 with $150 due, still reads settled (p1f-g1 Mission 2, rows 1 to 3).
- Expected: 03:161, last sentence; 07 "The combined view" for the arithmetic.
- Acceptance:
  - A statement dated after the assertion's date, with an amount due, sets what the cycle owes from that statement.
  - One dated on or before it changes nothing (the older case is already pinned, `reviewCycle13.test.ts:62-75`).
  - A $0.00 statement still closes.
  - The ticket states which payments the replacing figure nets, taken from 03 and 07 and not from the code.
- Note: S3 cannot honestly close with this open.

**T-X2. The lineage move's cycle fields** (found by fix-C18)
- (a) The target already holds state. DD-09 is silent, so decide and record the rule. Cases: a successor holding a newer statement; two keys replaced by one. Either the engine merges by recency, or S6 guarantees displacement runs before any decision reads the new key. Say which. Owner: S3 engine with S6's run order. Money path.
- (b) Redaction. A successor's `closedRedacted` and `openRedacted` survive a move. The gate (`displace.ts:43-47`) and the moved list (`state.ts:27-30`) become one list; today a cycle holding only redaction fields or `closedAsOf` is never moved (p1-g1 M03). Owner: S3 engine. Due no later than FEAT-002's data controls, the first writer.
- (c) Holds. After a move to a new due date the hold is re-evaluated (03:268). Owner: S4 for the instants, S6's `reevaluate` for the re-decision (NOTES section 7). Until then, say what the moved instants mean.

**T-X3. A scheduled notice that fits several payments** (S3 engine, `owner.ts:564-601`; found by fix-C18)
- Decide first: what a scheduled claim does when several payments fit. 03 gives it no ask.
- Acceptance: no notice reschedules or attaches to one of several fitting payments by position; G3's state creates no third payment; a single match behaves as today.
- Note: no money changes on states built writers produce. Revisit reach when S4 and S6 add writers.

**T-X4. Several candidate bills: corrections and past due** (S3 `several()` with S6's `act`; found by fix-C18)
- (i) A Reconcile or Review card for several bills names each bill's candidate payments and every occurrence that holds one (03:69; DD-23). Design it with what `act` does for a bill pick followed by a payment pick.
- (ii) A past-due claim that several bills could own: decide the outcome and the cycle. The single path takes the previous cycle (`decide.ts:558-562`); 03 states nothing for this case.
- Acceptance: W2's card names bill A's second occurrence and both of its candidate payments; W10b's options name the cycle the single path names.

**T-X6. Ids across S6's rename** (obligation on S6: `context/CONTRACTS.md` at the S3 close, and `items/FEAT-001-S6.md`)
- Acceptance:
  - A decision whose context holds records created earlier in the same call replays to its recorded rule and outcome after the commit.
  - No stored `owner` or change still points at a provisional id.
  - A tie the engine breaks by id resolves in replay as it did when decided.

**T-X7. A payment claim with two amounts of its meaning** (obligation on the seam's design: S6, C6)
- Decide: refuse it as malformed evidence, or read it as no amount so the receipt asks (02:239).
- Acceptance: such a claim never reaches Auto, a hold or a recorded amount.

### Evidence and gaps

- Verified by reading at f91b06b: every `path:line` above. Reproductions are the research reports'; I ran none.
- Supported inference, not verified: supply order reaching the content digest (no digest code exists); "no built writer produces" for X3's two shapes (derived from the writers read, not enumerated by a run).
- Not read: BillTap's product vision and engineering vision. The app repository is not on this machine and anonymous read was refused. I did not attach it, because it also holds the prior email-payments code D-003 keeps out of this work. No row rests on them: the module's order of authority puts its own specs first for product behavior.
- Not built, so known from design text only: S6, the seam (`ingestEvidence`) and FEAT-002's parser.
- Deployment facts: none recorded (AUTHORITY.md, 2026-12-04). No row rests on a population outside the repository. C8's point about stored decisions rests on source, not on a deployment fact.
- D-008 and D-010 were read on `main` (39c3250); the item branch's `DECISIONS.md` stops at D-007. SOURCE.md's quotation of D-008 matches.

### Provenance

```yaml
status: complete
consult_mode: delegated
model: claude-fable-5-2   # the reference profile names Opus at xhigh; the designer's model is not visible to me
tree:
  - repository: /home/claude/billtap---emailpayments-src   # worktree: src/, context/, AUTHORITY.md
    head: "HEAD f91b06bc17197723cd85dcfa5470a7666c38262e"
    uncommitted_paths_read: []
  - repository: /home/claude/agent-os
    head: "HEAD 7956a2931a082567eda67bb1bea927310bc1b834"
    uncommitted_paths_read: []
  - repository: /home/claude/billtap---emailpayments   # decisions/ read from main 39c32507f33dd4beae5106433a4252059ee34574
    head: "HEAD 6ad03df7db65331f7ca0b091656b5a935d5cfc1f (item/FEAT-001-S3)"
    uncommitted_paths_read:   # working-tree, uncommitted: items/FEAT-001-S3/fix-C18/dispatch/14-architect-triage-1/in/
      - {path: in/TRIAGE.md, sha256: 75de27899a440911b3890da380ba136203ea4d2edc95e55c29faed20cdd643bf}
      - {path: in/SOURCE.md, sha256: 13138a37a7e7c2ff55bf5e8d6c725f423a36728344cb768acb38415304c8d20b}
      - {path: in/CHANGE.md, sha256: 0740d012553deda11ca64bd1364d8daed9802a5fcbad2f42a4a2912b5d187da5}
      - {path: in/CHIPS.md, sha256: 58652ef14ee58529e1cbefeb5e94013582d88d5f1aea2b7b123116ce336707fb}
      - {path: in/CONTEXT.md, sha256: ee24c0ac6c5c0bea39067ed83b6299a840bf9a1478a04d06f4d006d87a883dad}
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
  - repository: /home/claude/billtap---emailpayments-design   # fixed copies, not a Git repository
    head: "none"
    uncommitted_paths_read:
      - {path: FEAT-001-design-08_HANDOFF.md, sha256: 8d879455896dc7c65c4d17e1f9339bfd7473627a3122a8552c21d2d954c168e1}
      - {path: FEAT-001-design-04_DECISIONS.md, sha256: 00d86b5124b80f10e8ece5f1efac2cd35e37dc72c214f4200e774fb6b41e98df}
      - {path: FEAT-001-S3-DESIGN-NOTES.md, sha256: 818c7d54a9f043d1ce7e57f312ca27316fd459a8e419f8de5aa8e777ae6fa4f5}
# Heads and digests were rechecked before return and had not moved.
```

## Triage 2

Trigger: an item sent again, reopened by ruling D-011 (dispatch 16; transcribed verbatim from the worker's returned text under D-010).

## Direction

Both items stay in this repair. D-011 puts the newer-statement rule in the item, and the rule is 03's own. C9 sits at the right layer, the write. Its "After" is the part to change, before impact research is spent on it.

One misreading drives both rows: "replaces" was drafted as "removes". Deleting the assertion sends the cycle to the expected branch, which subtracts every counted payment on the cycle (`combine.ts:160-163`). That arithmetic assumes each counted payment came after the statement that set the amount. It holds for a cycle's first statement, because the window opens at that statement (03:140). It does not hold for a newer one. A cycle that holds an assertion nearly always has earlier payments: on the path `decide` alone reaches, the assertion is the $0.00 of a statement that closed a paid cycle (`unclose`, `decide.ts:635-645`). 05 MN-62 forbids the result: "A statement's balance is never reduced again by payments it already reflects."

What each reading gives, in dollars still owed (f91b06b, scratch probe; the last column is worked by hand from 03:161 and MN-62):

| Case | Today | Assertion deleted (C9 as drafted) | Newer figure held as of its date | By hand |
|---|---|---|---|---|
| A. Paid $100 Oct 26; $0.00 statement Oct 28; returned Nov 2; statement Nov 6, $135 due | 100 | 135 | 135 | 135 |
| D. Paid $60 Oct 20 and $40 Oct 26; $0.00 statement Oct 28; the $40 returned Nov 2; statement Nov 6, $40 due | 40 | 0, settled | 40 | 40 |
| D, then the $60 returned Nov 10 | 100 | 40 | 100 | 100 |
| E. As A, then paid $100 Nov 4; statement Nov 6, $150 due | 0, settled | 50 | 150 | 150 |

C9 as drafted fixes E only in part, and turns D, which reads correctly today, into a false "settled".

The smallest coherent repair, as I see it: keep C9, and have the newer statement's amount stand as the cycle's balance as of that statement's date, in place of the older assertion. The assertion is replaced, not deleted. 03:161's own rules then go on applying to the newer statement: earlier payments are not subtracted again, a return dated after it adds back, and a return dated only by a later sent time still reconciles (`decide.ts:433-435` needs a date to compare). The balance branch already does this arithmetic, S-42 E and F pin it for a newer past-due figure (`combined.test.ts:165-177`), and `set_balance_assertion` exists (`types.ts:179-184`). This is counsel. The mechanism is the designer's.

That reading departs from one clause of D-011: "so what the cycle owes then follows 07 ... step 5 without a statement balance". The clause is the coordinator's inference, not spec text and not the owner's words. D-011's ordering half stands. Specs govern behavior ahead of a ruling, so the coordinator amends the clause by a later ruling, recorded as a proposed rule with its reason. No owner question arises: 03:161, MN-62 and principle 7 settle the direction. List the ruling for the owner at S3's close, because 03:19, 07:205 and 07:378 say only a past-due statement sets a statement balance.

The rule at its scope: a dated figure from a verified statement (past due, $0.00 or an amount due) is the cycle's balance as of that date. The newest one governs (NOTES A27). It is reduced only by payments that took effect after its date, and a return dated after it adds back. Consumers to check:
- `EmailCycleView.balanceAsOf`, documented as "a past-due statement" (`src/app/types.ts:95`; 07:205), for S6's `cycleViews` and FEAT-002's wording.
- `matchAmount` (`relate.ts:171-176`), which feeds Auto from the remaining amount.
- `unclose`'s "older" test (`decide.ts:640`).
- The same-date tie, which is a proposed tie-break, not a contract.

Beyond the listed ids, two neighbours read settled at f91b06b while the newest verified statement says money is due. Neither holds an assertion, so neither is in D-011's words:
- **B.** Receipt $100 (Auto), $0.00 statement Oct 28, statement Nov 6 with $35 due: settled, basis `expected`. The A28 (1) lift clears the closure (`decide.ts:894-899`), then `combine.ts:162` subtracts the Oct 26 payment. Three verified emails through `decide`. This is case E's state before any return, and NOTES A30 (1) already reads that closure as a $0.00 balance as of its date. I would take it with C9 on purpose, through a SCOPE line. Otherwise the same two statements owe $35 after a reopen and nothing without one.
- **C.** Statement $100, the user's $60 entry of Nov 1, statement Nov 8 with "$40 due": settled. Here 07:378 read to the letter gives the built figure and MN-62 the other, and the engine cannot tell a net amount from a restated one. Chip it; it needs a decision first.

D-011's reason, no known false "settled" in S3's own engine, applies to both. When they are worked is the coordinator's call.

| Item | Disposition | Reason and evidence | Follow-up | decided-by |
|---|---|---|---|---|
| X1 | `fix-now` | Triage 1 ticketed it because F1's required behavior does not need it. D-011 changes the item's required behavior, not that finding (coordinator, 2026-12-06, `decisions/DECISIONS.md` on `main` f2ff55c; SOURCE.md's quotation matches). Ordering is the coordinator's to decide (AUTHORITY.md, owner's wording of 2026-12-05). The rule is the governing contract's: 03:161, last sentence. Left out, a verified newer statement's amount is ignored on any cycle holding an assertion: `apply_statement` writes `expected` and leaves the assertion (`state.ts:142-151`), and the balance branch runs first (`combine.ts:148-159`). Observed through `decide` alone: case E reads settled with $150 stated due, and case A reads $100 with $135 stated due (also p1f-g1 Mission 2; p1-g1 M06). No cheaper layer: the reader cannot tell which statement wrote `expected`, which holds no date (`records.ts:188-190`), and `statementDate` advances on statements that set no amount (`decide.ts:879, :888-893`). Nothing persists a `CycleState` outside tests (VERIFICATION-1, header), so no stored state needs remediation; that rests on source, not on a deployment fact. Counterexample tested: a statement lands only on a cycle due on or after its date (`decide.ts:494-496`), so the population I can show is the cycle a $0.00 statement closed and a failure reopened, which is F1's own. A past-due assertion reaches it only where `previousOccurrence` returns a cycle not yet due (`owner.ts:205-206`); not reproduced. | The designer's, with C9. Correct the chip's acceptance line: it pins basis `expected` and "less payments counted against `expected`", the reading C9's row questions. State each figure by rule from 03:161 and MN-62. Negative cases the owner's request asks of an extension: an older statement changes nothing (pinned, `reviewCycle13.test.ts:62-75`); the same statement read again changes nothing; a newer statement that sets no amount leaves the assertion; a $0.00 statement still closes. | architect-recommendation |
| C9 | `fix-now` | The entry belongs: it is X1's mechanism, at the only layer that knows which statement is writing (X1's row). As drafted it does not deliver the required behavior on reachable states. Its After has the cycle read "what it owes from the newer statement's `expected`", which is `expected` less every counted payment (`combine.ts:160-163`). Observed on the engine's own arithmetic, by deleting the assertion from the state `decide` left: D reads settled where today's code and 03:161 give $40; E reads $50 where the statement says $150; a return dated after the newer statement adds nothing back, against 03:161. Each breaks MN-62 (05:499). The slice's own settled reading of the sentence C9 cites is a new figure and date, with earlier payments left unsubtracted (`items/FEAT-001-S3/scenarios/S-42.md`, cases E and F: "The newer assertion wholly replaces the older"). Confidence: verified for the code and the probes. Supported inference that an amount-due statement takes the same as-of reading as a past-due one, since S-42 pins only the past-due case. Conflicting to the letter between 07:378's last sentence and MN-62; principle 7 resolves it toward never subtracting again. Counterexample to my own counsel: a second statement that restates the gross amount would then overstate what is owed by the payments before it. That costs a reminder, the error principle 7 prefers, and such a statement cannot be told from a net one. | Yours to revise; I recommend the as-of reading in Direction. (1) Say in the entry which payments the replacing figure nets, from 03:161 and MN-62. (2) Departing from D-011's clause needs the coordinator's amending ruling first. (3) Impact questions c1 were written on the entry as drafted; ask them again for C9 once it changes. (4) Acceptance: cases A, D, E and the late return, figures worked by hand from 03; the same-date and no-amount statements named; S-42 E and F still pass. (5) Say whether the `clear_closure` lift beside it (case B) is in or out, through a SCOPE line. | architect-recommendation |

### Evidence and gaps

- Verified by reading at f91b06b: every `path:line` above.
- Observed: a scratch probe in a disposable copy (`/tmp/triage2/repo`, a `git archive` of f91b06b; `npm ci`; `npx jest src/engine/__tests__/zzTriage2.test.ts`). It prints and asserts nothing. Cases A, B, C and E run through `decide` and `applyChanges` only. D starts from two stored accepted payments, because a partial payment is recorded only by an Ask's answer (S6's `act`, not built).
- The "deleted" and "held as of its date" columns are hand-edited states read by `combineFacts`. C9 is not built, so they are not the output of any change.
- The "by hand" column is my working from 03:161 and MN-62. It is a reading for the designer to confirm, not an established contract.
- Reports: p1-g1, p1f-g1 and VERIFICATION-1 read end to end. The other ten were searched for the statement, assertion and closure paths, and the matching sections read. None tests a newer statement against a cycle that holds a counted payment.
- Not read: BillTap's product and engineering visions. The app repository is not on this machine, and D-003 keeps its prior email code out of this work. No row rests on them.
- Deployment facts: none recorded (AUTHORITY.md, 2026-12-04). No row rests on a population outside the repositories.
- Not opened: `DIAGNOSIS.md`, `CHANGELOG.md`, the register.
- The workspace branch moved from e9a3ac5 to 96e9fb9 during this triage (the coordinator's records for round c1). Nothing I read changed; heads and digests were rechecked before return.

### Provenance

```yaml
status: complete
consult_mode: delegated
model: claude-fable-5-2   # the reference profile names Opus at xhigh; the designer's model is not visible to me
tree:
  - repository: /home/claude/billtap---emailpayments-src   # worktree: src/, context/, items/FEAT-001-S3/scenarios/
    head: "HEAD f91b06bc17197723cd85dcfa5470a7666c38262e"
    uncommitted_paths_read: []
  - repository: /home/claude/agent-os
    head: "HEAD 7956a2931a082567eda67bb1bea927310bc1b834"
    uncommitted_paths_read: []
  - repository: /home/claude/billtap---emailpayments   # decisions/ read from main f2ff55c834522d36241764a1edfac5bdd799bbc5; AUTHORITY.md clean
    head: "HEAD 96e9fb982caa340dadd0009623469b09afa66e24 (item/FEAT-001-S3; e9a3ac5 when the run began)"
    uncommitted_paths_read:   # working-tree, uncommitted: items/FEAT-001-S3/fix-C18/dispatch/16-architect-triage-2/in/
      - {path: in/TRIAGE.md, sha256: 02303c83fe00820411f4c586635f9d419c327b21a0a4c8a8a6282e0b03336430}
      - {path: in/SOURCE.md, sha256: b967a1e8078720293b5594c5fdb3f65cb8cc4e2f935e9f777f288386c6e6df2a}
      - {path: in/CHANGE.md, sha256: 3d09857b5e1e65317e8db88d66f7e22d7e32611032b2d0e0a83cd2f9d1b6ab29}
      - {path: in/CHIPS.md, sha256: 201fa274cbae6e91628c70bacb44e2b642e6a80b17f4ac7f9cce571af9cf02f4}
      - {path: in/SCOPE.md, sha256: f71090b56718679c859299747315c6278f05050dd3f5b89c1f1357c8cf53ae06}
      - {path: in/CONTEXT.md, sha256: ee24c0ac6c5c0bea39067ed83b6299a840bf9a1478a04d06f4d006d87a883dad}
      - {path: in/VERIFICATION-1.md, sha256: ca9a58d3cc8d8382357d14e3ff98ad444145057a89957592842233de6f32a656}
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
  - repository: /home/claude/billtap---emailpayments-design   # fixed copies, not a Git repository
    head: "none"
    uncommitted_paths_read:
      - {path: FEAT-001-design-08_HANDOFF.md, sha256: 8d879455896dc7c65c4d17e1f9339bfd7473627a3122a8552c21d2d954c168e1}
      - {path: FEAT-001-design-04_DECISIONS.md, sha256: 00d86b5124b80f10e8ece5f1efac2cd35e37dc72c214f4200e774fb6b41e98df}
      - {path: FEAT-001-S3-DESIGN-NOTES.md, sha256: 818c7d54a9f043d1ce7e57f312ca27316fd459a8e419f8de5aa8e777ae6fa4f5}
```

## Triage 3

Trigger: approach (the lineage's first `ready-for-gate`, heavy rung), with the settle moves' `SCOPE` lines (dispatch 50; transcribed verbatim from the worker's returned text under D-010).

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

## Triage 4

## Direction

Keep the cycle-18 repair focused on payment placement, deterministic decisions, sound claim amounts, and actionable cards. Include both reading orders of the earlier-cycle $0.00 past-due case. D-014 covers that case already. Its statement-first order changes whether the engine identifies the returned payment, so arithmetic on a correctly linked return alone cannot satisfy the ruling. Give the designer the required outcome and preserve 03’s watch, trust, unique-match and ambiguity conditions.

C3 should give each monetary reader the amount that the claim actually asserts. Canonical order makes a selection repeatable. The field meaning and applicable rule determine whether the selected value can affect money. Preserve the sequence of evidence links and the order of operations. Compare captured input, proposal and replay when permuting membership lists. Validate read-before-write boundaries on the exported entry points covered by the guarantee.

Keep C8’s new-evidence guard, and separate its recoverable C6 seam response from historical replay. The two pinned trees establish what the code can produce and what the replay entry can consume. They leave external retention unresolved. The same distinction applies to C3’s changes to otherwise decodable older inputs. A version tag of `1` by itself cannot establish which reader can reproduce a decision. Remove the unverified “no store or device holds one” premise in `APPROACH.md:55` and any claim derived from it. The open decision card concerns the retained population and the reader it needs.

| Item | Disposition | Reason and evidence | Follow-up | decided-by |
|---|---|---|---|---|
| C3 | `fix-now` | F2, 03:21, principle 3 and the owner’s instruction to re-ground the class govern. **Verified current**: `canonical.ts:28–40,69–123` sorts outer keys and uses plain JSON only on ties. Nested membership lists are still carried in context (`decide.ts:1046–1063`). They also affect whole-parent tie text and stored record equality, even when a standalone result repeats (e1-gC M04–M05). Exported `resolveOwner` still reads raw input (`owner.ts:112–129`). Current scheduled fallback reaches link, money, schedule writes and holds (`owner.ts:277,553–608`, `decide.ts:333–345,889–926`). A balance-only match can produce a scheduled attempt or hold. The credit fallback can ask about the wrong payment. Selecting non-paid money only for a receipt’s card preserves its Ask and paid-source boundary (e1-gA M01–M02, e1-gB M03, 02:237–239, 05 “Field meaning”). All three differ from changing the watch or receipt ownership rule. | Keep purpose-specific selectors in the ordinary decide, replay and owner paths, including same-email and reported failures. Pin wrong-meaning/unsupported currency, explicit zero, the documented sole usable correction amount, two alternatives with no preferred correction amount, independent ID routes and matching display provenance. The extractor owns any qualified scheduled fallback and its provenance. Test full proposal and captured context equality over the added unordered lists, optional absence and duplicate membership, with evidence sequences fixed. For direct `applyChanges`, normalize sources before a covered positional read or state and demonstrate its canonical-input precondition: its overlay carry-forward reads input order before sorting the result (`state.ts:201–226`). Verify the same invariant where S6 feeds the combined reader. The existing reducer preserves a correction it receives. The schema and generic store can admit conflicting overlays, so record S6’s writer invariant and its scope explicitly (c5-g3 M19, `combine.ts:49–70`), without claiming that ID text means “latest.” Keep statement precedence and equal-rank choices explicit as proposed in the existing decisions record, and route historical replay exposure with C8/X17. | architect-recommendation |
| C8 | `owner` | DD-47 and HANDOFF:195,641–642 settle fresh input. **Verified current**: `decide.ts:128–169` and `replay.ts:25–28` diagnose both kinds separately, throwing before evaluation. C6’s ignored reason applies to a repeated claim key. An event-index collision is a seam grouping error. Same kinds in distinct events or interpretations remain valid (`reviewCycle18.test.ts:729–765`). **Unverified exposure**: the historical engine produced indistinguishable same-kind subjects and could save a non-focal collision or lose a focal one during proposal capture. The generic store can hold those contexts and the shallow decoder can pass them on to the latest replay guard. Older shape revisions also reused version 1. Current in-tree wiring ends at in-process engine proposals and separate generic store fixtures. G found no external population evidence either way. `f91b06b:src/engine/decide.ts:74–134,963–1003`, current `replay.ts:25–28,71–85`, (REPORT-source-change-1f-g3.md), `SOURCE.md:233–239`. | See the C8 decision card. Keep the authorized fresh guard and negative controls while this is answered. S6 keeps the C6 reply for repeated keys and owns the diagnostic response to its own repeated index. Historical replay is the open side of this row. A collision dropped by old capture needs original producer evidence to recover. | owner-pending |
| X2 | `ticket` | Verified on both pins: `move_cycle_state` overlays every defined source field and carries hold instants (`state.ts:26–35,185–198` current). Source false can clear successor redaction. Several source moves can still collide; canonical source ordering makes the winner predictable (`displace.ts:51–78`, source-change-1-g1 M01). DD-09 and 03’s bill-edit rule guide that work, and D-011 explicitly keeps T-X2 outside this repair. Even the reachable live-allocation counterexample with a populated destination exercises the successor’s merge of field authority, independently of retaining the ended allocation that F1 reports. | Keep **T-X2** with lineage-state ownership in S6 `reevaluate`, S3’s move reducer and S4 hold scheduling. Pin a successor with a newer figure, redaction staying attached to the right closure, concurrent successor state and hold re-evaluation. Include X21’s separate payment identity path below. | architect-recommendation |
| X3 | `ticket` | Same-amount schedule first picks and an allocation-less first hit remain distinct from the receipt/failure ambiguity rule. 03 rule 8 and “Several candidates” give schedules Pending or Notice, with A29(4) defining their risk rule. p1f-g3 G2–G7 reproduced first-match/evidence placement and seeded the harmful unallocated hit. The normal schedule writer creates and allocates together on initial creation, while reschedule has separate placement rules (`decide.ts:889–926`). C3 closes wrong-meaning money dependence and D-011 leaves T-X3 outside. | Keep **T-X3**, S3 schedule ownership with S4. Pin duplicate prevention when the first fit lacks an allocation and the Notice/hold consequence for competing fits, using naturally producible histories where available. | architect-recommendation |
| X4 | `ticket` | A several-bill path can collapse each bill’s results and omit the single-owner past-due shift (p1-g4 W2/W10b, current `decide.ts` several builder vs single-owner prior-cycle placement). DD-47 gives that event a separate unresolved-owner picker. F4’s result is a known bill with several payments, and D-011 explicitly keeps T-X4 outside. The strongest case is a bill pick whose subsequent payment or earlier-cycle choice has to be reconstructed. That choice is part of the post-pick contract. | Keep **T-X4**, S6’s bill-picker/re-decision contract with S3’s candidates. Preserve each interpretation’s correction options through the bill pick and test the past-due option against actual single-owner cycle placement. | architect-recommendation |
| X5 | `other-layer` | F6 includes the clock assumption. `decide.ts` stamps reversals from injected device time, and `allocation.ts:31–55` ranks ended allocations by their instants. The rollback probe changes the winner (p1-g2 M09). A same-instant cross-commit tie is the stronger counterexample to “nondecreasing” and can leave ID text choosing the older holding cycle. 06’s injected clock and frozen last-held rule authorize a shared ordering fact. | Keep the F6 obligation at S6’s committing/injection layer. Pin that an end mark in a later commit for the same attempt is strictly later than the retained marks, including under clock rollback or equal ticks. Preserve capture for replay. Read the same winner in row placement and ownership. | architect-recommendation |
| X6 | `ticket` | DD-12 makes permanent IDs the commit owner’s job. Context copies prior state and owner refs, and `state.ts:9–12` can produce `@N:M` before that commit. Renaming text can flip a tie even if every field was renamed (p1f-g6 M05, c1f-gB M01, current `decide.ts:1038–1063`). D-011 keeps T-X6 outside this repair. | Keep **T-X6**, S6’s proposal-to-Decision mapping. Preserve the identifiers or ordering facts the recorded computation read, prove replay through real commit and codec on provisional/permanent ties, and map live references to permanent records. | architect-recommendation |
| X7 | `ticket` | HANDOFF:195 expects one payment amount, while C2’s array schema accepts several. Equal-meaning values still reach a deterministic tie (`canonical.ts:43–48`, e1-gA M01). DD-47’s existing refusal covers repeated keys, and D-011 expressly routes T-X7 outside this repair. Two distinct statement fields and two amounts with the same payment meaning are different cases. | Keep **T-X7**, FEAT-002 extraction with S6 seam. Pin an ambiguous payment amount and a valid multi-field statement. Use 02:239’s no-amount/Ask rule where its generic extraction conditions hold. Record any additional producer behavior through that work’s authority. | architect-recommendation |
| X8 | `ticket` | The email-attempt branch precedes the host-entry branch for both claim kinds (`owner.ts` receipt and credit resolvers, p1f-g3 F6). R3 owes a choice among genuinely distinct plausible transfers. DD-27 and DD-30 say a paired attempt and user entry describe one transfer, and the receipt/credit probe alone cannot establish that two records are two transfers. Applying ambiguity indiscriminately would send the repeat-confirmation case to a redundant question. This cross-source identity choice is separate from F2/F3’s reported and same-class ties. | Draft **T-X8**, S6’s DD-27 link with S3 ownership. After honoring explicit linkage and DD-34 exclusions, pin a linked pair and two explicitly separate but otherwise fitting transfers for receipt and credit, in both input orders. | architect-recommendation |
| X9 | `ticket` | Reproduced by triage 2 case C: $100 statement, $60 paid, then $40 stated due reads $0 in the expected-minus-payments branch (`combine.ts:160–168`). D-012 expressly excludes a plain second statement on a cycle with no earlier balance figure. The same face amount can be net of that payment or an independent restatement. MN-62 governs a payment the figure actually reflects. | Draft **T-X9**, statement semantics with S3 and FEAT-002 extraction. Establish which evidence distinguishes a net figure from a restatement, then pin both with $60 before $40, reverse read order, and an ambiguous case under the applicable decision. Keep the known false-settled case visible to S3’s close review. | architect-recommendation |
| X10 | `ticket` | The non-receipt resolvers still exclude withdrawn attempts, and the scheduled notice can create a new attempt and hold (c1-gC C-M07 P3–P5). F3 concerns the receipt’s precedence. Spec 03 Undo fixes recorded rejection and copy behavior, while S6 will produce real `withdrawn` history through Undo. A new notice is materially different from the rejected email’s copy. | Keep **T-X10**, S6 Undo with S3 claim-specific ownership. Pin notice, failure and credit naming the undone transfer, including copied and genuinely new evidence. Establish the specified action for each and preserve rejection; prevent a second schedule or hold for the same transfer. | architect-recommendation |
| X11 | `ticket` | DD-09(6) allows a return or later lineage, but the engine skips a source with `displacedAt` before checking `replaces` (`displace.ts:61–63`). Probes cover returned keys, back-and-away and late successor (c1-gA A-M06, c1-gD D-M05, c1f-gD M04). The new canonical tie selects a repeatable successor; DD-09/H-03 still need to resolve two successors claiming one key. F1 fixes what an eligible move carries. The retained marker/picker lifecycle remains separate. | Keep **T-X11**, S6 `reevaluate` and the host lineage contract with S3 displacement. Pin late lineage, key returning, move back then away, and two successors. A returned pick option leaves a suspension intact until the authorized pick or lineage transition. | architect-recommendation |
| X13 | `ticket` | DD-47’s amended `:owner` result carries one unresolved event while its owner is selected (HANDOFF:428–433). S6 owns subsequent claim re-decision. Separately `resolveOwner` still returns a first-cycle answer where `decide` gives cycle candidates (current `owner.ts:112–129`, c1-gD cross-mission 1, v1-g1 M01). C3’s ordering fixes how each reads, while this gap concerns the representation of several owners. | Keep **T-X13**. S6 accounts for the claims pending the pick and applies the correct claims afterward. C4’s S3 owner surface should agree with `decide` on an otherwise identical multi-cycle input, with no automatic decision before selection. | architect-recommendation |
| X14 | `ticket` | 07 combined view steps 4–5 give the expected amount and the remaining amount distinct calculations, and `combineFacts` exposes both (`combine.ts:142–175`). c2-g2 M05 and c2-g3 Q1 found reopened cycles showing owed 0 and remaining $100. The latter drives engine decisions. The user-facing meaning of displaying both belongs to the surfaces consuming the two fields. | Keep **T-X14**, S6 `cycleViews` and the host combined reader. Pin the displayed/qualified amounts for the reopened $0 closure and a past-due balance alongside statement expected. Work the figures from 07. | architect-recommendation |
| X15 | `ticket` | D-013 orders equal-date/equal-amount idempotency and the specific lift of a $0 “nothing due” closure by a positive figure, and explicitly leaves other same-date conflicts to T-X15 (`SOURCE.md:191–199`). The past-due writer can still differ; the `skipped` closure and deciding a past-due email twice need their own S6 controls (c3-g5 M26; c2-g1 6.3). A27(1) already permits a statement to supply its window date separately from balance age. | Keep **T-X15**, S3 statement writers and S6 Skip/copy. Bring one same-date figure rule to the appropriate owner with D-013’s proposed rule. Test competing figures in both orders, user Skip preservation and duplicate ingest. Keep the A27(1) window rule. | architect-recommendation |
| X16 | `ticket` | c2-g1 / triage 3’s probes show undated $0 closing in one order and a date-unknown Reconcile in the other. D-014 explicitly governs statements with a date. An undated statement can reach the engine through typed input and the complete parser is future work. Spec 03:160 supplies an Ask condition when the dates cannot be read, alongside the statement row’s closure behavior. This is a separate undated-evidence path. | Keep **T-X16**, S3 and FEAT-002’s parser. Establish date provenance and the recoverable question/no-closure behavior for an undated statement or sent-date-only return, then pin both orders and a qualifying dated control. Include X26. | architect-recommendation |
| X17 | `other-layer` | **Verified current**: `records.ts:134–152` has a `rulesVersion` field, and bare `replay.ts:25–64` recomputes with the current code from its two arguments. Source-change-1-g3 M05 shows even structurally valid version-1 records can produce different matching facts or fail selection across pins. The pure calculator lacks the producer identity needed to choose an older replay contract. Prospective version issuance and dispatch belong at the S6 Decision write/read boundary; C8 covers the outstanding retained-population decision. | Carry **T-X17** as an S6 Decision persistence/replay obligation. Store the rules and calendar interpretation used, version actual context shape changes, and pin same-version reproduction plus explicit handling of an unavailable historical version through codec/store/replay. Verify before issuing decisions. Source G leaves external retention open, so an eventual historical read/remediation is conditional on C8’s evidence. | architect-recommendation |
| X18 | `ticket` | A verified credit can ask about a payment with a different confirmation number, or a failed or already paired host entry (c3-g3 M16–M17, `owner.ts:704–739`). 03 rule 4 treats a credit amount and identification by number as alternatives, while a different refund reference can be legitimate. Every observed result needs a user answer before money changes. C3’s credit-only amount and C6’s candidate enumeration do not settle which transfers can fit. | Keep **T-X18**, S3 credit ownership with S6 pairing. Pin the credit’s own reference versus a conflicting payment reference and failed/paired entries, plus the legitimate amount-only and number-only cases under the recorded rule. | architect-recommendation |
| X19 | `ticket` | The statement amount contract and S3’s notes leave different expectations for a minimum-only statement with no card target. 03 Statement permits a qualifying minimum; S3 notes:320–323 and A28(3) specify targeted expected and keeping qualifying minimum separately. The latter can affect an Ask (c4-g2 M08, current `relate.ts:174–181`, `decide.ts` statement write). C3 needs a stable selection and provenance; it does not need to choose this product policy. | Keep **T-X19**, S3 statement facts with FEAT-002 interpretation and H-06. Reconcile the three settings with the spec owner and pin expected and stored minimum independently, including the Ask affected by a retained minimum. | architect-recommendation |
| X20 | `ticket` | `owner.ts:337–338` and `combine.ts:99–103` pick different ended linked rows; c4-g2 M05 B15/D3 seeded the difference. The current correction writer also writes a failed overlay when it links the pair, and the reader takes the overlay’s date (`decide.ts:366–401`, `combine.ts:104–118`). DD-27’s future link writer owns the actual one-transfer invariant. Neither pin exposes a supported path producing the seeded two-ended-link selection without the overlay. | Keep **T-X20**, S6 DD-27 with S3 read consequences. Demonstrate at the link/write boundary that a host entry has one transfer or define a shared effective failure date for both consumers and test the link and balance add-back. No exposure inference from the fixture. | architect-recommendation |
| X21 | `ticket` | **Verified current**: displace carries allocations and cycle fields and takes no pending payments (`displace.ts:13–21,72–78`); on the successor `cycleFacts` filters DD-34 exclusions by the unchanged pending occurrence (`combine.ts:381–384`). The historical probe reached $50 falsely due when the host entry followed the successor, and the shared pairing also feeds a later incorrect failure overlay (CLOSURE-C1-7-6:18–42). DD-34 remains a module obligation. D-011 leaves the successor-state ticket outside, and DD-09’s frozen move contract enumerates allocations/CycleState, with DD-21 giving a `saving` request its original identity. A newly admitted ended allocation cannot on its own make an ended payment pairable. For the recorded case, H-03 gives no host placement assurance. | Add to **T-X2**, S6 pending/link/lineage with H-03 and DD-21. Test both a recorded manual payment whose host entry follows the successor and an interrupted `saving` request. Preserve the exclusion in combined, correction candidate and overlay paths. Establish host behavior with a contract-suite case and preserve idempotent request identity. Use the same ticket for R-C1-7. | architect-recommendation |
| X22 | `ticket` | The no-lineage branch suspends a live scheduled allocation and the combined reader offers only accepted suspended attempts as `needsPlacing` (`displace.ts:82–99`, `combine.ts:301–319,368–378`; v1-g4 M10 P4). DD-09(1) describes suspension for accepted payments. A confirming receipt can later make it visible, which leaves an interim scheduled payment invisible. C1 repairs the lineage branch and C2 fixes old suspension marks after a real reversal, independently of what a live schedule should become on disappearance. | Add to **T-X11**, S3/S6 displaced schedule lifecycle with S4 holds. Pin schedule visibility and reminder terms through no-lineage displacement and later receipt or cancellation, preserving the accepted-payment picker. | architect-recommendation |
| X23 | `ticket` | Current `displace.ts:84–99` sums the suspended allocations on the displaced key. The $40 split probe displayed $10 while $30 stayed live (v1-g4 M10 P4). DD-09(2) promises to place the suspended payment on choice; displaying $40 alone would also misstate the $10 being placed. The wording and partial-placement contract are distinct from F4’s card stamps and C7’s option/key correspondence. | Add to **T-X11**, S6 picker action and FEAT-002 wording. Verify the amount and action describe the portion being placed, leave the live $30 alone, and explain the full payment where needed. | architect-recommendation |
| X24 | `other-layer` | F4/R4 depends on a listed cycle revision reaching the card checker when money on that cycle changes. HANDOFF C3a and DD-23 require the overlay’s user-payment occurrence. The `Overlay` row lacks that key; the store raises its bill only and explicitly assigns occurrence mapping to S6 (D-007, project/DECISIONS:195–197, `store/effects.ts:119–123`). Other writes can incidentally raise the cycle, while an overlay-only edit is the discriminating case. A bill guard or unchanged host fingerprint does not establish the card’s cycle stamp on that case. | S6’s overlay commit mapping with the store’s revision finalizer. Use the host read to resolve affected occurrence keys and raise them in the same commit. At the final action boundary prove that an overlay-only mutation on the second named cycle makes an existing two-cycle card stale, that a no-op preserves stamps and an unrelated occurrence leaves the card usable. Record the obligation until built and observed. | architect-recommendation |
| X25 | `ticket` | 02:239’s Phase 1 one-payment-claim wording conflicts with explicit SEQ-40’s two transfers in one email. SEQ-35 pins same-day correction precedence and does not itself require the messages to be one email. HANDOFF:428–435 supports distinct kinds; C8 retains them. The conflict occurs at the intended parser producer and does not authorize dropping a valid engine input. | Draft **T-X25**, FEAT-002 parser and the 02/05 text owner, with S6 ingest. Reconcile the Phase 1 wording with SEQ-40 and the separate later line-item scope. Pin the two identified transfers as one commit, and independently prove SEQ-35 across arrival orders. | architect-recommendation |
| X26 | `ticket` | Historic probe P14 (v1-g6 M14–M15) and current `combine.ts:149–159` agree that an ended row with an unknown date cannot be classified into the balance add-back. 03:161 settles known dates and the sent-date/Reconcile branch, but a date-free persisted end and an unknown producer version are different. D-014 authorizes the dated statement path, and X26 concerns missing correction date/provenance. | Add to **T-X16**, correction writer/record contract and S3 balance read. Define which date evidence survives withdrawal, failure or disconnect and how an unknown correction date reaches a recoverable outcome. Pin accepted, known-before, known-after and unknown-date cases for both overlays and email rows. | architect-recommendation |
| X27 | `fix-now` | D-014 explicitly covers earlier cycles an eligible dated $0 past-due amount would close and says a later failed payment remains owed in either read order (`SOURCE.md:182–189`). The proposed C18-10b checks return first only (`DESIGN.md:502`). The audit observed the reverse order for both a stored email attempt and a user entry: the Nov statement sets Oct 20 as its window, moves the Oct 10 payment’s watch end to Oct 24, and makes the Oct 25 return alert on Nov without changing Oct’s settled $0 (`REPORT-p2-g5.md:440–469,2205–2237,2269–2295`). Current `relate.ts:75–91,110–119` and `owner.ts:630–662,689–700` retain that route. A generic alert leaves the wrong cycle and amount in place. C10’s closure guard cannot correct a payment that was never matched. This is the same acceptance case and a reachable false paid, even with the lineage defect fixed. | Keep with C10’s owning slice and research the watch/matching seam. Pin C18-10b in both read orders on email and host payment forms, starting from independently specified $100 due after the recognized return. Keep the ordinary watch bounds, trust and unique-match rules and test ambiguity, genuinely too-late returns and distinct payments. A genuinely ambiguous return uses the established reconciliation path and names the affected cycle. If the design requires a new watch policy or a weaker reading of D-014, bring that specific choice to its owner. | architect-recommendation |
| X28 | `ticket` | Source and the C5 acceptance distinguish failure candidates within an applicable tier from priority across tiers (`owner.ts:424–479`, `CHANGE.md:159–179`, `DESIGN.md:452–457`). A21(2) gives a report’s number/amount routes and its dated consequence, while it leaves the rank against a live or undone amount tie open. A23 protects a live exact-number match. The cross-tier result can miss a question or attach evidence to the wrong live payment; it does not authorize another payment in the observed cases. C18-5f’s mixed-case proof within tiers, including differing failure dates, remains owed. | Draft **T-X28**, S3 receipt ownership with S6’s reported-failure producer. Specify the rank for a number-tied report versus live/undone amount ties and a numbered ended attempt, with exact-number live control, two report dates, and no automatic revival. Test arrival orders and whether a report represents the same failure as a stored attempt; preserve C18-5f. | architect-recommendation |
| R-C1-7 | `ticket` | The raised behavior and DD-34 consequence are confirmed by the X21 trace and closure probe. The raise’s claim about the ticket is stale for this candidate (`DESIGN.md:45–48`). The finding needs the host entry to follow the moved key, which H-03 does not specify. DD-34 must hold when it does, including failure of the separate email payment. C1’s broadened ended-allocation gate does not make an ended attempt eligible for pairing (`combine.ts:218–227`). | One record with **T-X2 / X21**, including the wrong failure-overlay scenario and retry identity. Carry the host condition to the H-03 contract suite and the S6 integration obligation. | architect-recommendation |

## C8 decision card

**FEAT-001-S3 cycle-18 repair**

**Stage — scope triage on historical replay**

**Status — decision needed**

Did a build before the current guard retain claim Decisions outside the repository fixtures, on devices or in an exported or replayable store? The guard for new evidence is settled. An older row can share the same version tag while its replay inputs produce a different result, contain a repeated claim key, or lose an event during capture.

- **Confirm none.** Record a dated deployment fact covering those builds and retained stores. Proceed with the existing guard and require version-aware issuance before the first S6 writer. Keep the known source-built fixture repro as a regression.
- **Check retention.** Identify or authorize an on-device/build inventory with the producer build, earliest retained payload layout and whether a supported replay path consumes it. Keep message contents on-device. If retained records exist, preserve their read contract with the identified producer’s replay path or address records whose captured data cannot identify the original decision under explicit authority.

**Recommended — Check retention**, unless the owner can already verify the first option. The inventory needs producer version plus retained context shape, and pre-capture event evidence only where a collision was discarded.

**If you do nothing** — The historical replay disposition stays open. The new-evidence guard and other authorized design work can continue. The current evidence does not support compatibility clearance or an exclusion based on an empty population.

[Design](../in/DESIGN.md) · [Retained-payload research](../in/REPORT-source-change-1f-g3.md)

## Evidence provenance

The two application roots are the current and historical facts respectively. Source citations without an explicit old revision use the current root. The research packet, source excerpts and project-context copies in the dispatch are **working-tree, uncommitted** unless Git identifies them as tracked at the recorded workspace head. Read the governing rules and the cited source directly. Surveyed all research, impact and verification reports by mission and read the passages needed to discriminate the rows. Historical observations and scratch reproductions are attributed to their reports. This consult used static checks and did not rerun those probes. The separate BillTap reference and any external data store were unavailable for this dispatch.

The native dispatch selected `gpt-6.2-sol / xhigh`, the explicitly preserved pin in `in/project/STANDING.md:20–26` and `roles-chatgpt.yaml`. The workspace records a separate model from the designer’s Astra role. This run is below the method’s reference architecture tier and is provisional under the skill’s default standard. The preserved pin is owner-directed; it does not constitute a tier-equivalent substitution.

The workspace HEAD moved from `66dccda7a30e085379d7859c705fb412bcae5d7e` to `c2064d52604862d5a5a99c26080bec3c516f95e5` during intake when the coordinator checkpointed other dispatch inputs. The scoped recheck below records the final workspace head and revalidates the packet, method and both application inputs. The reference copies are outside Git and are pinned by the SHA-256 values in `SOURCE.md:277–279`.

Heads, evidence status and 172 file digests were rechecked immediately before writing. The application pins and evidence bytes agreed with intake.

```yaml
status: blocked
consult_mode: delegated
model: gpt-6.2-sol
reasoning_effort: xhigh
tree:
  - repository: /workspace/scratch/628c0886f810/emailpayments-resume
    head: "c2064d52604862d5a5a99c26080bec3c516f95e5"
    uncommitted_paths_read:
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/APPROACH.md
        sha256: d2cc857294f2b9a262df09969ce93ad8e674d5f2d9a82a86730dc5ec93d4797d
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/CHANGE.md
        sha256: 7cef72678a1b984c7a8e126595cdc4ec5206794874788d4846d9e70fc847e97d
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/CHIPS.md
        sha256: cd8b30c2307ad88a61120c3e217b1113f9e7d33638d59d4a931725cd7fee67e6
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/CLOSURE-C1-7-6.md
        sha256: 67e3281baf8d8a3801b7f04b5b0f6b8c2e4bd35d6f118d0b596716d0f807e777
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/CONTEXT.md
        sha256: 9f7f374241d7e79d84e91a353415a096f8facf76ecab2871f563910336e10219
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/DESIGN.md
        sha256: cc93c498c63de400c47e4a528a31a496ea9f0619b55ffa27fd698457a2abe54d
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/IMPACT-c1-gA.md
        sha256: 148f6f63c3fca8668567d2be21e11d9598f91d076af8c2ebc67cd10b6bee727d
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/IMPACT-c1-gB.md
        sha256: b2062995f87e099269e453bae75ab9bedac8cb41f3339797c851eec71ecf6db7
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/IMPACT-c1-gC.md
        sha256: e415cd2af09d59cd149b12881c707eec0660c03b46b5573d35a1162431d3963b
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/IMPACT-c1-gD.md
        sha256: eabac61f9c4f67fc01e14516cf06a47805a1efe2c5b5ea0e5d31bf7b6a01cf92
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/IMPACT-c1-gE.md
        sha256: 9bed76ffd72ca069fcfa9da34ede0053977973615928b5df5c32a081be46d16e
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/IMPACT-c1-gF.md
        sha256: e633f92a8493b2ba9d92c0be6db5d156b53316a0c16570a4feee8ab9b335b01e
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/IMPACT-c1-gG.md
        sha256: d8a501c943b7a4661611844a4a955fca79502a34d1bbdee3bcab6c95f891941d
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/IMPACT-c1f-gA.md
        sha256: 554a9c5c294a8a0fbcf4ba882478d575113d17a0540f1a73375efc960d61f844
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/IMPACT-c1f-gB.md
        sha256: 128bbdceb709fd1f672391815f5151b3d0107596a306a774aa98e24d2c782e29
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/IMPACT-c1f-gC.md
        sha256: eed0f5cdc7cd30fb55fa5350b979384ef245f0844f43c051c6919e47f7977b3d
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/IMPACT-c1f-gD.md
        sha256: c682e2cd7131048b8a08c228b1f022a3fdbadf3bea1711d5758706be57ad87a1
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/IMPACT-c1f-gE.md
        sha256: 4ba9185476520ac2c54c2aae3b7596a62b14ab5f59d8b04eb8f985e6388d9c77
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/IMPACT-c1f-gG.md
        sha256: 164607a9ccb96bb358b1b65df1b2a28aef54f5e9556287f1a1405281e0669b44
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/IMPACT-c2-g1.md
        sha256: d5288d0b624ef59025a005e4a0fa52646a3c617ae31aade993f5ffa264726897
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/IMPACT-c2-g2.md
        sha256: 48f24b3f43edd57ccf46574bb30268cf12dbb3681ca2bd4292defbca32cb8662
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/IMPACT-c2-g3.md
        sha256: 15f603922f221679cde02f9d6dd574954a79a71ffc7deb0634324eed2de9a44c
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/IMPACT-c2-g4.md
        sha256: 00447580df05d5a70c80115a1f068e704df8d501880eda7ab8ba2aebd74779f7
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/IMPACT-c3-g1.md
        sha256: 696e32807c294e110c782b196da1139e73542aea58a7b2597a5cbdbaaf1ace8f
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/IMPACT-c3-g2.md
        sha256: e143579056906b69a26d38d12a849c1bfdbcdabb4d8ffa82503950f624dab714
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/IMPACT-c3-g3.md
        sha256: 172b716c3e0af53e8e3ae7967a3538ad57096db82602bc123b769672082ef0d4
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/IMPACT-c3-g4.md
        sha256: 21c02808515dc1da4898c9f9d3e352e6920479a2521af846fbd2f139ac7633ac
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/IMPACT-c3-g5.md
        sha256: 0abaceb1b0eb7e168872ff59b87f460214e0f02a240c9c6ebc62134daf93d41b
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/IMPACT-c3-g6.md
        sha256: b9a077c05c704cbb9009599d255e784e517e4f9993e60e2430e5f38a607c7cbc
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/IMPACT-c4-g1.md
        sha256: 705d16da799fe8f2f30588d7a4fee5f0d81bb3e84a670e6110747fa380f2acb7
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/IMPACT-c4-g2.md
        sha256: bfb2d9afd98a9eaafbc0bd0a483496ac51ada99862ea5f5d3a540c11d87dabfd
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/IMPACT-c4-g3.md
        sha256: 05bfef40bee758960d5a717122e8b138bedde2e0afb4db31707d3b08a334552f
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/IMPACT-c4-g4.md
        sha256: a3793d36444a6a3a2406cca23356bfe1a84e1eabf2bc5503ecc0b2a1d3f48564
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/IMPACT-c4-g5.md
        sha256: 62916da105738e2879b28bcb3690ad5e3b2af345c6536af3b3ec03eb194d7d87
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/IMPACT-c5-g1.md
        sha256: 120eaf2591dd2078d127c44e579239b753c01593d430afce9c2f768605f39bcf
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/IMPACT-c5-g2.md
        sha256: 38bedfad915d3d84b57ce7006d26ec02f05c335f3221011c82296119356f711c
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/IMPACT-c5-g3.md
        sha256: 77ab98d500fb79a2879e2514f07d721e427f1cb64dde64730ddc13abe276bb74
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/IMPACT-c5-g4.md
        sha256: ee34c23d2324940a76e0e4d8f1073fd181299d99a8b1b2c9ab330375895873c6
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/IMPACT-c5-g5.md
        sha256: 530d80cb2c51d4f8b4f75069029d1fde3c5027fffa7730aba0798d9695764840
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/IMPACT-c5-g6.md
        sha256: 22b71c6c363727d6c5543ba9a6f9064f667a95e7fd9310caa61e0926527d82b3
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/IMPACT-c5-g7.md
        sha256: fbad33c880e016b37421970e4c55cf0a9f33f3849e9da3bf2b3ac7ea5e45352f
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/RAISE-C1-7.md
        sha256: 654d3ef15086bed374b050e2d99d1cf0179a0c7f7bb571e71baede9bc9304ee5
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/RAISE-C7-1.md
        sha256: 9bd2c66307a9b945e032b0b1af87e250cb80d20c35b1f9b5338d519c462b71f4
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/RAISE-C7-2.md
        sha256: 7d2673d1e70a681a8940d0d6c068304743d18e2b64ab13a32de840c5ba59d6b2
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/REPORT-e1-gA.md
        sha256: baf69d0afb25508040af4db151e13608f0e6bb20c5c8851f51e1ccdb0026d432
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/REPORT-e1-gB.md
        sha256: a2249d3bb26685a2f22fff2de8650888b7f433aae59aa2190288b088cb64aa08
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/REPORT-e1-gC.md
        sha256: 9fdcd923b309241de443a209a81fe4a5db22619d4a683b8895b389ef0b79e191
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/REPORT-p1-g1.md
        sha256: 519c70d1f28543995c6cdf1662748e0d52220608c58a7150353989d546c615f1
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/REPORT-p1-g2.md
        sha256: 5f81c78dfdcf8fb8b4177bf93685ba1b3936f05ff204af3526d00d1a065bed7d
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/REPORT-p1-g3.md
        sha256: 19d226dcce0d043ea444f96114bc62ca8a8a609c56e1d25305c545b6c5702d07
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/REPORT-p1-g4.md
        sha256: d0aba617a8694cafd9f0dd0cb5726e3b1522e45cd6ad10c251a3aba59b8381a1
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/REPORT-p1-g5.md
        sha256: afb853cc1a6ce61d38416d88d75fe51f95184426d815d9d447b996703beaaa68
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/REPORT-p1-g6.md
        sha256: 6b568c52c2d8a06d6ef9f27f1c1c7dea926bf63b9971a938c9cd15323a278ebe
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/REPORT-p1f-g1.md
        sha256: 61761da78c19026d442ad0d58927afaa40e53670b89f8102f1411f72939d700c
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/REPORT-p1f-g2.md
        sha256: 8ffac1d38ea68aa4e9724971bf10deab4a78f9840e272778c64e4af4a468f711
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/REPORT-p1f-g3.md
        sha256: 590aa6d706140938c662112e1bf07fe90ee56eb3f3cb12d77f4c2dee94ba7fce
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/REPORT-p1f-g4.md
        sha256: 316d0aec7335978b309a45ed30e89d84a775a858e6d3816d7e9b66aed3cd2746
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/REPORT-p1f-g5.md
        sha256: e7578c402a7209ab570d50df7f5110835dfacba5b316ea57c8e31b3fa995e998
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/REPORT-p1f-g6.md
        sha256: 6e2da73ae39292a87b541acf52c911e1ea1aa90f55ac05665b464491ead19390
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/REPORT-p2-g1.md
        sha256: 90f6e8f32d9034a7d4eee96d85c353e22e52f9e7b2026868be9d47c44b0fbead
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/REPORT-p2-g2.md
        sha256: 9b3192ffcf8d53ec4c80048cae88487c7b34dec4a1f2c2d0af034dcf17d313b9
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/REPORT-p2-g3.md
        sha256: bcc1beeed13feaab6dbc0f35664a1b4bbc24a3858eadd59fff9a840565d99380
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/REPORT-p2-g4.md
        sha256: cfc8f8fe5da2c7a3568fd27da1bf26d0295cd938183c322c0e1f2cb8841aed28
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/REPORT-p2-g5.md
        sha256: aa3446cf9b28aa3b2c6fb8054be432edb2d9e6e0c4ac03467c3a4e1df3a801bb
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/REPORT-source-change-1-g1.md
        sha256: 25365b6f3b58ed0df52c249cdd7382c3aa425b8a5019f7b3744a57cd47213a11
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/REPORT-source-change-1-g2.md
        sha256: 1b977115c74dbbffeb52ec536bc1db7d3648d80aca427f9044d2ef959352d83c
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/REPORT-source-change-1-g3.md
        sha256: 0c8cb453cce3a7068478bf0a5517a333abc777926cb88e2692102a7651f2e384
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/REPORT-source-change-1f-g3.md
        sha256: 4a129c591e41d5ae79edd53d33f4d696a0f15cd6177e688b3a3d0fdc54f627b9
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/REPORT-v1-g1.md
        sha256: 56321da1637696fa0cb0cdbe2b8aabe3298562da7c7c56b1626d2086a006bd9b
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/REPORT-v1-g2.md
        sha256: b525c7766cc4ccfadf79a41cf1fd3cc8f8a6ebcd395b367d4084a62ecdab62d5
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/REPORT-v1-g3.md
        sha256: a8bb4e60bc220c7ae31d3fe68d86d7fd495f4b0aca7af8a0531b7baa8b79cac9
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/REPORT-v1-g4.md
        sha256: d4c1aa695ec1c56d69fbd1ec658c77df2b1cdec369603770b9588364fe3f6d8c
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/REPORT-v1-g5.md
        sha256: 81b841724d690c9e76ec65248628a4ba1f688d2b8165718d36a822e922bd7cbe
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/REPORT-v1-g6.md
        sha256: 77eda5afc3b63cac95ca4c7aaa0c7cbbd453bf76d96d0aae64e2358abc0cdf3f
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/REPORT-v1-g7.md
        sha256: ea93f514e6de8ce650a0a336cc3e0429ea0e983aa88eab04a8fcbcd3f07bde80
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/SCOPE.md
        sha256: 216f41ae3da8147cdaba65be48618787bef6fb298555d3071f5b9b117c45ab95
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/SOURCE.md
        sha256: 466799d1e0f7daf4a9d969bc2925b984d9783f43bb1150a180acfff897915add
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/TRIAGE.md
        sha256: bd80c4b92f4c5acf59b84bebe4f2cee8ac3c67370fd24dd9c0844233a0afd2a7
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/VERIFICATION-1.md
        sha256: ca9a58d3cc8d8382357d14e3ff98ad444145057a89957592842233de6f32a656
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/VERIFICATION-2.md
        sha256: 3695b17681a09124cdeb336c7ae08376365d32dbb0a7ecdc7cf12dc77fdb3af6
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/VERIFICATION-3.md
        sha256: 4a0e53cccc0f67fc09be925066ba91954fecae485de65edc1f635988609d6d88
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/project/AGENTS.md
        sha256: 5fa33fcf4624608ac49832db83ad96c8367b659899d428d710ec0a0b9754148e
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/project/AUTHORITY.md
        sha256: 2d394bf60c10c125a3837af3703720f70d8996879fd95e315bc814fc15068fd4
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/project/CONTRACTS.md
        sha256: d01ca7c5d6b46c0e5625c34ab08c7126fd587b804184bc4f86b67d0c29dec01d
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/project/DECISIONS.md
        sha256: 5b076c50eeda1e7bef82dd16151eaba4bb03a5075031a2ad94b42d320fac3f49
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/project/HOST-REFERENCE.md
        sha256: afb84db29c046ea7f1a1f10f3cd47bcb70319876e51bafed731f3a36b9801830
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/project/MODULE.md
        sha256: d8a5ef20bd2f28abc338dfbf3cb256a0aed04c191fded8a5fbc37b05a1d04f49
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/project/SCOPE.md
        sha256: 28526ec250f47cf18f744a3c366905828581a7d0ae6eb6308c676ced05d996f2
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/project/STANDING.md
        sha256: e334f2273b1bb03837ebdbbfba1110656c33c106fb992e683ed2848f245bb105
      - path: items/FEAT-001-S3/fix-C18/dispatch/97-architect-triage-4/in/project/roles-chatgpt.yaml
        sha256: 32d6b82d482903ae2ad1906b83bb4f170cd58716530b65e712982aeb84dc266d
  - repository: /workspace/scratch/628c0886f810/emailpayments-resume-src
    head: "7fede5571de0c24d696acc5c96f7fd839d2dc526"
    uncommitted_paths_read: []
  - repository: /workspace/scratch/628c0886f810/emailpayments-resume-before-fix
    head: "f91b06bc17197723cd85dcfa5470a7666c38262e"
    uncommitted_paths_read: []
reference_copies:
  - path: /workspace/scratch/628c0886f810/emailpayments-resume-design/04_DECISIONS.md
    source_head: "f91b06bc17197723cd85dcfa5470a7666c38262e"
    sha256: 00d86b5124b80f10e8ece5f1efac2cd35e37dc72c214f4200e774fb6b41e98df
  - path: /workspace/scratch/628c0886f810/emailpayments-resume-design/08_HANDOFF.md
    source_head: "f91b06bc17197723cd85dcfa5470a7666c38262e"
    sha256: 8d879455896dc7c65c4d17e1f9339bfd7473627a3122a8552c21d2d954c168e1
  - path: /workspace/scratch/628c0886f810/emailpayments-resume-design/S3-DESIGN-NOTES.md
    source_head: "f91b06bc17197723cd85dcfa5470a7666c38262e"
    sha256: 818c7d54a9f043d1ce7e57f312ca27316fd459a8e419f8de5aa8e777ae6fa4f5
```

## Triage 10

## Direction

Keep the existing four-slice repair. Complete payment-group membership before choosing an anchor, retain qualified dated-zero evidence independently of permission to close an earlier cycle, and reproduce the original decision unit from the inputs its selection and evaluation actually read. The shared error is treating a convenient representative or a selected outcome as if it contained all the evidence needed by the next operation.

D-014's earlier-cycle result needs both correct payment matching and the retained zero cutoff. A larger matching interval alone can leave the wrong amount; a closure guard alone cannot correct an unmatched payment. Keep ordinary receipt/schedule/credit windows and earlier-sender authority intact. The correction-specific mechanism is the designer's technical choice to substantiate through impact and the scoped gate, not an algorithm selected by the owner or cleared by this triage.

DF-01 removes the outstanding historical-retention question for this repository. It does not remove a current producer's replay obligation. The C8 row below addresses the historical remediation side reopened by Triage 4; C8's already-authorized fresh-input guards remain required and built. The positive covered-balance path and earlier-revision past-due path are independent work, with the tickets drafted below. No host implementation or migration is authorized.

This is a fresh triage 10 on the supplied evidence. It neither reconstructs nor attributes decisions to the unavailable triages 5–9. It establishes scope recommendations, not implementation or gate clearance.

~~~yaml
status: complete
consult_mode: delegated
model: gpt-6.1-sol
reasoning_effort: xhigh
isolation: procedural
tree:
  - repository: /workspace/scratch/628c0886f810/emailpayments-resume
    head: "ea5ba772550870ea255d28b277b5c5cb51511d42"
    uncommitted_paths_read:
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/APPROACH.md
        sha256: cfced301f43d82b374447c14b201b439e5de938a699cfe782bb344b7f4522d5d
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/CHANGE.md
        sha256: c26ca911396a5f35b970298c47268514afdb7f6f628f90d4613168ef26d2dee8
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/CONTEXT.md
        sha256: a2afedf340b3cc6a89afa2ba578461e8dacdf757d99d0971c81386235f766536
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/DESIGN.md
        sha256: 7ae3e6158339d8416903af8305f97fe2fbf0be25e1b1161960b2d4b1554bffa7
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/IMPACT-c1-gA.md
        sha256: 148f6f63c3fca8668567d2be21e11d9598f91d076af8c2ebc67cd10b6bee727d
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/IMPACT-c1-gB.md
        sha256: b2062995f87e099269e453bae75ab9bedac8cb41f3339797c851eec71ecf6db7
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/IMPACT-c1-gC.md
        sha256: e415cd2af09d59cd149b12881c707eec0660c03b46b5573d35a1162431d3963b
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/IMPACT-c1-gD.md
        sha256: eabac61f9c4f67fc01e14516cf06a47805a1efe2c5b5ea0e5d31bf7b6a01cf92
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/IMPACT-c1-gE.md
        sha256: 9bed76ffd72ca069fcfa9da34ede0053977973615928b5df5c32a081be46d16e
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/IMPACT-c1-gF.md
        sha256: e633f92a8493b2ba9d92c0be6db5d156b53316a0c16570a4feee8ab9b335b01e
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/IMPACT-c1-gG.md
        sha256: d8a501c943b7a4661611844a4a955fca79502a34d1bbdee3bcab6c95f891941d
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/IMPACT-c1f-gA.md
        sha256: 554a9c5c294a8a0fbcf4ba882478d575113d17a0540f1a73375efc960d61f844
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/IMPACT-c1f-gB.md
        sha256: 128bbdceb709fd1f672391815f5151b3d0107596a306a774aa98e24d2c782e29
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/IMPACT-c1f-gC.md
        sha256: eed0f5cdc7cd30fb55fa5350b979384ef245f0844f43c051c6919e47f7977b3d
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/IMPACT-c1f-gD.md
        sha256: c682e2cd7131048b8a08c228b1f022a3fdbadf3bea1711d5758706be57ad87a1
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/IMPACT-c1f-gE.md
        sha256: 4ba9185476520ac2c54c2aae3b7596a62b14ab5f59d8b04eb8f985e6388d9c77
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/IMPACT-c1f-gG.md
        sha256: 164607a9ccb96bb358b1b65df1b2a28aef54f5e9556287f1a1405281e0669b44
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/IMPACT-c2-g1.md
        sha256: d5288d0b624ef59025a005e4a0fa52646a3c617ae31aade993f5ffa264726897
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/IMPACT-c2-g2.md
        sha256: 48f24b3f43edd57ccf46574bb30268cf12dbb3681ca2bd4292defbca32cb8662
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/IMPACT-c2-g3.md
        sha256: 15f603922f221679cde02f9d6dd574954a79a71ffc7deb0634324eed2de9a44c
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/IMPACT-c2-g4.md
        sha256: 00447580df05d5a70c80115a1f068e704df8d501880eda7ab8ba2aebd74779f7
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/IMPACT-c3-g1.md
        sha256: 696e32807c294e110c782b196da1139e73542aea58a7b2597a5cbdbaaf1ace8f
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/IMPACT-c3-g2.md
        sha256: e143579056906b69a26d38d12a849c1bfdbcdabb4d8ffa82503950f624dab714
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/IMPACT-c3-g3.md
        sha256: 172b716c3e0af53e8e3ae7967a3538ad57096db82602bc123b769672082ef0d4
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/IMPACT-c3-g4.md
        sha256: 21c02808515dc1da4898c9f9d3e352e6920479a2521af846fbd2f139ac7633ac
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/IMPACT-c3-g5.md
        sha256: 0abaceb1b0eb7e168872ff59b87f460214e0f02a240c9c6ebc62134daf93d41b
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/IMPACT-c3-g6.md
        sha256: b9a077c05c704cbb9009599d255e784e517e4f9993e60e2430e5f38a607c7cbc
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/IMPACT-c4-g1.md
        sha256: 705d16da799fe8f2f30588d7a4fee5f0d81bb3e84a670e6110747fa380f2acb7
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/IMPACT-c4-g2.md
        sha256: bfb2d9afd98a9eaafbc0bd0a483496ac51ada99862ea5f5d3a540c11d87dabfd
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/IMPACT-c4-g3.md
        sha256: 05bfef40bee758960d5a717122e8b138bedde2e0afb4db31707d3b08a334552f
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/IMPACT-c4-g4.md
        sha256: a3793d36444a6a3a2406cca23356bfe1a84e1eabf2bc5503ecc0b2a1d3f48564
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/IMPACT-c4-g5.md
        sha256: 62916da105738e2879b28bcb3690ad5e3b2af345c6536af3b3ec03eb194d7d87
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/IMPACT-c5-g1.md
        sha256: 120eaf2591dd2078d127c44e579239b753c01593d430afce9c2f768605f39bcf
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/IMPACT-c5-g2.md
        sha256: 38bedfad915d3d84b57ce7006d26ec02f05c335f3221011c82296119356f711c
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/IMPACT-c5-g3.md
        sha256: 77ab98d500fb79a2879e2514f07d721e427f1cb64dde64730ddc13abe276bb74
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/IMPACT-c5-g4.md
        sha256: ee34c23d2324940a76e0e4d8f1073fd181299d99a8b1b2c9ab330375895873c6
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/IMPACT-c5-g5.md
        sha256: 530d80cb2c51d4f8b4f75069029d1fde3c5027fffa7730aba0798d9695764840
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/IMPACT-c5-g6.md
        sha256: 22b71c6c363727d6c5543ba9a6f9064f667a95e7fd9310caa61e0926527d82b3
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/IMPACT-c5-g7.md
        sha256: fbad33c880e016b37421970e4c55cf0a9f33f3849e9da3bf2b3ac7ea5e45352f
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/project/AUTHORITY.md
        sha256: 66d0d8b1b0d0bfd41607fabf846e78c21e2bff019a574147aff3791de9688d57
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/project/context/CONTRACTS.md
        sha256: d01ca7c5d6b46c0e5625c34ab08c7126fd587b804184bc4f86b67d0c29dec01d
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/project/context/HOST-REFERENCE.md
        sha256: afb84db29c046ea7f1a1f10f3cd47bcb70319876e51bafed731f3a36b9801830
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/project/context/MODULE.md
        sha256: 66767d7fdda07f25d6a0beeda973906b072aea03f8d5f80065df16700da7d73d
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/project/context/SCOPE.md
        sha256: 28526ec250f47cf18f744a3c366905828581a7d0ae6eb6308c676ced05d996f2
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/project/decisions/DECISIONS.md
        sha256: 5b076c50eeda1e7bef82dd16151eaba4bb03a5075031a2ad94b42d320fac3f49
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/project/roles/chatgpt.yaml
        sha256: e118ddc6302f857b37f3feb05b31077dd483e4288218f4069fd64e5dcca16bb6
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/project/STANDING.md
        sha256: e334f2273b1bb03837ebdbbfba1110656c33c106fb992e683ed2848f245bb105
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/project/WORKSPACE.yaml
        sha256: af0c21912f78492fa52b2efc5d73df5f1444f35beb0a2d3130675cfa7ed96599
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/RAISE-X29-recovery.md
        sha256: 94e0b518e824fe8716891d41b5bbf93f129a98ccfff0583bca1be0ccacafd849
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/RAISE-X30-recovery.md
        sha256: 2c50f5cbc59866ed545cd67571fb28fd2ee1bfd8f1b7185a1da6de3e8d64d6d6
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/RAISE-X31-recovery.md
        sha256: 55209a39fd9d667f22fbe34f6d60653068d65c5e6e71d4bfeb131e50e06e3e05
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/RAISE-X32-recovery.md
        sha256: 93b71ce377648c63fbd37043351c87aba94a91f49b041d6f27532066bc410ae2
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/REPORT-e1-gA.md
        sha256: baf69d0afb25508040af4db151e13608f0e6bb20c5c8851f51e1ccdb0026d432
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/REPORT-e1-gB.md
        sha256: a2249d3bb26685a2f22fff2de8650888b7f433aae59aa2190288b088cb64aa08
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/REPORT-e1-gC.md
        sha256: 9fdcd923b309241de443a209a81fe4a5db22619d4a683b8895b389ef0b79e191
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/REPORT-p1-g1.md
        sha256: 519c70d1f28543995c6cdf1662748e0d52220608c58a7150353989d546c615f1
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/REPORT-p1-g2.md
        sha256: 5f81c78dfdcf8fb8b4177bf93685ba1b3936f05ff204af3526d00d1a065bed7d
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/REPORT-p1-g3.md
        sha256: 19d226dcce0d043ea444f96114bc62ca8a8a609c56e1d25305c545b6c5702d07
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/REPORT-p1-g4.md
        sha256: d0aba617a8694cafd9f0dd0cb5726e3b1522e45cd6ad10c251a3aba59b8381a1
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/REPORT-p1-g5.md
        sha256: afb853cc1a6ce61d38416d88d75fe51f95184426d815d9d447b996703beaaa68
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/REPORT-p1-g6.md
        sha256: 6b568c52c2d8a06d6ef9f27f1c1c7dea926bf63b9971a938c9cd15323a278ebe
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/REPORT-p1f-g1.md
        sha256: 61761da78c19026d442ad0d58927afaa40e53670b89f8102f1411f72939d700c
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/REPORT-p1f-g2.md
        sha256: 8ffac1d38ea68aa4e9724971bf10deab4a78f9840e272778c64e4af4a468f711
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/REPORT-p1f-g3.md
        sha256: 590aa6d706140938c662112e1bf07fe90ee56eb3f3cb12d77f4c2dee94ba7fce
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/REPORT-p1f-g4.md
        sha256: 316d0aec7335978b309a45ed30e89d84a775a858e6d3816d7e9b66aed3cd2746
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/REPORT-p1f-g5.md
        sha256: e7578c402a7209ab570d50df7f5110835dfacba5b316ea57c8e31b3fa995e998
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/REPORT-p1f-g6.md
        sha256: 6e2da73ae39292a87b541acf52c911e1ea1aa90f55ac05665b464491ead19390
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/REPORT-p2-g1.md
        sha256: 90f6e8f32d9034a7d4eee96d85c353e22e52f9e7b2026868be9d47c44b0fbead
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/REPORT-p2-g2.md
        sha256: 9b3192ffcf8d53ec4c80048cae88487c7b34dec4a1f2c2d0af034dcf17d313b9
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/REPORT-p2-g3.md
        sha256: bcc1beeed13feaab6dbc0f35664a1b4bbc24a3858eadd59fff9a840565d99380
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/REPORT-p2-g4.md
        sha256: cfc8f8fe5da2c7a3568fd27da1bf26d0295cd938183c322c0e1f2cb8841aed28
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/REPORT-p2-g5.md
        sha256: aa3446cf9b28aa3b2c6fb8054be432edb2d9e6e0c4ac03467c3a4e1df3a801bb
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/REPORT-recovery-r1-g1.md
        sha256: 61566e92ae486c8b3f2c8c99e2dd7a722d397db8ae112ce382e736f5836edea2
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/REPORT-recovery-r1-g2.md
        sha256: 76790a9eddcc275e3066e6491b48ad1ac5ab1e7e40e0c5b8967078496e480a6a
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/REPORT-recovery-r1-g3.md
        sha256: 2710d3cf1f4c4fdc409b11ef760b27650319137b5a19657e5536e3d6639024f4
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/REPORT-recovery-r1-g4.md
        sha256: 77c710f0dbf50fd12a2229c95317b0c3da3400fc1f91f8eb8562f7cdb1fee321
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/REPORT-source-change-1-g1.md
        sha256: 25365b6f3b58ed0df52c249cdd7382c3aa425b8a5019f7b3744a57cd47213a11
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/REPORT-source-change-1-g2.md
        sha256: 1b977115c74dbbffeb52ec536bc1db7d3648d80aca427f9044d2ef959352d83c
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/REPORT-source-change-1-g3.md
        sha256: 0c8cb453cce3a7068478bf0a5517a333abc777926cb88e2692102a7651f2e384
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/REPORT-source-change-1f-g3.md
        sha256: 4a129c591e41d5ae79edd53d33f4d696a0f15cd6177e688b3a3d0fdc54f627b9
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/REPORT-v1-g1.md
        sha256: 56321da1637696fa0cb0cdbe2b8aabe3298562da7c7c56b1626d2086a006bd9b
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/REPORT-v1-g2.md
        sha256: b525c7766cc4ccfadf79a41cf1fd3cc8f8a6ebcd395b367d4084a62ecdab62d5
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/REPORT-v1-g3.md
        sha256: a8bb4e60bc220c7ae31d3fe68d86d7fd495f4b0aca7af8a0531b7baa8b79cac9
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/REPORT-v1-g4.md
        sha256: d4c1aa695ec1c56d69fbd1ec658c77df2b1cdec369603770b9588364fe3f6d8c
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/REPORT-v1-g5.md
        sha256: 81b841724d690c9e76ec65248628a4ba1f688d2b8165718d36a822e922bd7cbe
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/REPORT-v1-g6.md
        sha256: 77eda5afc3b63cac95ca4c7aaa0c7cbbd453bf76d96d0aae64e2358abc0cdf3f
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/REPORT-v1-g7.md
        sha256: ea93f514e6de8ce650a0a336cc3e0429ea0e983aa88eab04a8fcbcd3f07bde80
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/SCOPE.md
        sha256: 9e630886b49ae322da3b653d635f48e457246b09ffc5ba9cde3559b27b049d56
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/SOURCE.md
        sha256: 33489110736a7c60b8bea9b5fbe18f55b89634c5584d545f1920c475fe3dfab6
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/TRIAGE.md
        sha256: ca49c928b3aea2053a403b355d7f28905b53718d2b8c40f834a3742d1f43cfb8
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/VERIFICATION-1.md
        sha256: ca9a58d3cc8d8382357d14e3ff98ad444145057a89957592842233de6f32a656
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/VERIFICATION-2.md
        sha256: 3695b17681a09124cdeb336c7ae08376365d32dbb0a7ecdc7cf12dc77fdb3af6
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/VERIFICATION-3.md
        sha256: 4a0e53cccc0f67fc09be925066ba91954fecae485de65edc1f635988609d6d88
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/VERIFICATION-4.md
        sha256: 3513647c5270a4f1068ea390d2cbc7b68f68326a85549825521d3e9d50a6190e
      - path: items/FEAT-001-S3/fix-C18/dispatch/127-architect-triage-10/in/VERIFICATION-5.md
        sha256: b2a2d942d3addadbfbfec5662844ffa8e26cb2a1ec4bac33ad79341a75be085a
  - repository: /workspace/scratch/628c0886f810/emailpayments-resume-src
    head: "7fede5571de0c24d696acc5c96f7fd839d2dc526"
    uncommitted_paths_read: []
~~~


| Item | Disposition | Reason and evidence | Follow-up | decided-by |
|---|---|---|---|---|
| C4 | fix-now | F3 and the owner's root-cause/negative-case instruction require the named live payment to survive withdrawn amount matches, and the possible-match contract requires the full competing group. Current owner.ts:423–441 still returns one withdrawn or named member; :454–456 has all amount-match IDs but anchors only through the first. Recovery G3 M07/M08 and VERIFICATION-5 P06 distinguish membership from placement. No-allocation is not established as deployed history or a normal decide/displace history; nevertheless exported applyChanges accepts create_attempt independently (state.ts:83–94), and the engine accepts that input. A retained absent-host allocation key is already an anchor (relate.ts:100), not a missing placement. | Slice 3 keeps the complete winning tier, then its first usable existing anchor, without dropping member IDs. Preserve sole scheduled confirmation's separate placement checks and exact live-number precedence. Test several live number matches, ended plus withdrawn number matches, unrelated withdrawn amount matches, no allocation versus retained absent-host key, all-unplaceable terminal behavior, and C7's complete cycle projection. The proposed stable anchor is a technical representative, not an assertion of unique payment identity. | architect-recommendation |
| C5 | fix-now | F2 covers the several reported failures; its root includes ended-number and ended-amount groups because each currently chooses one date to distinguish kept evidence from a possible retry (owner.ts:418–419,438–440,459–477). Canonical sorting merely makes that choice repeatable. Recovery G3:35–47 derives a same-email later failure masking an earlier stored one, and VERIFICATION-5 P07 confirms the current predicates and priority. Leaving this out can still silently suppress the retry question. | Slice 3 evaluates the receipt against every fitting date in the selected tier, including unplaceable non-anchor members. Only receipt on/before every defined failure date permits the evidence-only relation; missing endedOn cannot prove it. Keep C18-5f's report number route, conflict/date limits and current cross-tier priority; reports contribute dates without invented payment IDs. Pin straddling dates, all-before/all-after/equal, a missing end date, same-email plus stored reports, number-only report, and independently correct membership before permutation checks. T-X28 remains the separate cross-tier issue. | architect-recommendation |
| C6 | fix-now | The existing possible-match rule and A31's host-credit extension require the email-credit half to name all plausible accepted payments too (03:29,44,114; historical S3 notes/A31; in/SCOPE.md Triage 1/3). Current owner.ts:706–714 takes one number-or-amount fit and falls through to host/home if that first member has no allocation. Recovery G3 M08 and VERIFICATION-5 P08 confirm that a later allocated member can disappear. This matters to the payment and cycle offered for the user's not_paid answer, even though credit itself changes no money. | Slice 3 collects the exact-number group first, otherwise the existing accepted amount/watch group; choose the first allocation anchor and retain all group IDs. Keep absent-host keys valid. When the whole email group lacks an anchor, preserve the existing host/home terminal fallback and do not open a different email amount tier behind a nonempty number group. Test one versus several, exact number beside conflicting amount-only member, first-unallocated/later-allocated, all-unallocated, absent-host anchors, and C7 projection. Do not absorb T-X8 pairing or T-X18's distinct credit eligibility rules. | architect-recommendation |
| C8 | unreachable | **Re-triaged scope: the historical replay/remediation side reopened by Triage 4 only.** The earlier owner card asked whether old outputs had been retained outside tests. SOURCE.md:296–308 and project/AUTHORITY.md Deployment facts now answer that exact population: none from this new repository. Historical collision layouts remain demonstrated fixtures/possible old producer outputs, not a retained external population. The current decide entry refuses repeated indexes and same-kind-within-interpretation input before proposals (decide.ts:128–169), and replay also checks reconstructed events (replay.ts:25–28). Thus the specific old malformed-context producer is no longer supported at the current entry. **This excludes historical remediation only; it does not exclude C8's current guard or X31's valid current-producer defect.** | Record the historical-data migration/nonunique-old-context repair as a Non-goal with **exposure: none held (DF-01, 2026-12-07)**. Concern severity remains P2 for wrong or unreconstructable historical replay, as F5; no severity reduction follows from exposure. Retain the fresh guard and tests accepting the same kind across different events/interpretations. C6's repeated-key ignored/malformed_evidence answer stays S6's obligation (historical HANDOFF:641–642); event-index collision keeps its distinct caller/seam diagnostic. The coordinated C11 format switch must stop issuing v1 before the new reader refuses it. This is not an exclusion of earlier BillTap data. | architect-recommendation |
| X17 | other-layer | Prospective rules/calendar/format issuance and dispatch belong to S6's Decision persistence/read boundary. Current Decision has rulesVersion but pure replay receives only verdict plus engine inputs and recomputes with current code (records.ts:134–152; replay.ts:25–64). Source-change G3/G3-follow-up and VERIFICATION-5 P27 establish structural and semantic version differences; DF-01 answers historical external retention, not future compatibility. The present same-version cache loss is separately owed in C11/X31 and cannot be delegated away here. | Carry T-X17 into context/CONTRACTS.md at S3 close and S6's owning work: issue the actual format/rules/calendar interpretation, preserve the identifiers and values used by the decision, and dispatch a retained record to the corresponding replay contract. Prove same-version replay through the real writer/codec and explicit unavailable-version handling before issuance. C11 supplies the current engine envelope, not this entire application capability. The layer is unbuilt and remains an owed obligation until observed; no user-facing refusal policy is newly chosen here. | architect-recommendation |
| C10 | fix-now | D-014 explicitly requires a qualifying dated zero to leave after-cutoff failed payments owed in either reading order, for own and eligible earlier cycles (SOURCE.md:182–189). Current statementChanges still writes closure directly and skips earlier payment-settled cycles (decide.ts:963–988); combine gives closure priority over add-back (combine.ts:140–160). Recovery G1 M02/M03 and G2 M05/M06 establish the two distinct failure mechanisms. The new zero-evidence path serves the already-owed dated balance; it need not grant new closure authority over settled/user-owned states. | Slice 4 owns the hypothetical-zero closure check, correction matching, and qualified earlier payment-settled zero retention. Substantiate the proposed bounded correction-only endpoint; keep the original watch functions and earlier-revision restrictions, same pool for ordinary and extra matches, identifiers, pair deduplication, trust/probation, finality and all date/qualification controls. Evidence-only retention must emit no closure, clear, hold end, question or monitoring effect. Run C18-10b/o/p/q/r/s with literal independently worked amounts, both orders and all new-path negatives. The designer chooses the mechanism; this row does not certify the proposed formula. Do not weaken D-014 if the pilot fails. | architect-recommendation |
| X27 | fix-now | The earlier Triage 4 call still stands, now supported by fresh G2 M05/M06: statementDate changes next window and the amount-route watch, so the same payment's return can miss its payment after a statement (relate.ts:75–91,110–119; owner.ts:630–662). This is D-014's named earlier-cycle acceptance path, not a general extension to every correction or a new fetch policy. A no-link alert on the later cycle leaves the earlier cycle falsely settled. | Keep with C10/Slice 4 and the strengthened C18-10b. Prove the return selects the actual earlier payment in both statement orders and keeps the required remaining amount and zero cutoff. Test a rival in each part of the matching pool, truly late return, inclusive endpoints, non-payment date meaning, cancellation, scheduled/never-out, earlier revision, conflicting number and untrusted/probation cases. Preserve ordinary watch readers. A new global watch promise, or a proposal to leave this required case wrong, would require its owner; the present scoped technical repair does not request either. | architect-recommendation |
| X32 | fix-now | New recovery G1:164–170 shows that even with payment selection fixed, an earlier payment-settled cycle stores no zero date, while reverse order can store a dominating closure. A coincidentally equal host owed/payment amount conceals the missing evidence. D-014 and 03:161 require the qualified zero plus the later return to determine what remains, so this is the same owed outcome. The spec's earlier-open settlement permission (03:149) does not imply permission to overwrite existing skipped, redacted or statement-closed states. | One obligation with C10, not another mechanism. The unequal control is host owed 15000, recognized 10000 payment on Oct 10, qualified later-cycle statement dated Oct 20 with zero past due, return after Oct 20: the reflected payment adds back **10000** on balance zero@Oct20, not host 15000. The Oct 23 ordinary-watch control separates evidence retention from X27. Include email, host and linked/inferred pair forms, before/on/after cutoff, no-return evidence-only behavior, newer/equal/conflicting evidence and every eligibility/provenance control. | architect-recommendation |
| C11 | fix-now | F5's required replay contract includes reconstructing the decision from its recorded inputs (04:204–208), not merely unique keys. New X31 is a valid admitted current producer with different cached-selection and evaluation binding values. Current context retains only evaluation state and coarse owner kind/binding/revision (decide.ts:178–201,550–588,1026–1063); replay freshly resolves from that state and takes first-kind/placeholder fallbacks (replay.ts:46–63). Keeping only the selected owner cannot retain the missing candidate view. DF-01 permits replacing an unissued envelope without historical-data migration; it does not make current replay optional. | Slice 2 owns exact original eventKey/nullable claimKind and enough original selection inputs alongside pre-unit evaluation inputs. The selection-state/v2 proposal is a coherent technical direction to test, not a prescribed unique representation. Capture at first **actual main** resolution, cover normal and leftover units, use consistent relevant-bill/binding projection, and preserve forward evaluation semantics. Decoder/replay must agree on v2 and reject unsupported envelopes before use; keep generic Decision JSON/{} fixtures unchanged. Prove subject/payment/cycle/candidate identity as well as public outcome/rule/facts, codec transport, canonical optionality, evidence sequences, no mutation, null elision and negative reconstruction cases. S6's separate prospective dispatch remains X17. | architect-recommendation |
| X31 | fix-now | Recovery G4:139–159 is derived from a supported, nonmalformed two-claim event: a generic verified statement sets statementSeen in current state, while the cached candidate used by its receipt retains false. Forward receipt can be Auto/in_range_on, replay Ask/no_basis. I checked the load-bearing branches: decide.ts:184–192,550–562,588,962,1039–1063; state.ts:220–226; relate.ts:213–224; replay.ts:46–64. No old version, old retained record, or deployed consumer is needed. A qualifying statement-backed amount is the counterexample where the divergence disappears; it does not refute the generic case. | Fold once into C11/Slice 2. Execute the derived discriminating history and qualifying-amount control in the implementation pilot. Compare replayed facts and exact selected identities after JSON/record transport. Returning stored facts as the answer or changing forward scheduling to avoid reconstructing the original decision would not demonstrate this obligation. The trace is source-derived and has not been executed in this consult. | architect-recommendation |
| X29 | ticket | The source-backed positive covered-balance defect is real: pastDueFacts finds no contradiction when post-cutoff payments cover the positive figure, R6 ignores it, and the balance writer is reached only by reopen/alert (decide.ts:504–527,995–1003; rules.ts:123–146). A later failure can then expose fallback host/expected money, while reverse order retains the positive assertion (recovery G1:172–185). The fix's added zero evidence and D-011–D-014's own-statement/dated-zero cases do not change this positive past_due admission path (CHANGE.md C10; DESIGN.md:732–733). The broad arrival-order principle alone does not absorb this independent writer-policy repair. | **T-X29 — Retain a positive dated balance that is currently covered.** Owning work: separate S3 engine statement/past-due repair, then S6 ingress/replay preservation. Problem: qualified B@T is ignored without retaining its evidence when payments after T cover B; a later tied correction can leave a different final amount than correction-first. Reproduce with B different from fallback host/expected, paid mark after T and known later return, both email and host forms. Determine and record retention separately from current outcome/effects, reconcile 03:53,160 with :161 and 07:378,383, preserve trust/date/staleness and no automatic payment failure, and test both orders, no-return/no-new-alert, repeats, newer and equal-date conflicts. Severity: P2 for the demonstrated wrong balance/order dependence; investigate any false-settled instance at its actual higher severity. List under Non-goals and send the ticket through the module queue pass; this triage does not authorize indefinite deferral of a later confirmed P1. | architect-recommendation |
| X30 | ticket | The earlier-sender restriction is already specified (03:133); it is not a new authority policy to ask the owner to invent. The fresh source observation is confirmed: past_due resolves by statement date/occurrence without the earlier-attempt/watch restriction (owner.ts:167–188), is a correction role past R4.earlier_sender (rules.ts:66–68), and reads/writes a cycle balance without a matched earlier-revision payment (decide.ts:504–527,995–1003). This is independent of C10's current-binding failed/returned amount route; no proposed C10 path bypasses or widens an earlier revision. DF-01 concerns Decision retention and supplies no exclusion for binding-revision inputs. | **T-X30 — Constrain earlier-revision past-due claims to their existing payment authority.** Owning work: S3 owner/facts/rules with S6 binding-revision read contract. Problem: an earlier sender's verified dated past-due claim can affect a later/unrelated cycle without a payment recorded under that revision or an applicable watch. Preserve 03:133 without treating account-level past-due as proof any payment failed. Define the revision/payment association and readable recoverable outcome, then pin old-revision/no-owned-payment, wrong revision, expired watch, current-revision control, and an actually owned earlier payment; cover standalone and statement/past-due companion events, different cycle, ambiguity, trust/probation and replay. Severity: P2 for the demonstrated authority/ownership violation; increase if a concrete higher-severity money history is established. File and queue separately from this repair; carry the restriction into S6's contract. No new refusal response is selected by this ticket. | architect-recommendation |

### Decision records for the caller

- Complete receipt/failure/credit membership before selecting a representative anchor, within the existing winning tier · F2/F3 and the existing possible-match rule stay wrong when a first member hides its peers · positional-first selection and dropping unplaceable members are rejected; cross-source pairing and cross-tier reprioritization remain their existing tickets · decided-by: architect-recommendation · premises: [P06, P07, P08, P09, P18].
- Keep D-014's dated-zero outcome, including earlier-cycle matching and evidence retention, in Slice 4 · the specified return must leave its reflected amount owed in either reading order · matching-only and closure-guard-only changes each miss one observed/derived obligation · decided-by: architect-recommendation · premises: [P13, P22, P24, P26; new S10-P1].
- Retain enough original selection input for exact current-producer replay in Slice 2 · the cached view and later evaluation state are observably different inputs · stored-output substitution and coarse owner fallback cannot demonstrate reconstruction; prospective version dispatch stays at S6 · decided-by: architect-recommendation · premises: [P10, P23, P27; new S10-P2].
- Exclude remediation of old externally retained Decisions from this new repository, keeping current producer and future issuance obligations · owner-attributed DF-01 answers the external population; current guards do not produce the historical malformed shape · no rejected alternative is invented: a retained population was not found or asserted · decided-by: architect-recommendation · premises: [P27; new S10-P3].

New premises are scope evidence, not substitutes for the caller's pending independent P29/P30 checks:

- **S10-P1 — verified source branches; supported-inference histories:** a later statement changes the ordinary correction endpoint, and earlier-cycle isOpen filtering drops qualified zero evidence for a payment-settled cycle (relate.ts:75–119; decide.ts:978). Recovery G1 M03 and G2 M06 supply the source-derived histories; no execution is claimed.
- **S10-P2 — verified source branches; supported-inference divergence:** cached candidate view can remain statementSeen=false while context.state.bindings records true; replay reads the latter and does not restore the former. Recovery G4 M11 and X31 identify the discriminating generic-statement/receipt history.
- **S10-P3 — recorded owner fact:** no payment-decision records from the new repository have been saved outside repository tests, as of DF-01 (2026-12-07), SOURCE.md:296–308 and project/AUTHORITY.md. Earlier BillTap users/data are outside that fact.

### Evidence limits and owning records

Application citations without a prefix are under the pinned application root below. Research citations refer to this dispatch's in/ copies; all those packet copies are **working-tree, uncommitted** evidence at the workspace HEAD recorded below. Historical design citations refer only to the three fixed registered exports, whose supplied hashes were checked. Historical f91b06b report behavior is not presented as current 7fede55 behavior. New recovery histories are static derivations unless their report explicitly names an earlier executed test; this consult ran no application code or tests.

The relevant boundary ends at pure engine proposals, applyChanges, combined results and the separate generic record/store. App behavior remains declarations assigned to S6 (src/app/types.ts:1). Future UI/stamping/reminder/version safeguards are owed, not built protection. No external store or forbidden prior BillTap implementation was inspected.

The caller should append this whole return to the existing scope ledger, record T-X29/T-X30 in CHIPS.md and the design's Non-goals, and carry X17 plus the C6/S6 diagnostic obligations into context/CONTRACTS.md and the owning S6 work. Correct DESIGN.md's older Seam closure row at :537, which still describes version 1 and unresolved external retention; the current C11 proposal and DF-01 supersede those statements. Keep the existing decisions record as the sole rule record; do not create a separate product canon. No remaining owner card or decisive source gap is identified by this triage.

### Provenance

The workspace HEAD advanced during this consult from ce9909bd5134af09777046ecbb0ed7703acb2e61 to ea5ba772550870ea255d28b277b5c5cb51511d42. The packet, registered source/context and loaded method-file hashes were unchanged. The dispatch's administrative model clarification was re-read; it matches the supplied owner-updated roles file and the actual spawn arguments reported by the caller. The application HEAD and clean evidence set remained unchanged. The uncommitted list above describes evidence read, not the cleanliness of the whole workspace.

Model binding: current in/project/roles/chatgpt.yaml (owner update 140776f8, 2026-12-09) supersedes the older literal name in in/project/STANDING.md. This consult used the preserved Sol judge role at xhigh against the Astra designer as dispatched; it does not claim substitution to the kit's reference Astra model.

Checked clean load-bearing source files (SHA-256 of the bytes read and rechecked):

- /workspace/scratch/628c0886f810/emailpayments-resume-src/context/specs/BillTap-Email-Payment-Detection/03-Decisions-and-scheduling.md: c6c22a8b771e727d2bb1b89a089b28f5140b85a86efb43486e02720f16850462
- /workspace/scratch/628c0886f810/emailpayments-resume-src/context/specs/BillTap-Email-Payment-Detection/04-Data-privacy-and-compliance.md: 7d12b50b4750e28bafb76c444fa43d7df11b8194a2893ed4fd00a63a5cc94ec8
- /workspace/scratch/628c0886f810/emailpayments-resume-src/context/specs/BillTap-Email-Payment-Detection/07-BillTap-App-Integration.md: 8e3d5e1a74a43ee8502b1599c6c1fbaf13f15d1d802b6277ca1d2dbd7f2685a4
- /workspace/scratch/628c0886f810/emailpayments-resume-src/src/engine/combine.ts: 83f0f173189c750b757603045ab1efb1d4472de95e9d90e630ab056f29b51a25
- /workspace/scratch/628c0886f810/emailpayments-resume-src/src/engine/decide.ts: f4604a007e025344cf60c6c46eb009532d6be67e038666e2696fab38275677bb
- /workspace/scratch/628c0886f810/emailpayments-resume-src/src/engine/owner.ts: 6e69a2e84ed3f56c0df0d78d4cae0dc51168fa65765243586ad3097191be9eec
- /workspace/scratch/628c0886f810/emailpayments-resume-src/src/engine/relate.ts: 46b00fbb4b7e61cbb42b7343ec3f8368be2b20c66425f1406331e6adf3dc923e
- /workspace/scratch/628c0886f810/emailpayments-resume-src/src/engine/replay.ts: 3f07a94f1de1e871d1800983bcb5eae3033247907aa745107a5b35440a2602f5
- /workspace/scratch/628c0886f810/emailpayments-resume-src/src/engine/state.ts: eb05cf9a66740acdd85ea973dbbdbc5f62533e8812f93c10eae9f30769c3eaef
- /workspace/scratch/628c0886f810/emailpayments-resume-src/src/engine/types.ts: 6f885d3cb0ffbd43f4345926f97afccd1e294693ed761be79bdecfe4afa4491c

Historical fixed exports (not a second current application checkout; supplied f91b06bc17197723cd85dcfa5470a7666c38262e provenance, hashes matched):

- /workspace/scratch/628c0886f810/emailpayments-resume-design/08_HANDOFF.md: 8d879455896dc7c65c4d17e1f9339bfd7473627a3122a8552c21d2d954c168e1
- /workspace/scratch/628c0886f810/emailpayments-resume-design/04_DECISIONS.md: 00d86b5124b80f10e8ece5f1efac2cd35e37dc72c214f4200e774fb6b41e98df
- /workspace/scratch/628c0886f810/emailpayments-resume-design/S3-DESIGN-NOTES.md: 818c7d54a9f043d1ce7e57f312ca27316fd459a8e419f8de5aa8e777ae6fa4f5

## Triage 11

## Direction

C11 stays in this repair. The smallest coherent outcome is faithful reconstruction of the original unit from the selection inputs it actually used and the pre-unit state against which it was evaluated. VERIFICATION-7 changes the confidence in the proposed **record projection**, not that obligation: equal canonical order does not show that deleting records is harmless.

Recommend retaining the complete normalized **already supplied EngineState** at those two capture points for this repair, with equal-state elision still possible. This is counsel to the designer, not a prescribed representation. It removes the dependency on unverified foreign-bill non-interference without fetching a broader store, changing forward ownership, or inventing an input refusal. A smaller capture is also possible, but its dependency closure must be demonstrated against P31's actual lookup families. The related-other-event filter has a separate, source-derived closure argument; P31 does not invalidate it. Optimization of retained state is not a reason to weaken current replay.

The rule applies to both normal and leftover units and to every owner class already covered by C11. It does not absorb a redesign of global record identities, host joins, store assembly, or prospective S6 version dispatch. The existing historical-data exclusion remains confined to its dated population.

```yaml
status: complete
consult_mode: delegated
model: runtime-identifier-not-exposed
requested_model: gpt-6.1-sol
requested_effort: xhigh
tree:
  - repository: /workspace/scratch/628c0886f810/emailpayments-resume-src
    head: "7fede5571de0c24d696acc5c96f7fd839d2dc526"
    uncommitted_paths_read: []
  - repository: /workspace/scratch/23f000ce3682/ep-src
    head: "7fede5571de0c24d696acc5c96f7fd839d2dc526"
    uncommitted_paths_read: []
  - repository: /workspace/scratch/23f000ce3682/ep
    head: "c93c0d9413be4f5a9c555b9eb369696a4b923ee6"
    uncommitted_paths_read: []
  - repository: /workspace/scratch/628c0886f810/emailpayments-resume
    head: "098939188a6fa92eda5e2031bc2f79a1a39269ff"
    uncommitted_paths_read: []
```

The model pin above is dispatch-declared (`DISPATCH.md`, current `in/project/roles/chatgpt.yaml`). The child runtime does not independently expose its model identifier; no claim of independently verified model substitution or independence is made here. The coordinator must retain its actual spawn metadata with this return. The two source copies have the same HEAD and matching load-bearing bytes; the registered root is used for citations below. The methods root advanced from the initially observed `0989391` to `c93c0d9` during this consult, while the loaded method bytes remained unchanged. The separate worker-policy root remained at `0989391`.

| Item | Disposition | Reason and evidence | Follow-up | decided-by |
|---|---|---|---|---|
| C11 | fix-now | F5/R5's replay obligation is established by the owner's root-cause repair assignment (`in/SOURCE.md:7–18`) and the governing historical-replay promise (`context/specs/BillTap-Email-Payment-Detection/04-Data-privacy-and-compliance.md:204–208`; historical `08_HANDOFF.md:216–225`). It remains wrong if the producer loses inputs needed to reproduce its unit, facts or selected identities. Triage 10 already placed this in Slice 2 (`in/SCOPE.md:932–933`); new P31 supplies evidence about a limitation of that row's projection counsel. The proposed union of candidate bills in `in/CHANGE.md:116–121` / `in/DESIGN.md:791–799` preserves records by their own billId, whereas actual readers join allocations by attemptId, host/cycles by occurrence, attempts by id, overlays by paymentId and pending rows by occurrence (`src/engine/allocation.ts:59–60`; `combine.ts:274–285,297–305,333–342,381–383`). P31 enumerates the lookup families and gives conditional equivalence, but does not establish the stronger producer invariants needed to delete foreign-bill matches (`in/VERIFICATION-7.md:27–46,54–87`). This is a verified sufficiency gap for the proposed proof, **not** an observed deployed malformed population or a newly executed projection mismatch. Neither DF-01 nor the absence of application wiring excuses the supported current-producer cache defects independently established in recovery G4 and the c7f G live-output probes. | Keep C11 in Slice 2 and revise its capture contract to avoid relying on the unresolved projection premise, or supply the exact existing invariant and closure proof for every omitted lookup family. Counsel: retain the already supplied normalized state at both points; the designer owns the representation and its cost. Preserve first actual main resolution, exact eventKey/nullable claimKind, normal/tail paths, ordinary refinement/evaluation, canonical optionality/evidence sequence, v2 writer/reader agreement and the generic Decision JSON boundary. Demonstrate replay after JSON/record transport against the **original full-input decision**, observing public outcome/rule/facts and actual binding/payment/occurrence/candidate selection. Include discriminating retained/omitted-bill key interactions and non-interference controls, historical host-absent keys, distinct identity domains, and sequential/hypothetical readers from P31. For any retained filtering, show why those interactions cannot change selection, facts or the promised identity observations; same-population permutations alone do not show this. A changed capture surface takes the existing impact/gate route. Do not add a new uniqueness/coherence refusal or claim future S6 validation as built protection. | architect-recommendation |

### Why this does not need an owner card

The governing behavior already asks for reconstruction; the proposed two-state capture and its projection are technical means to deliver it. The owner's standing mandate expressly leaves ordinary gaps to design within module scope (`in/project/AUTHORITY.md:5–31`, recorded 2026-12-04/05). Retaining values already passed to the engine neither changes the matching rule nor asks the host to adopt a new identifier policy. It needs no external deployment fact. The remaining uncertainty about a real adapter's uniqueness/coherence guarantees therefore need not block this repair **if the design stops depending on those guarantees**. P31 remains partial as a claim that the present bill-only projection is universally equivalent; this report does not relabel it answered.

The alternative of introducing a new accepted-input validator/refusal would require its own authority and behavior design under the finding-disposition covenant. It is not necessary for the recommended scope. A future contract can specify a narrower valid input population and permit smaller snapshots once established; this return does not manufacture that contract.

### Strongest counterevidence and limits

- **Verified store boundary:** one faithful store-table read cannot contain two simultaneously stored attempts with the same id: `records.ts:253–272` defines the keys and `store/memory.ts:11,18–21,32–47` stores one slot per kind/key. Do not treat every public-array interference example as a normal persisted state. This still does not establish unique external host payment/occurrence identities, allocation-to-attempt bill coherence, or closure of the per-unit projection. `in/project/context/CONTRACTS.md:153–155` requires a record's bill to agree with its cycle; it does not discharge all joins in P31. The source's generated-ID format is further evidence for its own minting path, not a validator for every externally supplied array.
- **Verified retention:** all same-bill duplicates and historical keys survive the current bill filter. A retained allocation key absent from the host read can remain meaningful to last-holder/correction paths (`allocation.ts:59–60`; `state.ts:34–46`). Thus neither blanket deduplication nor filtering to present host keys is a substitute for the closure proof.
- **Verified related-event argument:** `owner.ts:96–100` includes another interpretation only when some binding view links its bindingId to the selected candidate bill. The proposed union includes every focal binding view's bill, then all binding IDs of those bills in both states. P31's argument at `in/VERIFICATION-7.md:48–52` therefore covers that filter without assuming one view per binding. Record filtering uses different predicates and cannot borrow this conclusion.
- **Reach distinction:** recovery G4's generic-statement/receipt divergence is source-derived (`in/REPORT-recovery-r1-g4.md:139–159`). c7f G reports executed ordinary-decide witnesses for a single-owner identity switch and delayed primary/statement/past_due failures (`in/IMPACT-c7f-gG.md:9–18,40–119`). This consult checked the load-bearing source paths and ran no application tests. P31's cross-bill interference remains derived, with external producer prevalence unresolved. No external BillTap implementation or store was inspected.
- **Cost and minimum data:** complete supplied state may make each decision context larger, especially when an email has several candidate bills/events. That is the concrete tradeoff for avoiding a new dependency-closure algorithm in this repair. It is finite invocation data, not a proposal to read the whole store, retain message bodies, or broaden acquisition. Measure the amended capture's bytes and work on representative multi-candidate batches during impact; any later reduction must preserve the same reconstruction contract. No new resource ceiling is selected here.

### Decision record for the caller

Keep original-unit reconstruction and all input distinctions needed by its actual readers in C11/Slice 2; recommend non-lossy capture of the already supplied selection and evaluation states as the current technical direction · R5's existing replay promise remains unsatisfied by an unproved deletion of observable records; P31 supplies a finite reader map and conditional proof, not the missing upstream invariant · reject relying on deterministic order, generic store validity, DF-01 or a planned S6 guard as evidence that this bill-only projection is sufficient; no new input refusal or host identity policy is selected · decided-by: architect-recommendation · premises: [P10, P23, P27, P29, P31; S11-P1].

**S11-P1 — verified source / supported inference:** the implementation's record joins are not uniformly bill-qualified, while contextOf deletes records by their own billId. The currently registered engine/host declarations and validators do not establish all non-interference conditions enumerated in P31. Preserving the complete already supplied state removes the *record-omission* dependency; it is not itself proof that the rest of the proposed C11 implementation is correct (`combine.ts:274–385`; `allocation.ts:59–60`; `types.ts:52–100`; `replay.ts:71–85`).

The caller should append this whole return as Triage 11, amend the owning C11 section of DESIGN.md, CHANGE.md and APPROACH.md, and update the P31 dependency comparison in the existing premise/register records. Revise the existing B4/replay-projection and seam-census statements together so they no longer cite unproved record non-interference. At S3 close, context/CONTRACTS.md should record the actual capture boundary that shipped and retain S6's separate prospective version/identity obligations. No new ticket, parallel product canon or owner ruling is created by this return.

### Evidence provenance

All `in/` citations are this dispatch's copied inputs: **working-tree, uncommitted**, outside a Git worktree at `/workspace/scratch/23f000ce3682/packet143/in`; their bytes are not claimed to exist at either application HEAD or to have shipped. Historical exports are the three registered fixed copies from `f91b06bc17197723cd85dcfa5470a7666c38262e`, not a second current application checkout. Their supplied SHA-256 values matched. Source citations are at the pinned current application HEAD unless expressly historical.

Input packet inventory, research-report sections and their replay/identity evidence were inspected across the supplied research history; detailed checking was scoped to the one requested C11 item and P31. This was not a fresh audit of every historical money-path result. All packet files were included in the byte-stability check. No withheld diagnosis, changelog, register answers, other dispatch, application writes, test execution, staging or commits were used.

The following load-bearing bytes were hashed and rechecked before return. HEADs and the read evidence sets above were rechecked; no load-bearing digest changed. `[]` reports the clean read evidence set, not the cleanliness of the entire workspace.

| Copied input path (relative to in/) | SHA-256 |
|---|---|
| SOURCE.md | 33489110736a7c60b8bea9b5fbe18f55b89634c5584d545f1920c475fe3dfab6 |
| TRIAGE.md | 15766ed459b91625dd0c578d968ef150b077b170df3b97231f91bdae912e49c7 |
| CONTEXT.md | e67893e93d266ffede5b368db18a3bcaa8a2966f4a193062f4e8df5368e5090c |
| CHANGE.md | 79ead5b3bf5880cb3276a9a50432156cda6f93cd60839314a828ccdcb1d6efc9 |
| DESIGN.md | ce8dfa228a0d61006478e8b0d09779eee52d2bd152bacccd5682ac3dcbb6c252 |
| APPROACH.md | 58c489a10b82ef6ba37b15839ffd59fa9e94131f96f603b0ca50bde6920dcbda |
| SCOPE.md | ce8d10c77c224cff6510e1e75d0ed5314c18c03cf97b0982a13452e6cdadfc2c |
| VERIFICATION-7.md | 2ab9c71e6b87bcfc798699d2fb76bb81d26191d788657daa5bee0362bc45c1da |
| VERIFICATION-6.md | e3a2c81bddafa279c96eb11e449633bb11ee5e1a0c6abbfec9da8948b3b80cbb |
| VERIFICATION-4.md | 3513647c5270a4f1068ea390d2cbc7b68f68326a85549825521d3e9d50a6190e |
| REPORT-recovery-r1-g4.md | 77c710f0dbf50fd12a2229c95317b0c3da3400fc1f91f8eb8562f7cdb1fee321 |
| IMPACT-c7-gG.md | f672f225d8e2ee90ad9a0baf19800cf626aa06ae968aff65708fc137cc4d5b82 |
| IMPACT-c7f-gG.md | a6ec9ba70cba9b5db514b4895510c4cfd15447976ca847ad39ccafbc25682e09 |
| IMPACT-c7f-gA.md | ef281bc5739549a93bed3b304da7e619391090c659cf2217dc2865bd9756b39d |
| project/AUTHORITY.md | 66d0d8b1b0d0bfd41607fabf846e78c21e2bff019a574147aff3791de9688d57 |
| project/context/CONTRACTS.md | d01ca7c5d6b46c0e5625c34ab08c7126fd587b804184bc4f86b67d0c29dec01d |
| project/context/MODULE.md | 66767d7fdda07f25d6a0beeda973906b072aea03f8d5f80065df16700da7d73d |
| project/roles/chatgpt.yaml | e118ddc6302f857b37f3feb05b31077dd483e4288218f4069fd64e5dcca16bb6 |

| Clean application path (relative to registered source root) | SHA-256 |
|---|---|
| src/engine/decide.ts | f4604a007e025344cf60c6c46eb009532d6be67e038666e2696fab38275677bb |
| src/engine/replay.ts | 3f07a94f1de1e871d1800983bcb5eae3033247907aa745107a5b35440a2602f5 |
| src/engine/combine.ts | 83f0f173189c750b757603045ab1efb1d4472de95e9d90e630ab056f29b51a25 |
| src/engine/types.ts | 6f885d3cb0ffbd43f4345926f97afccd1e294693ed761be79bdecfe4afa4491c |
| src/engine/owner.ts | 6e69a2e84ed3f56c0df0d78d4cae0dc51168fa65765243586ad3097191be9eec |
| src/engine/allocation.ts | 2a5c5bf1edcd35b1b9caf683d3244749845c5f0c7796543d03fa4fc993e6550c |
| src/engine/canonical.ts | acee1764b19e190b31b4cd727c9cfc742a3c171a360680c1694a49764f25d62f |
| src/engine/state.ts | eb05cf9a66740acdd85ea973dbbdbc5f62533e8812f93c10eae9f30769c3eaef |
| src/records/records.ts | a465532f1cca4c6a40760960eb8c3f5b21bc7569dff9ba246842e058d063b7ab |
| src/store/memory.ts | f0e000c62c70faa555ddb8f86c6f25c7fdec9aefe22f3a149f18b1b851841e55 |
| src/ports/host.ts | dc2b4bc669ee323156f1f77cf951a571c2020ae36088f2986ee4e0478dd655d9 |
| context/specs/BillTap-Email-Payment-Detection/04-Data-privacy-and-compliance.md | 7d12b50b4750e28bafb76c444fa43d7df11b8194a2893ed4fd00a63a5cc94ec8 |

| Fixed historical export | SHA-256 |
|---|---|
| 08_HANDOFF.md | 8d879455896dc7c65c4d17e1f9339bfd7473627a3122a8552c21d2d954c168e1 |
| 04_DECISIONS.md | 00d86b5124b80f10e8ece5f1efac2cd35e37dc72c214f4200e774fb6b41e98df |
| S3-DESIGN-NOTES.md | 818c7d54a9f043d1ce7e57f312ca27316fd459a8e419f8de5aa8e777ae6fa4f5 |

## Triage 12

## Direction

Keep the existing four-slice repair and its required outcomes. C1/C2 and the fresh C8 guards are already built at the pinned application source; preserve and demonstrate them rather than reopen their implementation. Complete the C3/C4/C5/C6/C7/C9/C10/C11 amendment through its existing evidence and gate route. The new C7a split-attempt coverage is part of F4's producer contract. The current design also names the narrow S-14 assertion change that C10b requires; it does not require an invented age or existing-CycleState limit.

The common mistake is treating one representative as the complete set. An anchor is not every payment occurrence, one last-held allocation is not every unreversed allocation, and an evaluation state is not the earlier selection state. Keep those roles distinct. Non-picker payment questions must cover the named payment occurrences their answers can affect; actual cycle pickers keep their offered-key contract. Evidence retention must not grant settlement authority. Replay must reconstruct the original unit before ordinary evaluation.

These are scope recommendations, not clearance of a candidate or authorization for more dispatches. The dispatch counter is exhausted according to in/TRIAGE.md. This return belongs in the resource-exhausted, NOT READY stop report. No further research, second triage or gate is authorized by this return. The supplied c9 group 3 has not run; available c9 reports establish local producer/consumer facts, not closure of that missing impact work. A new ceiling remains the owner's resource decision, and cannot be returned as settled. No listed product item requires a new owner policy on the evidence available here.

```yaml
status: complete
consult_mode: delegated
model: runtime-identifier-not-exposed
requested_model: gpt-6.1-sol
requested_effort: xhigh
tree:
  - repository: /workspace/scratch/23f000ce3682/ep
    head: "94d8cbcdaf67edbc9d753291f0e150a22d4eedb1"
    uncommitted_paths_read:
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/APPROACH.md
        sha256: 5624a5884ad3af66cf81fd0a44a67948cc1f283fbefd4895dab332e279626334
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/C2.closer.md
        sha256: 41d0ccaa127ecf6d282b7a6e9d9d145803806cb90c05e1a4fe2b5d1ad30aa2dd
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/CHANGE.md
        sha256: 61129a6714117f6efc3b236b2648016ebe5648fa76632bc39ebca754aa2ebddc
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/CONTEXT.md
        sha256: 6d57833f07fd81d5291ccaa634959885ffdbf134e7b5bc9c4e0319161c0c5247
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/DESIGN.md
        sha256: 0eba76b94ed23e9c6c1b6e931639b35c61afd81b76094cdbdef259d55380eea8
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c1-gA.md
        sha256: 148f6f63c3fca8668567d2be21e11d9598f91d076af8c2ebc67cd10b6bee727d
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c1-gB.md
        sha256: b2062995f87e099269e453bae75ab9bedac8cb41f3339797c851eec71ecf6db7
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c1-gC.md
        sha256: e415cd2af09d59cd149b12881c707eec0660c03b46b5573d35a1162431d3963b
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c1-gD.md
        sha256: eabac61f9c4f67fc01e14516cf06a47805a1efe2c5b5ea0e5d31bf7b6a01cf92
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c1-gE.md
        sha256: 9bed76ffd72ca069fcfa9da34ede0053977973615928b5df5c32a081be46d16e
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c1-gF.md
        sha256: e633f92a8493b2ba9d92c0be6db5d156b53316a0c16570a4feee8ab9b335b01e
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c1-gG.md
        sha256: d8a501c943b7a4661611844a4a955fca79502a34d1bbdee3bcab6c95f891941d
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c1f-gA.md
        sha256: 554a9c5c294a8a0fbcf4ba882478d575113d17a0540f1a73375efc960d61f844
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c1f-gB.md
        sha256: 128bbdceb709fd1f672391815f5151b3d0107596a306a774aa98e24d2c782e29
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c1f-gC.md
        sha256: eed0f5cdc7cd30fb55fa5350b979384ef245f0844f43c051c6919e47f7977b3d
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c1f-gD.md
        sha256: c682e2cd7131048b8a08c228b1f022a3fdbadf3bea1711d5758706be57ad87a1
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c1f-gE.md
        sha256: 4ba9185476520ac2c54c2aae3b7596a62b14ab5f59d8b04eb8f985e6388d9c77
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c1f-gG.md
        sha256: 164607a9ccb96bb358b1b65df1b2a28aef54f5e9556287f1a1405281e0669b44
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c2-g1.md
        sha256: d5288d0b624ef59025a005e4a0fa52646a3c617ae31aade993f5ffa264726897
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c2-g2.md
        sha256: 48f24b3f43edd57ccf46574bb30268cf12dbb3681ca2bd4292defbca32cb8662
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c2-g3.md
        sha256: 15f603922f221679cde02f9d6dd574954a79a71ffc7deb0634324eed2de9a44c
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c2-g4.md
        sha256: 00447580df05d5a70c80115a1f068e704df8d501880eda7ab8ba2aebd74779f7
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c3-g1.md
        sha256: 696e32807c294e110c782b196da1139e73542aea58a7b2597a5cbdbaaf1ace8f
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c3-g2.md
        sha256: e143579056906b69a26d38d12a849c1bfdbcdabb4d8ffa82503950f624dab714
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c3-g3.md
        sha256: 172b716c3e0af53e8e3ae7967a3538ad57096db82602bc123b769672082ef0d4
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c3-g4.md
        sha256: 21c02808515dc1da4898c9f9d3e352e6920479a2521af846fbd2f139ac7633ac
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c3-g5.md
        sha256: 0abaceb1b0eb7e168872ff59b87f460214e0f02a240c9c6ebc62134daf93d41b
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c3-g6.md
        sha256: b9a077c05c704cbb9009599d255e784e517e4f9993e60e2430e5f38a607c7cbc
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c4-g1.md
        sha256: 705d16da799fe8f2f30588d7a4fee5f0d81bb3e84a670e6110747fa380f2acb7
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c4-g2.md
        sha256: bfb2d9afd98a9eaafbc0bd0a483496ac51ada99862ea5f5d3a540c11d87dabfd
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c4-g3.md
        sha256: 05bfef40bee758960d5a717122e8b138bedde2e0afb4db31707d3b08a334552f
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c4-g4.md
        sha256: a3793d36444a6a3a2406cca23356bfe1a84e1eabf2bc5503ecc0b2a1d3f48564
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c4-g5.md
        sha256: 62916da105738e2879b28bcb3690ad5e3b2af345c6536af3b3ec03eb194d7d87
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c5-g1.md
        sha256: 120eaf2591dd2078d127c44e579239b753c01593d430afce9c2f768605f39bcf
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c5-g2.md
        sha256: 38bedfad915d3d84b57ce7006d26ec02f05c335f3221011c82296119356f711c
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c5-g3.md
        sha256: 77ab98d500fb79a2879e2514f07d721e427f1cb64dde64730ddc13abe276bb74
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c5-g4.md
        sha256: ee34c23d2324940a76e0e4d8f1073fd181299d99a8b1b2c9ab330375895873c6
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c5-g5.md
        sha256: 530d80cb2c51d4f8b4f75069029d1fde3c5027fffa7730aba0798d9695764840
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c5-g6.md
        sha256: 22b71c6c363727d6c5543ba9a6f9064f667a95e7fd9310caa61e0926527d82b3
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c5-g7.md
        sha256: fbad33c880e016b37421970e4c55cf0a9f33f3849e9da3bf2b3ac7ea5e45352f
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c7-gA.md
        sha256: 26163d9196b6555df001320933d7749a35995514d2da2f8c81f6c24f9369a652
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c7-gB.md
        sha256: f6acc798f3ab5ccdf64b4e4bac50d1a6faced416aa22e1fc1cb0f611c8bb5659
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c7-gC.md
        sha256: 2804a9fd24ba1a2f31cf72edb76a8cbd6d0f3ef0d1d412320e0b70959d827f36
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c7-gD.md
        sha256: 8f77035fd7936ebeab4929c41e30ed1152926f234e3702dfc439f834e80833f7
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c7-gE.md
        sha256: fa8522248cb6e9370f1cf2753b5fda87e2b15c89c7b296f26c002348b903c522
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c7-gF.md
        sha256: 46fd884e0e13cc6ca3847a1aa024a1c762d784a90e82c18f1a58cbd5573cfe62
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c7-gG.md
        sha256: f672f225d8e2ee90ad9a0baf19800cf626aa06ae968aff65708fc137cc4d5b82
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c7f-gA.md
        sha256: ef281bc5739549a93bed3b304da7e619391090c659cf2217dc2865bd9756b39d
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c7f-gB.md
        sha256: f4c24f2aae1b913df81179bd74021fde60126607609bffb732b177d625bc036d
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c7f-gC.md
        sha256: c347aa62985f8df4447805f51d7350cd94cf6aaa9c9b339dcb13ee8d8c90a234
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c7f-gG.md
        sha256: a6ec9ba70cba9b5db514b4895510c4cfd15447976ca847ad39ccafbc25682e09
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c8-g1.md
        sha256: 8c96ded20feb288bfa69075334010acd4297e851fc079c73b21e828c80eb4b18
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c8-g2.md
        sha256: 0fd082c14fc2fac186ae9514cb19922e097ef3256f7043c2ced620ab12fad91b
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c8-g3.md
        sha256: 28f3e9856c602e2e341cd469e4006f22634646803806a1262e50c27c7c9bc6e9
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c8-g4.md
        sha256: f7fe166a9de00c4f85e043bcaad9a01bce1d82f071fba8958c19a3a06213aea2
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c9-g1.md
        sha256: 4682369a5d30c4339b8beb31bef32afb669cb1b4e3ceac36bd1602896a068444
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/IMPACT-c9-g2.md
        sha256: cf0c33ac9208c95be8a9cf2b55ea65a2e7427f3f5d537b258060caa7d9cc4f78
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/RAISE-C1-1.md
        sha256: d9220825e88a7e5b7f9cc1303bad73d316673858245f4a60c1afdf98a655d096
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/RAISE-C1-12.md
        sha256: 7206e9ee64a3b2c53749d0850fdc2e9a7655839b374833e584d9d88766e8caf6
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/RAISE-C1-2.md
        sha256: 8627a4888a8aa579da49087af7036fb9c0f4f34e4a354f4a325d6156c252c7a4
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/RAISE-C1-3.md
        sha256: f74c38ca837a8aa0e5552b0f5be27a0d7b53196dc314dc4bcd56f1719cdc4885
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/RAISE-C1-4.md
        sha256: 64756b1b2d7d7306016bb5f811dae3e1093659771436ba42490987049b1d44fc
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/RAISE-C1-9.md
        sha256: c97d09af52822c24316a439d6c02fd4354cbcee5b55cde859b5bdbf42fb1c551
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/RAISE-C10-1.md
        sha256: f994844eb926bf17eef196226869c91f35a20820a859254fede8dbdeedb9c598
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/RAISE-C3-1.md
        sha256: 15ab563694a9b34a06087ff2340b09157defde385b062d2badd007e3272830cb
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/RAISE-C4-1.md
        sha256: 30d555534677be8a6408a32a9138fb5a327ecaaeb8a3a17e777deef389830462
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/RAISE-C4-2.md
        sha256: ac97a790153fecb83f64e5415ffd29e3a89669d1004c4e0b2a65334fcbc58bbd
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/RAISE-C5-1.md
        sha256: 04332ddae09ae05fd6984d75597805909979f2aeda2d89909628620f63a90260
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/RAISE-C7-1.md
        sha256: 9bd2c66307a9b945e032b0b1af87e250cb80d20c35b1f9b5338d519c462b71f4
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/RAISE-C7-2.md
        sha256: 7d2673d1e70a681a8940d0d6c068304743d18e2b64ab13a32de840c5ba59d6b2
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/RAISE-C9-1.md
        sha256: b581ec2aafabc1909e8f048901395d74d734292f19ca7785a1dfd40bc8cdab96
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/RAISE-X31-recovery.md
        sha256: 55209a39fd9d667f22fbe34f6d60653068d65c5e6e71d4bfeb131e50e06e3e05
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/RAISE-X32-recovery.md
        sha256: 93b71ce377648c63fbd37043351c87aba94a91f49b041d6f27532066bc410ae2
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/REPORT-e1-gA.md
        sha256: baf69d0afb25508040af4db151e13608f0e6bb20c5c8851f51e1ccdb0026d432
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/REPORT-e1-gB.md
        sha256: a2249d3bb26685a2f22fff2de8650888b7f433aae59aa2190288b088cb64aa08
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/REPORT-e1-gC.md
        sha256: 9fdcd923b309241de443a209a81fe4a5db22619d4a683b8895b389ef0b79e191
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/REPORT-p1-g1.md
        sha256: 519c70d1f28543995c6cdf1662748e0d52220608c58a7150353989d546c615f1
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/REPORT-p1-g2.md
        sha256: 5f81c78dfdcf8fb8b4177bf93685ba1b3936f05ff204af3526d00d1a065bed7d
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/REPORT-p1-g3.md
        sha256: 19d226dcce0d043ea444f96114bc62ca8a8a609c56e1d25305c545b6c5702d07
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/REPORT-p1-g4.md
        sha256: d0aba617a8694cafd9f0dd0cb5726e3b1522e45cd6ad10c251a3aba59b8381a1
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/REPORT-p1-g5.md
        sha256: afb853cc1a6ce61d38416d88d75fe51f95184426d815d9d447b996703beaaa68
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/REPORT-p1-g6.md
        sha256: 6b568c52c2d8a06d6ef9f27f1c1c7dea926bf63b9971a938c9cd15323a278ebe
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/REPORT-p1f-g1.md
        sha256: 61761da78c19026d442ad0d58927afaa40e53670b89f8102f1411f72939d700c
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/REPORT-p1f-g2.md
        sha256: 8ffac1d38ea68aa4e9724971bf10deab4a78f9840e272778c64e4af4a468f711
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/REPORT-p1f-g3.md
        sha256: 590aa6d706140938c662112e1bf07fe90ee56eb3f3cb12d77f4c2dee94ba7fce
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/REPORT-p1f-g4.md
        sha256: 316d0aec7335978b309a45ed30e89d84a775a858e6d3816d7e9b66aed3cd2746
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/REPORT-p1f-g5.md
        sha256: e7578c402a7209ab570d50df7f5110835dfacba5b316ea57c8e31b3fa995e998
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/REPORT-p1f-g6.md
        sha256: 6e2da73ae39292a87b541acf52c911e1ea1aa90f55ac05665b464491ead19390
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/REPORT-p2-g1.md
        sha256: 90f6e8f32d9034a7d4eee96d85c353e22e52f9e7b2026868be9d47c44b0fbead
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/REPORT-p2-g2.md
        sha256: 9b3192ffcf8d53ec4c80048cae88487c7b34dec4a1f2c2d0af034dcf17d313b9
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/REPORT-p2-g3.md
        sha256: bcc1beeed13feaab6dbc0f35664a1b4bbc24a3858eadd59fff9a840565d99380
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/REPORT-p2-g4.md
        sha256: cfc8f8fe5da2c7a3568fd27da1bf26d0295cd938183c322c0e1f2cb8841aed28
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/REPORT-p2-g5.md
        sha256: aa3446cf9b28aa3b2c6fb8054be432edb2d9e6e0c4ac03467c3a4e1df3a801bb
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/REPORT-recovery-r1-g1.md
        sha256: 61566e92ae486c8b3f2c8c99e2dd7a722d397db8ae112ce382e736f5836edea2
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/REPORT-recovery-r1-g2.md
        sha256: 76790a9eddcc275e3066e6491b48ad1ac5ab1e7e40e0c5b8967078496e480a6a
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/REPORT-recovery-r1-g3.md
        sha256: 2710d3cf1f4c4fdc409b11ef760b27650319137b5a19657e5536e3d6639024f4
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/REPORT-recovery-r1-g4.md
        sha256: 77c710f0dbf50fd12a2229c95317b0c3da3400fc1f91f8eb8562f7cdb1fee321
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/REPORT-source-change-1-g1.md
        sha256: 25365b6f3b58ed0df52c249cdd7382c3aa425b8a5019f7b3744a57cd47213a11
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/REPORT-source-change-1-g2.md
        sha256: 1b977115c74dbbffeb52ec536bc1db7d3648d80aca427f9044d2ef959352d83c
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/REPORT-source-change-1-g3.md
        sha256: 0c8cb453cce3a7068478bf0a5517a333abc777926cb88e2692102a7651f2e384
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/REPORT-source-change-1f-g3.md
        sha256: 4a129c591e41d5ae79edd53d33f4d696a0f15cd6177e688b3a3d0fdc54f627b9
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/REPORT-v1-g1.md
        sha256: 56321da1637696fa0cb0cdbe2b8aabe3298562da7c7c56b1626d2086a006bd9b
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/REPORT-v1-g2.md
        sha256: b525c7766cc4ccfadf79a41cf1fd3cc8f8a6ebcd395b367d4084a62ecdab62d5
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/REPORT-v1-g3.md
        sha256: a8bb4e60bc220c7ae31d3fe68d86d7fd495f4b0aca7af8a0531b7baa8b79cac9
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/REPORT-v1-g4.md
        sha256: d4c1aa695ec1c56d69fbd1ec658c77df2b1cdec369603770b9588364fe3f6d8c
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/REPORT-v1-g5.md
        sha256: 81b841724d690c9e76ec65248628a4ba1f688d2b8165718d36a822e922bd7cbe
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/REPORT-v1-g6.md
        sha256: 77eda5afc3b63cac95ca4c7aaa0c7cbbd453bf76d96d0aae64e2358abc0cdf3f
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/REPORT-v1-g7.md
        sha256: ea93f514e6de8ce650a0a336cc3e0429ea0e983aa88eab04a8fcbcd3f07bde80
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/SCOPE.md
        sha256: 05366e1977fbf861d77fc10b4670ecd879e2d15baaec56e617db20acc3748e3d
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/SOURCE.md
        sha256: 33489110736a7c60b8bea9b5fbe18f55b89634c5584d545f1920c475fe3dfab6
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/TRIAGE.md
        sha256: bc3cd667da706db852cb630e0e5dab1f7ef67c5c966f34847bf8c83e4d3dc6c2
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/VERIFICATION-1.md
        sha256: ca9a58d3cc8d8382357d14e3ff98ad444145057a89957592842233de6f32a656
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/VERIFICATION-2.md
        sha256: 3695b17681a09124cdeb336c7ae08376365d32dbb0a7ecdc7cf12dc77fdb3af6
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/VERIFICATION-3.md
        sha256: 4a0e53cccc0f67fc09be925066ba91954fecae485de65edc1f635988609d6d88
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/VERIFICATION-4.md
        sha256: 3513647c5270a4f1068ea390d2cbc7b68f68326a85549825521d3e9d50a6190e
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/VERIFICATION-5.md
        sha256: b2a2d942d3addadbfbfec5662844ffa8e26cb2a1ec4bac33ad79341a75be085a
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/VERIFICATION-6.md
        sha256: e3a2c81bddafa279c96eb11e449633bb11ee5e1a0c6abbfec9da8948b3b80cbb
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/VERIFICATION-7.md
        sha256: 2ab9c71e6b87bcfc798699d2fb76bb81d26191d788657daa5bee0362bc45c1da
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/project/AUTHORITY.md
        sha256: 66d0d8b1b0d0bfd41607fabf846e78c21e2bff019a574147aff3791de9688d57
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/project/STANDING.md
        sha256: e334f2273b1bb03837ebdbbfba1110656c33c106fb992e683ed2848f245bb105
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/project/WORKSPACE.yaml
        sha256: af0c21912f78492fa52b2efc5d73df5f1444f35beb0a2d3130675cfa7ed96599
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/project/context/CONTRACTS.md
        sha256: d01ca7c5d6b46c0e5625c34ab08c7126fd587b804184bc4f86b67d0c29dec01d
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/project/context/HOST-REFERENCE.md
        sha256: afb84db29c046ea7f1a1f10f3cd47bcb70319876e51bafed731f3a36b9801830
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/project/context/MODULE.md
        sha256: 66767d7fdda07f25d6a0beeda973906b072aea03f8d5f80065df16700da7d73d
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/project/context/SCOPE.md
        sha256: 28526ec250f47cf18f744a3c366905828581a7d0ae6eb6308c676ced05d996f2
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/project/decisions/DECISIONS.md
        sha256: 5b076c50eeda1e7bef82dd16151eaba4bb03a5075031a2ad94b42d320fac3f49
      - path: items/FEAT-001-S3/fix-C18/dispatch/155-architect-stop-12/in/project/roles/chatgpt.yaml
        sha256: e118ddc6302f857b37f3feb05b31077dd483e4288218f4069fd64e5dcca16bb6
  - repository: /workspace/scratch/628c0886f810/emailpayments-resume-src
    head: "7fede5571de0c24d696acc5c96f7fd839d2dc526"
    uncommitted_paths_read: []
```

All in/ references below identify this dispatch's copied working-tree inputs, initially uncommitted. Source paths refer to /workspace/scratch/628c0886f810/emailpayments-resume-src at 7fede5571de0c24d696acc5c96f7fd839d2dc526 unless expressly historical. Fixed design exports are the registered f91b06bc17197723cd85dcfa5470a7666c38262e copies, not current application code. The requested role is gpt-6.1-sol/xhigh; the child runtime does not independently expose its exact model identifier. Retain the actual spawn metadata with this return; no independently verified model substitution or separate-model claim is made here.

### Dispositions

Every fix-now row says the obligation belongs in this repair. It does not assert that an already-built mechanism is still broken, or that an unbuilt amendment has passed its checks. Earlier triages stand where the new evidence changes no premise. Triage 10's historical C8 exclusion and Triage 11's C11 scope are preserved at their stated scopes.

| Item | Disposition | Reason and evidence | Follow-up | decided-by |
|---|---|---|---|---|
| C1 | fix-now | F1/R1 requires lineage to preserve the ended-payment row used for add-back. The pinned lineage branch already rekeys every allocation and moves a key whose only state is an allocation (src/engine/displace.ts:63–77); combine still locates rows through allocation occurrences (combine.ts:282–327). Leaving this guarantee out can restore false settled. | Preserve Slice 1. Demonstrate ended-only and mixed-mark lineage with unchanged marks and independently worked successor money; retain the no-successor control. Do not absorb T-X2's separate field-merge policy. | architect-recommendation |
| C2 | fix-now | F6's shared state/last-holder rule also supports C1 and C7. allocation.ts:14–60 already distinguishes live, suspended and ended and ranks a live allocation ahead of a suspended one. This is one representative selector, not a complete occurrence projection. | Preserve Slice 1's state/rank matrix and withdrawn live-plus-suspended regression. Keep the established S6 strictly-later end-instant obligation separately; do not substitute id ordering for chronology. | architect-recommendation |
| C3 | fix-now | R2 and the owner's recurring-class fold cover direct entry points, nested recorded membership and semantic operands. The current canonicalizer leaves nested membership in parent ties/context (canonical.ts:70–106), and applyChanges begins with raw arrays (state.ts:50–55). e1 A/C, c7 A/B and V5 P24/P26 establish that equal canonical output can still carry the wrong financial meaning. | Slice 2 owns normalization before positional reads and parent ties, purpose-specific operands, raw/context/codec observations and purity. Preserve duplicates, absence, evidence sequence, operation order, index-before-date order and independent identifier matching. Equal-meaning ambiguity remains T-X7. | architect-recommendation |
| C4 | fix-now | F3/R3 still fails if withdrawn amount matching masks a named live payment or the first unplaceable group member masks later anchors (owner.ts:423–456; V5 P06; recovery G3 M07/M08). Triage 10 already places the complete winning tier before anchor selection. | Keep Slice 3's full number/amount membership and first placeable existing anchor, including absent-host retained keys; all-unplaceable receipt groups remain terminal. Preserve sole scheduled placement and all original date/conflict conditions. | architect-recommendation |
| C5 | fix-now | F2's harm is a likely retry silently kept because one fitting failure date wins. Current numbered-ended, amount-ended and reported routes each reduce too early (owner.ts:418–477; V5 P07; recovery G3). Sorting alone does not resolve straddling dates. | Compare against every fitting date in the selected tier, including unplaceable members. Missing end dates cannot prove all-on-or-before. Keep report number matching, same-email behavior and existing cross-tier priority; reports acquire no invented payment identity. | architect-recommendation |
| C6 | fix-now | The credit path is the same several-possible-payments class already repaired for host entries. owner.ts:706–714 still picks one accepted attempt and can miss a later usable anchor. The existing Ask can therefore name the wrong payment/cycle (03:29,44,114; V5 P08; Triage 10). | Slice 3 keeps number precedence, whole winning group, all IDs and first allocated anchor. Preserve terminal host/home fallback for an all-unallocated group, lifecycle/watch guards and T-X8/T-X18 boundaries. | architect-recommendation |
| C7 | fix-now | F4/R4 remains wrong when a question names a payment on an unstamped occurrence. Current Review/Reconcile use a singleton anchor although they can name plural payment identities (decide.ts:668–685; V5 P09). DD-23 stamps the occurrences shown. c9 confirms occurrence membership, owner, options and payment identities are distinct fields. | Slice 3 owns the complete non-picker projection, now including C7a. Preserve owner/placement, options and candidates under their existing contracts; keep S6 stamping/transport/action implementation as an explicit unbuilt consumer obligation. | architect-recommendation |
| C7a | fix-now | C10-1 supplies new evidence about C7's last-held-only projection. One last-held allocation cannot cover a named attempt's multiple unreversed occurrences, whereas correctionChanges reverses every allocation without reversedAt (decide.ts:374–385). Splits are permitted by 03:16 and accepted by exported applyChanges allocate (state.ts:123–127). c9 G1 M02 distinguishes representable supplied splits from a proven high-level built split producer; neither an absent deployment nor an absent high-level split producer excludes this supported input contract. | Amend C7 within Slice 3. For each named attempt on a non-picker payment question, cover distinct unreversed allocation keys plus retained last-held coverage, using the same decision state and resolved refs, including in-call prefixes. Prove split Review and Reconcile, duplicate keys, ID/order permutations, missing-host keys, mixed suspended/merged/ended history and no changed money/options. Preserve C18-7e/7f. The missing c9 group 3 and later clearance remain owed. | architect-recommendation |
| C8 | fix-now | The current-producer guard remains F5/R5 and DD-47's authorized boundary, already built before deciding (decide.ts:128–169). Triage 10 excluded only historical external-record remediation, not this guard or valid current-producer replay. c8 G4 confirms generic JSON storage, the dedicated decoder and direct replay are different boundaries. | Preserve distinct repeated-kind/index diagnostics and valid same-kind-across-events/interpretations controls. Keep historical remediation excluded at P2 with exposure: none held (DF-01, 2026-12-07), contingent on current guards no longer producing that malformed layout. Earlier BillTap is outside DF-01. S6's recoverable seam answer remains owed. | architect-recommendation |
| C9 | fix-now | D-011/D-012/D-013 explicitly put newer statement figures and same-figure handling in this repair. Current apply_statement can leave an older assertion in place (state.ts:143–157), and combine gives that assertion precedence (combine.ts:150–169). C2-1 also shows balance idempotence must not suppress independent expected/minimum metadata. | Slice 4 preserves D-013's exact scope and C18-9a–9h, including newer positive figures and same-date zero-closure lifting. Keep other equal-date conflicts and plain second-statement admission in their existing tickets. | architect-recommendation |
| C10 | fix-now | D-014 requires the dated-zero/after-cutoff-return result in both reading orders. The current earlier-cycle loop skips payment-settled cycles (decide.ts:978), while closure dominates add-back (combine.ts:140–160). Recovery G1/G2, X32 and Triage 10 show matching and evidence retention are independent gaps. | Slice 4 owns hypothetical-zero closure, qualified zero retention and the correction-specific matching repair. The designer owns the exact mechanism; this triage does not certify the endpoint formula. Preserve ordinary watches, qualification, current-revision/date/lifecycle/identity guards and no additional closure authority. Run the unequal-money pair, all negatives and C18-10t through existing gates after resources are authorized. | architect-recommendation |
| C11 | fix-now | F5/R5 includes reconstruction, not merely unique keys (04:204–208). Current first-main selection is cached while per-unit state advances (decide.ts:178–201); context retains only evaluation projection/coarse owner, and replay freshly selects/falls back (contextOf:1026–1063; replay.ts:46–64). V6 P29/P30, V7 P31 and c8 confirm Triage 11's scope and the distinct capture points. | Keep Slice 2's full already-supplied selection/evaluation states, exact key plus nullable kind, normal/leftover paths and ordinary refinement. Prove raw/codec/public triple and selected identities against original full-input execution. Keep canonical absence/evidence/duplicates and equal-state elision. Measure size/work; no measured breach or new capacity/refusal rule is established. Coordinate v2 writer/reader; keep generic JSON unchanged and future S6 dispatch separately owed. | architect-recommendation |
| F1 | fix-now | The original P1 is the lineage/add-back obligation, now implemented by C1/C2 at the pinned source (SOURCE findings; displace.ts:63–77; combine.ts:290–327). No deployment fact excludes a supported lineage operation. | Preserve and prove C18-1a/1b and the ended-only gate control. Built source is not a reopened approval gate. | architect-recommendation |
| F2 | fix-now | The original P2 is still a required several-failure and determinism fold; current owner.ts:459–477 still chooses one fitting failure. No planned S6 supplier ordering can establish the correct relation. | C3/C5 own the root, with independently correct Ask/evidence-only outcomes before permutation equality. | architect-recommendation |
| F3 | fix-now | A live number-named payment must survive the unrelated withdrawn amount route. The current step order still exposes the reviewed case (owner.ts:423–441; V5 P06). Undo being an unbuilt higher-level writer does not narrow the owner's explicit F3 assignment. | C4 owns live/ended/withdrawn membership and original negative conditions; C7 owns resulting occurrence coverage. | architect-recommendation |
| F4 | fix-now | The review's two-cycle correction still names plural identities on one card anchor (owner.ts:679–687; decide.ts:668–685). DD-23 makes omitted occurrences material to future stale-answer protection; no implemented mapper currently repairs that producer output. | C7/C7a own the pure-engine coverage. S6 must later demonstrate stamps, recovered refs and chosen-action guards through the real bridge; keep that separate from built engine proof. | architect-recommendation |
| F5 | fix-now | The repeated-kind producer is now refused under C8; valid current inputs still expose separate C11 replay loss. Historical absence does not excuse either supported-producer obligation (V5 P10/P27; recovery G4; c8 G3/G4). | Preserve C8 and complete C11. Only historical malformed-context remediation keeps Triage 10's dated exclusion; do not broaden it to every old-looking or current replay defect. | architect-recommendation |
| F6 | fix-now | The shared-rule half is built by C2 (allocation.ts:14–60; combine.ts:298–325; relate.ts:100). The independent device-clock half remains the previously assigned S6 injection obligation, not a new reason to redesign engine clocks. | Preserve Slice 1's ranking proofs. Carry the strictly-later end-mark requirement and backward-clock/tie check to S6/CONTRACTS at close, as existing Triage 1/3 require; its unbuilt status remains visible. | architect-recommendation |
| C1-1 | fix-now | The raise identifies an unauthorized cross-event reordering, not a need for a new product policy. Current DESIGN C18-3m keeps event index ahead of dates across events, while equal-rank failed/returned within one event has its own order (DESIGN:435–437; V5 P23). | Preserve C3's numeric index-before-date comparator and reverse-date two-event control. This is the designer's existing technical repair under the mandate, not a fresh owner question. | architect-recommendation |
| C1-2 | fix-now | Reported failures have dates/claims and no attempt or host-payment identity to name. Inventing names would change the contract. Current C18-5a/5c/5e define observable relation, owner/anchor and actual attempt references (DESIGN:467–471; V5 P18). | C5 tests Ask versus kept evidence, real IDs only, full fitting dates and one attempt when the same failure also appears as a same-email report. Preserve no invented report ID or schema expansion. | architect-recommendation |
| C1-3 | fix-now | The displaced-payment picker has offered destinations distinct from the suspended source key (displace.ts:83–99). DD-23 uses the attempt revision for pickers; current C18-7e expressly preserves offered-key membership. The proposed global union must not erase this exception. | Preserve the actual picker exception and producer inventory, with S-62/C18-7e. C7a applies to non-picker questions; do not add the displaced source as an offered choice. | architect-recommendation |
| C1-4 | fix-now | R1 needs a discriminator that fails when the ended row is lost; a partial host entry can conceal that failure. C18-1b explicitly pins settled intent and the successor host-entry assumption, giving 6000 rather than the unfixed 0 (DESIGN C18-1b; SOURCE F1; original raise). | Preserve the independently worked money observation and its host-read fixture provenance. A move-count assertion alone does not prove the add-back/settle behavior. | architect-recommendation |
| C1-9 | fix-now | An older nothing_due closure can dominate a newer zero assertion, so D-014's owed result requires handling that closure too. Current C18-10g expressly covers the old-closure/two-arrival-orders case (DESIGN:521; combine.ts:140). | Keep with C10/Slice 4. Demonstrate clear_closure plus zero@newDate and the later returned payment's add-back; do not merely assert that a new balance record was written. | architect-recommendation |
| C1-12 | fix-now | This repeats C1-1's cross-event ordering exposure. Current C18-3m and V5 P23 address exactly the otherwise invisible change. No additional policy or independent scope expansion follows. | One obligation with C1-1/C3; preserve the explicit reverse-date event-index control, rather than add a second repair. | architect-recommendation |
| C2-1 | fix-now | D-013's same-figure idempotence governs the stored balance figure. It does not authorize dropping a statement's expected/minimum metadata. Current C18-9h separates those observations (DESIGN:508; SOURCE D-013; original C2.closer observation). | Keep the balance unchanged while writing independently qualified metadata. Include the minimum/card-result control and an idempotence case that would fail without C9(c). Do not manufacture provenance for a seeded cross-email equal-date fixture. | architect-recommendation |
| C3-1 | fix-now | A withdrawn attempt with live and suspended allocations distinguishes state rank; an accepted attempt or array permutations alone need not exercise last-held mapping. allocation.ts already ranks live over suspended, and combine.ts:306–310 uses the selector for withdrawn rows. | Preserve C18-2b with withdrawn lifecycle, both ID orders and the row on the live allocation's cycle; no new helper or financial rule is needed. | architect-recommendation |
| C4-1 | fix-now | The F3 root includes ended number matches and competing withdrawn/failed amount matches. Current C4/C5 membership contracts and C18-4e/4f cover those cases (DESIGN:640–680,465–466); leaving only live-number precedence would repeat the same shortcut. | Preserve exact-number tier before unrelated amount matches, the complete chosen group, existing date/conflict limits and its stated Ask relation. Cross-tier reported-failure priority remains T-X28. | architect-recommendation |
| C4-2 | fix-now | A scheduled receipt placement's two_cycles card offers current destination keys, while its ended source allocation can be on a closed key. It is an actual cycle picker, covered by DD-23 attempt revision, not an ordinary several-payment question (owner.ts:390–400; decide.ts:835–841; C18-7f). | Keep occurrences equal to offered option keys and exclude the old closed key in C18-7f. A correction with several possible payments is not thereby a cycle picker. | architect-recommendation |
| C5-1 | fix-now | The report-number route exists independently of amount/date; when both have matching numbers, the amount route is intentionally closed. Dropping it can turn a known returned transfer into a new payment (owner.ts:468–477; original reviewCycle7 references). Current C18-5f states the route and competing-attempt control. | Keep that route in C5's winning failure tier, with its failure-date relation and no invented report identity. Preserve existing cross-tier precedence and the C2-number negative. No new report-over-attempt policy is chosen. | architect-recommendation |
| C7-1 | fix-now | The external review establishes that alphabetic amount order made a wrong money fallback deterministic. Current credit and scheduled readers still admit anyAmount fallbacks (owner.ts:705; in/REPORT-e1-gA/B; V5 P24). This remains R2/R3, not a user-selected fallback menu. | C3 uses semantic financial operands and independent display provenance. Prove missing scheduled/credit meanings cannot create matching money/holds, while valid identifier-only behavior survives. A qualified extractor fallback must bring scheduled meaning/provenance; the actual producer remains FEAT-002/S6 work. | architect-recommendation |
| C7-2 | fix-now | Nested membership order still survives in canonical context and equal-parent ties (canonical.ts:74–106; e1 C; c7 A; V6 P30). The report grouped evidenceIds with membership, but evidence is an ordered recorded sequence, so that list cannot be sorted indiscriminately. | C3 normalizes every enumerated unordered nested list before parent ties and captures it consistently. Compare raw/codec context bytes as well as replay. Preserve evidence prefixes, append-once behavior, duplicates, absence and operation order. | architect-recommendation |
| X31-recovery | fix-now | The supplied recovery excerpt gives a valid generic-statement/receipt cache history whose candidate statementSeen differs from evaluation state; the qualifying-amount control removes the divergence. The source cache/context/replay branches support that distinction (decide.ts:184–192,550–588,962,1026–1063; replay.ts:46–64). Triage 10 already placed it in C11. | Keep one C11 obligation. Demonstrate the discriminating history and control after transport, including selected identity. The excerpt is source-derived; this consult ran no probe and does not relabel it executed. c7f G's separately reported executions retain their own provenance. | architect-recommendation |
| X32-recovery | fix-now | A payment-settled earlier cycle currently loses the zero cutoff because !isOpen skips it, even when correction matching succeeds. With host 15000 and payment 10000, fallback arithmetic and zero@T add-back are observably different (decide.ts:978; combine.ts:150–169; recovery G1; Triage 10). | C10b/Slice 4 retains qualified zero separately from closure permission. Prove 10000 remaining on the zero basis in both orders, including the Oct23 ordinary-watch control, host/email/paired forms and all new-path exclusions. | architect-recommendation |
| C9-1 | fix-now | The raise's unresolved-preservation premise is stale against the supplied current DESIGN: B7 now names the S-14 exception, C18-10t requires the August evidence-only write, and Slice 4 names the exact test/supplement (DESIGN:253,867,1065). The pinned S-14 inputs have a counted August payment and no August CycleState (decideStatements.test.ts:72–100); state.ts:33–46 can create one from the host. The metadata write serves the already-owed C10b cutoff without changing immediate spending/remaining or adding closure. | Preserve original scenario/input history and independently derive/review the named supplement before the narrow test amendment. Replace only August untouched/the exact three-change count; assert the exact four changes, zero target/date and applied results plus unchanged September/October outcomes. No invented age/existing-state gate, relaxed multiset or new retention policy. The raise's 2c14f48 test execution was not independently checked at this pinned source. | architect-recommendation |
| C10-1 | fix-now | This is the new evidence behind C7a, not T-X23's split-picker amount or T-X22's scheduled visibility issue. lastHeldAllocation returns one record (allocation.ts:59–60), while accepted split allocations can affect several keys and correctionChanges reverses all unreversed ones (combine.ts:301–325; decide.ts:374–385; c9 G1/G2). | One obligation with C7a. Amend non-picker occurrence coverage and demonstrate split Review/Reconcile with both cycles once, stable IDs/orders, same-state prefix and missing-host controls. Preserve attempt amount, financial writes, owner/anchor, actual options and actual picker exclusions. c9 group 3 remains missing impact work, not a reason to ticket F4's supported representation. | architect-recommendation |

### Decision records and counterexamples

Keep C7a/C10-1 within C7/F4, scoped to non-picker payment-question occurrence coverage · the existing stamp rule and whole-attempt correction need every unreversed allocation key, while last-held supplies only one representative; the supported input contract admits a split without a deployed-population premise · reject deferral under the unrelated picker-amount/scheduled-visibility tickets and reject excluding all splits merely because no current high-level producer was found; preserve the actual cycle-picker contract · decided-by: architect-recommendation · premises: [P09, P19, P20, S12-P1].

Keep the narrow S-14 assertion amendment in Slice 4's C10b proof · current B7/C18-10t/Preserve already reconcile the older no-write assertion with required dated evidence; original inputs still yield the same immediate amounts, and no prior CycleState is required by state creation · reject an invented age/existing-state admission gate and a weakened change-multiset assertion · decided-by: architect-recommendation · premises: [P13, P21, P22, S12-P2].

Keep C11's complete already-supplied states and exact unit reconstruction in scope · c8 confirms Triage 11's reader/population/timing argument; missing external adapter invariants do not defeat an approach that stops depending on deletion of observable rows · reject treating DF-01, generic record validity or future S6 validation as proof of present same-version replay, and reject a new input-refusal/capacity policy without its own authority · decided-by: architect-recommendation · premises: [P10, P23, P27, P29, P30, P31; S11-P1].

S12-P1 — verified source / supported inference: lastHeldAllocation selects one allocation, correctionChanges reverses every same-attempt allocation without reversedAt, and applyChanges accepts allocate operations independently. Therefore a last-held-only non-picker projection is not sufficient for the supported split representation. Static inspection, not an executed stale-action reproduction; actual S6 action/stamp behavior is not built here.

S12-P2 — verified current design and pinned test inputs / supported inference: the supplied design now names exactly the S-14 exception the raise said was absent. The pinned input has August's counted settled-intent payment and no August CycleState, and cycleStateOrNew can create that state from its host row. Under C10b's proposed gates August therefore receives zero evidence; the four-change candidate remains an acceptance requirement to verify, not an observed result of an implementation run by this consult.

### Evidence reach, continuity and remaining work

The supplied packet was inventoried and its research/impact/verification sections, raises, source, change/approach/design and available scope history were examined for these obligations. Historical report claims retain their reported revision and execution reach; this is not a rerun of their probes or an independent whole-project audit. Direct checking was concentrated on the authority boundary, current allocation/lineage/group/card/capture/statement paths and the new c8/c9 evidence. No forbidden BillTap source, withheld diagnosis/register/changelog, other dispatch, deployment store or new application revision was inspected. No dependencies were installed, tests executed, source changed, data mutated, staging or commits performed.

No source or owner-policy fact is decisive and missing for these scope dispositions. The absent c9 group 3, amendment pilot/verification/scoped gate and later review/closure remain work toward candidate readiness. The exact consumed-counter ledger is not in the permitted packet; this consult uses the named exhausted counter and does not invent its current value or a replacement ceiling. The stop report must carry its real counters and this return unchanged. Raising the ceiling, parking, or changing an explicitly required outcome is not decided by these rows.

The strongest limiting evidence is retained: simultaneous splits are supported/representable, not observed as deployed high-level histories; future S6 validators, mapper, stamp finalization, action writes, permanent-ID handling, version dispatch and native transport limits remain unbuilt or unobserved. Conversely, absence of deployed payment decisions under DF-01 excludes historical external remediation only, not supported new producer defects. C11's increased serialization population has a real cost to measure, but the packet establishes no breached limit or authorized new refusal policy.

The caller owns updates: append this return as Triage 12 in the existing SCOPE.md; fold C7a/C10-1 once into DESIGN.md's C7 contracts, producer census, Slice 3 and acceptance cases; preserve the current C18-10t/S-14 supplement obligation in Slice 4; keep C11 capture and its proof in the existing design/premise records. At S3 close, record what actually shipped plus the separately owed S6 clock, card/stamp/action, identity and version obligations in context/CONTRACTS.md. No new parallel canon, ticket, owner ruling, or model-independence assertion is created here.

### Byte-stability check

HEADs remained unchanged through the check. All 219 initially hashed packet/source/context/fixed-reference files retained their initial digests; no mixed source revision was found. The source read evidence is clean. The workspace's listed packet evidence is working-tree, uncommitted; this is not a claim that the whole workspace is clean. Output files are consultation results, not application changes.

The loaded worker policy and method files were also compared byte-for-byte with this workspace HEAD and matched:

| Workspace path | SHA-256 |
|---|---|
| AGENTS.md | 5fa33fcf4624608ac49832db83ad96c8367b659899d428d710ec0a0b9754148e |
| methods/agent-os/kit/skills/project-architect/SKILL.md | 069c60a0a097c33a1a43b898f84276b941bfc0da128e2f7509bd21f4af92734e |
| methods/agent-os/kit/skills/_shared/fix-design-contract.md | ab7e11f4e82d2e57d66588992bdccb01882ac073767a6d363b264c731954a79b |
| methods/agent-os/kit/skills/_shared/scope-triage.md | 0dac3f5b50905d13da11a04e24a8a253e9551d31c2dbf031e2b8a0eeec69dbc8 |
| methods/agent-os/kit/skills/_shared/fix-deep-orchestration.md | 1c7598d44be20fea66158b5168caf2eb2760b19910e650a653fed254a68289a6 |
| methods/agent-os/kit/skills/_shared/finding-disposition-covenant.md | 728d0c27d2cc09deef5d07ce39f8f1e2f4508f3d77ef1f537b984b43ff8a3129 |
| methods/agent-os/kit/templates/decision-card.md | 70ca48e3504e3252f2e4a5d1f235d9496e1c8e2384abcca267be8f551c2d84d1 |

Clean directly checked load-bearing application bytes:

| Path, relative to application root | SHA-256 |
|---|---|
| src/engine/allocation.ts | 2a5c5bf1edcd35b1b9caf683d3244749845c5f0c7796543d03fa4fc993e6550c |
| src/engine/canonical.ts | acee1764b19e190b31b4cd727c9cfc742a3c171a360680c1694a49764f25d62f |
| src/engine/combine.ts | 83f0f173189c750b757603045ab1efb1d4472de95e9d90e630ab056f29b51a25 |
| src/engine/decide.ts | f4604a007e025344cf60c6c46eb009532d6be67e038666e2696fab38275677bb |
| src/engine/displace.ts | e44476f3ba760066f81026339a6b02dbab3b1a8263ed487a992b801100058742 |
| src/engine/owner.ts | 6e69a2e84ed3f56c0df0d78d4cae0dc51168fa65765243586ad3097191be9eec |
| src/engine/relate.ts | 46b00fbb4b7e61cbb42b7343ec3f8368be2b20c66425f1406331e6adf3dc923e |
| src/engine/replay.ts | 3f07a94f1de1e871d1800983bcb5eae3033247907aa745107a5b35440a2602f5 |
| src/engine/state.ts | eb05cf9a66740acdd85ea973dbbdbc5f62533e8812f93c10eae9f30769c3eaef |
| src/engine/__tests__/decideStatements.test.ts | 17fe7ba3b29c93ee8035008ca2bff77004f655a1a2554c7e8c2efa0260f09f92 |
| src/engine/__tests__/fixturesA.ts | fd03ef4512cc226d463627886f5355a2fbc88fba28cf0a6591a9c25c7f9b61b8 |
| context/specs/BillTap-Email-Payment-Detection/03-Decisions-and-scheduling.md | c6c22a8b771e727d2bb1b89a089b28f5140b85a86efb43486e02720f16850462 |
| context/specs/BillTap-Email-Payment-Detection/04-Data-privacy-and-compliance.md | 7d12b50b4750e28bafb76c444fa43d7df11b8194a2893ed4fd00a63a5cc94ec8 |

Fixed historical exports are outside a Git worktree. Their supplied f91b06b provenance is not presented as a currently checked-out HEAD. Their bytes match the supplied digests:

| Fixed export | SHA-256 |
|---|---|
| 08_HANDOFF.md | 8d879455896dc7c65c4d17e1f9339bfd7473627a3122a8552c21d2d954c168e1 |
| 04_DECISIONS.md | 00d86b5124b80f10e8ece5f1efac2cd35e37dc72c214f4200e774fb6b41e98df |
| S3-DESIGN-NOTES.md | 818c7d54a9f043d1ce7e57f312ca27316fd459a8e419f8de5aa8e777ae6fa4f5 |

## Triage 13

## Direction

Keep the four-slice repair and every required outcome. Preserve the allocation/lineage and repeated-key guards already built in the historical source. Keep the C3/C4/C5/C6/C7/C9/C10/C11 amendments and C7a/C7b in their current owners. The new C12 P1 reopens C10a's correction-window contract: the reviewed implementation follows that contract, and the contract allows delivery order of two genuine returns to change the final money. The smallest coherent next work is to repair that timeline dependency inside C10a while preserving the accepted single-return behavior, C10b's evidence-only retention and the other established conditions. This triage does not choose the replacement algorithm.

The common concern is treating a present projection as the complete fact needed later. One placement is not all affected occurrences; one last-held allocation is not every allocation reversed by a correction; a current counted-payment set is not necessarily the qualifying set for an earlier effective correction; a later evaluation snapshot is not the earlier selection snapshot. State each rule at its actual consumer: non-picker coverage at C7, selection reconstruction at C11, and delivery-independent effective-date correction behavior at C10a. Real placement pickers keep their offered-key contract.

The item remains **NOT READY**. This is the sole charged post-exhaustion assessment, not permission for another dispatch, research round, fold, gate, build or publication. TRIAGE.md names exhausted dispatch and impact counters; SOURCE.md's DC-6 changes only the prior total-dispatch ceiling to 166 and retains the other limits. The live consumed-counter ledger is not supplied here, so the coordinator must report its actual values rather than infer or reset them. More budget or dropping an explicit required outcome remains the owner's decision. No listed technical item requires a new product-policy decision on this evidence. C12 cannot be parked as an unrelated ticket or excluded on DF-01 without narrowing an owed financial result.

### Evidence basis

Unqualified application citations in the table mean the historical active source at `7fede5571de0c24d696acc5c96f7fd839d2dc526`, not the later build. C12 citations explicitly mean immutable blobs at reviewed candidate `5dd687807ab76071fce23888c1a244bf75f80a22`, read only through `git show` in the current workspace. Packet citations are `in/` copies and are **working-tree, uncommitted** evidence; their content digests follow. Older research retains its own stated revision, execution method and reach. A researcher reporting a probe is not a probe rerun by this consult.

The packet includes all report families, the original source/findings and raises, prior scope history, the current change/approach/design, both later gates, V1–V9 and the original C12 review/investigation/disposition/reproduction material. It was inventoried and its factual answers, relevant branches, counterexamples and reported reach examined for the listed obligations. Direct checking concentrated on the authority boundary, allocation/lineage, nested normalization, group/anchor, correction/link/overlay, cached-selection/replay and new C12 endpoint paths. No application tests or synthetic reproductions were executed here, no dependencies installed, and no deployed data, forbidden BillTap source, other dispatch, diagnosis, register answers or changelog was read. The supplied reproduction remains reported execution evidence; its mechanism and the primary dates were checked statically.

The current project promises deterministic, explainable on-device decisions, verified authority for money changes, and questions when rules cannot decide (`in/project/context/MODULE.md`, `in/project/AUTHORITY.md`, spec 00 principles 3–7 and 03). The foundation stage and later S6/host boundary remain explicit. Neither an absent application implementation nor the dated no-external-decision fact proves an existing protection. The only historical external remediation exclusion carried below is P2 nonunique old contexts: **exposure: none held (DF-01, 2026-12-07)**, limited to this new repository and conditional on the built fresh guards; it covers no earlier BillTap population and no supported new producer defect.

### Dispositions

| Item | Disposition | Reason and evidence | Follow-up | decided-by |
|---|---|---|---|---|
| C1 | fix-now | F1/R1 requires lineage to preserve the ended-payment row used for add-back. The pinned lineage branch already rekeys every allocation and moves a key whose only state is an allocation (src/engine/displace.ts:63–77); combine still locates rows through allocation occurrences (combine.ts:282–327). Leaving this guarantee out can restore false settled. | Preserve Slice 1. Demonstrate ended-only and mixed-mark lineage with unchanged marks and independently worked successor money; retain the no-successor control. Do not absorb T-X2's separate field-merge policy. | architect-recommendation |
| C2 | fix-now | F6's shared state/last-holder rule also supports C1 and C7. allocation.ts:14–60 already distinguishes live, suspended and ended and ranks a live allocation ahead of a suspended one. This is one representative selector, not a complete occurrence projection. | Preserve Slice 1's state/rank matrix and withdrawn live-plus-suspended regression. Keep the established S6 strictly-later end-instant obligation separately; do not substitute id ordering for chronology. | architect-recommendation |
| C3 | fix-now | R2 and the owner's recurring-class fold cover direct entry points, nested recorded membership and semantic operands. The current canonicalizer leaves nested membership in parent ties/context (canonical.ts:70–106), and applyChanges begins with raw arrays (state.ts:50–55). e1 A/C, c7 A/B and V5 P24/P26 establish that equal canonical output can still carry the wrong financial meaning. | Slice 2 owns normalization before positional reads and parent ties, purpose-specific operands, raw/context/codec observations and purity. Preserve duplicates, absence, evidence sequence, operation order, index-before-date order and independent identifier matching. Equal-meaning ambiguity remains T-X7. | architect-recommendation |
| C4 | fix-now | F3/R3 still fails if withdrawn amount matching masks a named live payment or the first unplaceable group member masks later anchors (owner.ts:423–456; V5 P06; recovery G3 M07/M08). Triage 10 already places the complete winning tier before anchor selection. | Keep Slice 3's full number/amount membership and first placeable existing anchor, including absent-host retained keys; all-unplaceable receipt groups remain terminal. Preserve sole scheduled placement and all original date/conflict conditions. | architect-recommendation |
| C5 | fix-now | F2's harm is a likely retry silently kept because one fitting failure date wins. Current numbered-ended, amount-ended and reported routes each reduce too early (owner.ts:418–477; V5 P07; recovery G3). Sorting alone does not resolve straddling dates. | Compare against every fitting date in the selected tier, including unplaceable members. Missing end dates cannot prove all-on-or-before. Keep report number matching, same-email behavior and existing cross-tier priority; reports acquire no invented payment identity. | architect-recommendation |
| C6 | fix-now | The credit path is the same several-possible-payments class already repaired for host entries. owner.ts:706–714 still picks one accepted attempt and can miss a later usable anchor. The existing Ask can therefore name the wrong payment/cycle (03:29,44,114; V5 P08; Triage 10). | Slice 3 keeps number precedence, whole winning group, all IDs and first allocated anchor. Preserve terminal host/home fallback for an all-unallocated group, lifecycle/watch guards and T-X8/T-X18 boundaries. | architect-recommendation |
| C7 | fix-now | F4/R4 is an occurrence-coverage obligation at the pure producer. Payment selection, placement anchor, offered options and coverage are separate. The old singleton builders remain visible at historical source decide.ts:668–685; C7a/C7b and the new c9/c10 evidence complete the coverage meaning without moving action implementation into S3. | Slice 3 owns the non-picker projection, C7a allocation keys and C7b associated host keys. Preserve anchor, actual candidates/options, IDs, amounts, changes and effects. Future S6 owns transport, secondary-key revision propagation, stamping, stale/redecision and chosen-action proof; these are unbuilt, not present protection. | architect-recommendation |
| C7a | fix-now | C10-1's split witness remains inside F4. One lastHeldAllocation cannot describe all allocations that a whole-attempt correction reverses (historical allocation.ts:59–60; decide.ts:374–391). The contract permits splits (03:16), and exported applyChanges admits allocations independently. New IMPACT-c9-g3 confirms per-unit prefix/state and the absent application boundary; it replaces Triage 12's missing-report note, not the obligation. | Keep unit, retained last-held and every same-attempt allocation key without reversedAt, using the evaluation prefix; retain suspended/merged and missing-host keys. Prove split Review/Reconcile, ID/order variants, duplicate-key collapse and unchanged money/options. A supported input is not unreachable because its high-level producer or deployment was not observed. | architect-recommendation |
| C7b | fix-now | New since Triage 12. A named attempt can reach linkedPaymentId outside every allocation occurrence; failed overlay projection follows payment ID across supplied host occurrences (historical decide.ts:365–391; combine.ts:333–343). Existing implicit pairing can expose additional partners on allocation keys. IMPACT-c10-g1/g2, V9/P33 and 05_GATE.md independently support the narrower coverage-only amendment. Without it, a financially affected host occurrence can remain outside R4's coverage. | Keep the current C7b contract at DESIGN.md:396–430: explicit-link precedence even when absent, otherwise actual full pairing-map results on relevant allocated host keys, then every host occurrence listing those IDs. Preserve competitor/manual/overlay rules, evaluation-prefix identity, absent-match semantics and picker exceptions. C18-7k/7l must discriminate remote linked keys, implicit secondary partners, repeated IDs and unchanged financial/choice fields. No new matching, pair writer, identity validator or application action is authorized. | architect-recommendation |
| C8 | fix-now | The current-producer guard remains F5/R5 and DD-47's authorized boundary, already built before deciding (decide.ts:128–169). Triage 10 excluded only historical external-record remediation, not this guard or valid current-producer replay. c8 G4 confirms generic JSON storage, the dedicated decoder and direct replay are different boundaries. | Preserve distinct repeated-kind/index diagnostics and valid same-kind-across-events/interpretations controls. Keep historical remediation excluded at P2 with exposure: none held (DF-01, 2026-12-07), contingent on current guards no longer producing that malformed layout. Earlier BillTap is outside DF-01. S6's recoverable seam answer remains owed. | architect-recommendation |
| C9 | fix-now | D-011/D-012/D-013 explicitly put newer statement figures and same-figure handling in this repair. Current apply_statement can leave an older assertion in place (state.ts:143–157), and combine gives that assertion precedence (combine.ts:150–169). C2-1 also shows balance idempotence must not suppress independent expected/minimum metadata. | Slice 4 preserves D-013's exact scope and C18-9a–9h, including newer positive figures and same-date zero-closure lifting. Keep other equal-date conflicts and plain second-statement admission in their existing tickets. | architect-recommendation |
| C10 | fix-now | D-014 still requires both statement/return orders and correct add-back; zero retention and closure permission remain distinct (SOURCE.md:180–188; DESIGN.md:804–845; X32). New C12 evidence additionally shows that the current C10a formula is insufficient for two verified returns: a later-effective correction removes another correction's qualifying floor. Its literal implementation does not satisfy R2 (candidate 5dd6878 relate.ts:135–144; combine.ts:125–134). | Slice 4 keeps C9/C10b and their existing negatives/S-14 supplement. Reopen only the insufficient C10a correction-matching contract and its affected proof, with C12-1 as one obligation; the designer chooses the mechanism under the existing mandate. Preserve ordinary watches, 35-day cap, trust/revision/date/lifecycle/identifier guards, rival pooling and no extra settlement authority. Neither past gate clearance nor a deterministic wrong rejection closes C12. | architect-recommendation |
| C11 | fix-now | R5 requires reconstructing the original selected unit, not only storing unique keys. Historical decide caches first-main resolution while evaluation state advances (decide.ts:178–201); replay freshly selects and can manufacture an empty placeholder (replay.ts:46–64). Recovery G4, c7f G, c8 and V6/V7 distinguish the snapshots and cross-bill reads. New V8/V9/c9/c10 reinforce the evaluation-prefix/association boundary without establishing external uniqueness. | Keep Slice 2's complete already-supplied selection/evaluation states, exact key plus nullable kind and ordinary refinement, with equal-state elision. Preserve canonical absence, duplicates, ordered evidence, provisional IDs and normal/tail paths. Compare public tuple plus selected/card identities after raw/codec replay; measure bytes/work. This per-decision replay repair does not make two live correction histories converge and cannot substitute for C12's C10a repair. No new capacity or refusal policy follows. | architect-recommendation |
| F1 | fix-now | The original P1 is the lineage/add-back obligation, now implemented by C1/C2 at the pinned source (SOURCE findings; displace.ts:63–77; combine.ts:290–327). No deployment fact excludes a supported lineage operation. | Preserve and prove C18-1a/1b and the ended-only gate control. Built source is not a reopened approval gate. | architect-recommendation |
| F2 | fix-now | The original P2 is still a required several-failure and determinism fold; current owner.ts:459–477 still chooses one fitting failure. No planned S6 supplier ordering can establish the correct relation. | C3/C5 own the root, with independently correct Ask/evidence-only outcomes before permutation equality. | architect-recommendation |
| F3 | fix-now | A live number-named payment must survive the unrelated withdrawn amount route. The current step order still exposes the reviewed case (owner.ts:423–441; V5 P06). Undo being an unbuilt higher-level writer does not narrow the owner's explicit F3 assignment. | C4 owns live/ended/withdrawn membership and original negative conditions; C7 owns resulting occurrence coverage. | architect-recommendation |
| F4 | fix-now | The original cross-cycle correction names plural payment identities on a singleton card anchor (SOURCE.md F4; historical owner.ts:679–687 and decide.ts:668–685). DD-23's question stamps and current accepted allocation/link inputs make the missing keys material. C7a/C7b address the complete producer footprint. Absence of act/S6 is an availability limit, not an already-enforced cheaper protection. | One required pure-engine repair with C7/C7a/C7b. Preserve actual placement-picker exclusions and independently specified candidate/option meanings. Record the later S6 bridge, association transport, secondary-key stamping and stale-action acceptance checks in context/CONTRACTS.md at close; do not claim them built from producer tests. | architect-recommendation |
| F5 | fix-now | The repeated-kind producer is now refused under C8; valid current inputs still expose separate C11 replay loss. Historical absence does not excuse either supported-producer obligation (V5 P10/P27; recovery G4; c8 G3/G4). | Preserve C8 and complete C11. Only historical malformed-context remediation keeps Triage 10's dated exclusion; do not broaden it to every old-looking or current replay defect. | architect-recommendation |
| F6 | fix-now | The shared-rule half is built by C2 (allocation.ts:14–60; combine.ts:298–325; relate.ts:100). The independent device-clock half remains the previously assigned S6 injection obligation, not a new reason to redesign engine clocks. | Preserve Slice 1's ranking proofs. Carry the strictly-later end-mark requirement and backward-clock/tie check to S6/CONTRACTS at close, as existing Triage 1/3 require; its unbuilt status remains visible. | architect-recommendation |
| C1-1 | fix-now | The raise identifies an unauthorized cross-event reordering, not a need for a new product policy. Current DESIGN C18-3m keeps event index ahead of dates across events, while equal-rank failed/returned within one event has its own order (DESIGN:284–296,496; V5 P23). | Preserve C3's numeric index-before-date comparator and reverse-date two-event control. This is the designer's existing technical repair under the mandate, not a fresh owner question. | architect-recommendation |
| C1-2 | fix-now | Reported failures have dates/claims and no attempt or host-payment identity to name. Inventing names would change the contract. Current C18-5a/5c/5e define observable relation, owner/anchor and actual attempt references (DESIGN:524–528; V5 P18). | C5 tests Ask versus kept evidence, real IDs only, full fitting dates and one attempt when the same failure also appears as a same-email report. Preserve no invented report ID or schema expansion. | architect-recommendation |
| C1-3 | fix-now | The displaced-payment picker has offered destinations distinct from the suspended source key (displace.ts:83–99). DD-23 uses the attempt revision for pickers; current C18-7e expressly preserves offered-key membership. The proposed global union must not erase this exception. | Preserve the actual picker exception and producer inventory, with S-62/C18-7e. C7a applies to non-picker questions; do not add the displaced source as an offered choice. | architect-recommendation |
| C1-4 | fix-now | R1 needs a discriminator that fails when the ended row is lost; a partial host entry can conceal that failure. C18-1b explicitly pins settled intent and the successor host-entry assumption, giving 6000 rather than the unfixed 0 (DESIGN C18-1b; SOURCE F1; original raise). | Preserve the independently worked money observation and its host-read fixture provenance. A move-count assertion alone does not prove the add-back/settle behavior. | architect-recommendation |
| C1-9 | fix-now | An older nothing_due closure can dominate a newer zero assertion, so D-014's owed result requires handling that closure too. Current C18-10g expressly covers the old-closure/two-arrival-orders case (DESIGN:585; combine.ts:140). | Keep with C10/Slice 4. Demonstrate clear_closure plus zero@newDate and the later returned payment's add-back; do not merely assert that a new balance record was written. | architect-recommendation |
| C1-12 | fix-now | This repeats C1-1's cross-event ordering exposure. Current C18-3m and V5 P23 address exactly the otherwise invisible change. No additional policy or independent scope expansion follows. | One obligation with C1-1/C3; preserve the explicit reverse-date event-index control, rather than add a second repair. | architect-recommendation |
| C2-1 | fix-now | D-013's same-figure idempotence governs the stored balance figure. It does not authorize dropping a statement's expected/minimum metadata. Current C18-9h separates those observations (DESIGN:573; SOURCE D-013; original C2.closer observation). | Keep the balance unchanged while writing independently qualified metadata. Include the minimum/card-result control and an idempotence case that would fail without C9(c). Do not manufacture provenance for a seeded cross-email equal-date fixture. | architect-recommendation |
| C3-1 | fix-now | A withdrawn attempt with live and suspended allocations distinguishes state rank; an accepted attempt or array permutations alone need not exercise last-held mapping. allocation.ts already ranks live over suspended, and combine.ts:306–310 uses the selector for withdrawn rows. | Preserve C18-2b with withdrawn lifecycle, both ID orders and the row on the live allocation's cycle; no new helper or financial rule is needed. | architect-recommendation |
| C4-1 | fix-now | The F3 root includes ended number matches and competing withdrawn/failed amount matches. Current C4/C5 membership contracts and C18-4e/4f cover those cases (DESIGN:705–742,522–523); leaving only live-number precedence would repeat the same shortcut. | Preserve exact-number tier before unrelated amount matches, the complete chosen group, existing date/conflict limits and its stated Ask relation. Cross-tier reported-failure priority remains T-X28. | architect-recommendation |
| C4-2 | fix-now | A scheduled receipt placement's two_cycles card offers current destination keys, while its ended source allocation can be on a closed key. It is an actual cycle picker, covered by DD-23 attempt revision, not an ordinary several-payment question (owner.ts:390–400; decide.ts:835–841; C18-7f). | Keep occurrences equal to offered option keys and exclude the old closed key in C18-7f. A correction with several possible payments is not thereby a cycle picker. | architect-recommendation |
| C5-1 | fix-now | The report-number route exists independently of amount/date; when both have matching numbers, the amount route is intentionally closed. Dropping it can turn a known returned transfer into a new payment (owner.ts:468–477; original reviewCycle7 references). Current C18-5f states the route and competing-attempt control. | Keep that route in C5's winning failure tier, with its failure-date relation and no invented report identity. Preserve existing cross-tier precedence and the C2-number negative. No new report-over-attempt policy is chosen. | architect-recommendation |
| C7-1 | fix-now | The external review establishes that alphabetic amount order made a wrong money fallback deterministic. Current credit and scheduled readers still admit anyAmount fallbacks (owner.ts:705; in/REPORT-e1-gA/B; V5 P24). This remains R2/R3, not a user-selected fallback menu. | C3 uses semantic financial operands and independent display provenance. Prove missing scheduled/credit meanings cannot create matching money/holds, while valid identifier-only behavior survives. A qualified extractor fallback must bring scheduled meaning/provenance; the actual producer remains FEAT-002/S6 work. | architect-recommendation |
| C7-2 | fix-now | Nested membership order still survives in canonical context and equal-parent ties (canonical.ts:74–106; e1 C; c7 A; V6 P30). The report grouped evidenceIds with membership, but evidence is an ordered recorded sequence, so that list cannot be sorted indiscriminately. | C3 normalizes every enumerated unordered nested list before parent ties and captures it consistently. Compare raw/codec context bytes as well as replay. Preserve evidence prefixes, append-once behavior, duplicates, absence and operation order. | architect-recommendation |
| X31-recovery | fix-now | The supplied recovery excerpt gives a valid generic-statement/receipt cache history whose candidate statementSeen differs from evaluation state; the qualifying-amount control removes the divergence. The source cache/context/replay branches support that distinction (decide.ts:184–192,550–588,962,1026–1063; replay.ts:46–64). Triage 10 already placed it in C11. | Keep one C11 obligation. Demonstrate the discriminating history and control after transport, including selected identity. The excerpt is source-derived; this consult ran no probe and does not relabel it executed. c7f G's separately reported executions retain their own provenance. | architect-recommendation |
| X32-recovery | fix-now | A payment-settled earlier cycle currently loses the zero cutoff because !isOpen skips it, even when correction matching succeeds. With host 15000 and payment 10000, fallback arithmetic and zero@T add-back are observably different (decide.ts:978; combine.ts:150–169; recovery G1; Triage 10). | C10b/Slice 4 retains qualified zero separately from closure permission. Prove 10000 remaining on the zero basis in both orders, including the Oct23 ordinary-watch control, host/email/paired forms and all new-path exclusions. | architect-recommendation |
| C9-1 | fix-now | The raise's unresolved-preservation premise is stale against the supplied current DESIGN: B7 now names the S-14 exception, C18-10t requires the August evidence-only write, and Slice 4 names the exact test/supplement (DESIGN:253,932,1138). The pinned S-14 inputs have a counted August payment and no August CycleState (decideStatements.test.ts:72–100); state.ts:33–46 can create one from the host. The metadata write serves the already-owed C10b cutoff without changing immediate spending/remaining or adding closure. | Preserve original scenario/input history and independently derive/review the named supplement before the narrow test amendment. Replace only August untouched/the exact three-change count; assert the exact four changes, zero target/date and applied results plus unchanged September/October outcomes. No invented age/existing-state gate, relaxed multiset or new retention policy. The raise's 2c14f48 test execution was not independently checked at this pinned source. | architect-recommendation |
| C10-1 | fix-now | New split coverage evidence in Triage 12 remains valid. This is not T-X23's picker amount or T-X22's scheduled visibility. Last-held returns one representative; correctionChanges reverses all unreversed allocations (historical allocation.ts:59–60; decide.ts:374–385; c9 G1/G2). New c9 G3 is supplied and reaches the source/consumer boundary rather than an implemented act handler. | Keep one obligation with C7a/F4. Prove complete non-picker coverage on the same prefix, including local refs, mixed marks and absent-host keys, while preserving attempt amount, anchor, financial writes and real options. The earlier missing c9 report is no longer a decisive gap; an unbuilt S6 consumer remains a separately owned obligation. | architect-recommendation |
| C12-1 | fix-now | The primary P1 is owed under spec 03:21, the owner's root-class fold and R2. RAISE-C12-1.md adjudicates the defect as design-wrong; C18-S4-INV-1.md and C18-S4-DISPOSITION-1.md report independent executions. Direct candidate-blob inspection confirms C10a's current-counted floor and its removal by a failure. With fixed payments A $100 Oct10/B $50 Nov1 on a $200 cycle, next due Nov15/statement Oct20, A return Nov2 then B return Nov3 leaves $200; reversing delivery leaves $100. These are supported decide/applyChanges histories, so DF-01 does not exclude them. | C10a/Slice 4 must preserve the already accepted primary single-return match while producing the same correct final financial result for both primary delivery orders: both payments ended, counted 0, remaining 20000. Re-ground the timeline dependency before selecting a mechanism. The review's as-of reconstruction is counsel, not a demonstrated complete algorithm; the supplied same-day, earlier-ending and future-floor controls must receive independently derived results. Prove host/email and existing paired representations, rival/identifier/finality controls, statement-order cases and codec replay. No arbitrary external-change promise or new correction-membership rule follows. | architect-recommendation |

### Decision records and strongest counterexamples

Keep C12-1 within C10a/Slice 4 and reopen its insufficient technical contract · spec 03:21 already makes effective money independent of delivery; the candidate follows DESIGN.md:767–802 and loses the Nov1 floor after B fails, so a literal implementation is not a defense of the owed outcome · reject treating the two engine-applied returns as arbitrary external host/schedule mutation, historical-only exposure, an S6-only concern, or satisfaction by returning to uniform rejection of the accepted S-77 match · decided-by: architect-recommendation · premises: [P29, P32, P33, S13-P1, S13-P2].

Keep C7b within C7/F4 producer coverage · existing explicit links, actual implicit pairing and payment-ID overlay projection reach host keys outside allocation placement, while the current card schema already carries the wider set · reject inventing host-ID uniqueness or adding every plausible equal-amount entry; reject treating a coverage key as an extra payment choice or money authority · decided-by: architect-recommendation · premises: [P09, P18, P19, P20, P32, P33, S13-P3].

Keep C11's two complete already-supplied states and exact unit reconstruction in its existing scope · cached selection and subsequent evaluation are observably distinct, and global input joins make bill-only deletion unsafe without unproved invariants · reject treating replay of each stored proposal as proof that two different live correction histories converge; reject a new capacity/refusal policy unsupported by a measured breach or authorization · decided-by: architect-recommendation · premises: [P29, P30, P31, S13-P2].

S13-P1 — **verified source and supported arithmetic; reported execution separately attributed.** At candidate 5dd6878, `correctionWatchEnd` iterates only current `combinedOf(K).countedPayments` (relate.ts:135–144). Failed host rows are excluded (combine.ts:108–134). The current-revision payment-dated failed/returned amount route calls that helper (owner.ts:640–675). For A mark Oct10, W=Oct24; provisional next opening is Oct25; counted B paid Nov1 raises it to Nov2, inside A's Nov14 cap. Removing B leaves Oct25. A's Nov2 return therefore changes eligibility with B's delivery. `RAISE-C12-1.md:1–24`, `C18-S4-INV-1.md:18–45` and `C18-S4-DISPOSITION-1.md:12–45` supply the independent execution/controls. This consult did not execute them.

S13-P2 — **verified authority; supported inference about the needed repair boundary.** Product 03:14–21 retains final failure/effective dates and forbids arrival order deciding money. The current design's R2 repeats that behavior (DESIGN.md:197–205); its C10a paragraph expressly labels the endpoint a technical proposal, not an owner-selected algorithm (DESIGN.md:799–802). SOURCE's standing mandate leaves ordinary design gaps to the designer. C12's fixed external inputs and engine-created correction prefix do not fit an exception for arbitrary external schedule/host mutation. Per-decision saved-input replay can faithfully preserve either wrong-history result; it does not remove the inter-history defect. The observed earlier/same-day contributor-ending and future-paid-floor controls mean simply retaining every paid mark, or consulting only known end dates at one evaluation, is **unverified** as a complete solution. This triage approves neither.

S13-P3 — **verified historical source; new research and gate independently corroborate it.** `pairOf` trusts an explicit link before any host presence/placement test (decide.ts:365–372); corrections emit its failed overlay (374–391); `cycleFacts` selects overlays by payment ID membership without a bill filter (combine.ts:333–343). Last-held/unreversed allocation sets therefore do not bound linked host effects. `IMPACT-c10-g1.md` M01–M03, `IMPACT-c10-g2.md` M04–M06, its follow-up, V9/P33 and `05_GATE.md` establish the current boundary. Their absent mapper/act and issued-population observations remain partial/excluded at those boundaries. They do not refute the engine producer obligation or establish deployed collisions.

The strongest contrary cases are preserved: exact identifiers already bypass C12's amount/date window; later/no next statement can keep the ordinary endpoint long enough; a return outside both endpoints must not be admitted just to force equality; actual cycle pickers exclude unoffered source keys; an explicit link absent from host adds no fabricated key and activates no implicit fallback; all-unplaceable membership keeps its current terminal contract; full replay capture has size/work costs to measure. These limits restrict the implementation and proof, not the already-owed primary financial result.

### Continuity and remaining authority

No decisive source or deployment fact is missing for these scope dispositions. The scope consult is complete, while C12's replacement mechanism and its proof remain open technical work. This report neither folds the external raise nor clears its design gate, closer, code review or build. The supplied C7b gate is fits-as-is, and c9 group 3 is now present; neither grants more resource budget or clears the later C12 defect.

The caller owns the existing artifacts: append this whole return as Triage 13 in `fix-C18/SCOPE.md`; keep C12-1 with its original P1 and design-wrong adjudication in the existing raise/register trail; identify C10a's exact changed contract/proof in DESIGN.md, CHANGE.md and APPROACH.md after an authorized resume, preserving C10b and its narrow S-14 supplement. Preserve the C7a/C7b producer/consumer separation and C11 capture/version obligations. At S3 close, `context/CONTRACTS.md` must distinguish what shipped from the separately owed S6 clock, identity, version-dispatch, host-key propagation, mapper, stamps and action proofs. No parallel product canon or new ticket is created here.

No new `settled` rows are returned. The coordinator still carries any earlier effective settled-without-owner decisions in the stop report, with their cited sources; this consult does not recast a resource stop or its own earlier recommendation as settled. The owner's budget decision is separate from all per-item fix-now recommendations. If no additional budget is granted, retain the withdrawn-freeze/NOT READY state and park at the saved stop; do not silently accept the known P1 or hand the superseded design to an implementer.

### Provenance

```yaml
status: complete
consult_mode: delegated
model: actual-runtime-identifier-not-exposed
requested_model: gpt-6.1-sol
requested_effort: xhigh
model_note: dispatch pin recorded; exact runtime model and independence cannot be authenticated from tool output
tree:
  - repository: /workspace/scratch/23f000ce3682/ep
    head: "6fe8505a44339f4cc0e367954c45eb6d6599fe7c"
    uncommitted_paths_read:
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c10-g2.md
        sha256: 59dedecd5853fd675d4dd92031ffec7236dfabe3dca8fb9b44d1bb5aaef3ca1c
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c1-gE.md
        sha256: 9bed76ffd72ca069fcfa9da34ede0053977973615928b5df5c32a081be46d16e
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/RAISE-C9-1.md
        sha256: b581ec2aafabc1909e8f048901395d74d734292f19ca7785a1dfd40bc8cdab96
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-p1f-g4.md
        sha256: 316d0aec7335978b309a45ed30e89d84a775a858e6d3816d7e9b66aed3cd2746
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c7-gG.md
        sha256: f672f225d8e2ee90ad9a0baf19800cf626aa06ae968aff65708fc137cc4d5b82
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/SOURCE.md
        sha256: 5eb304058a9596cd0028f98fd6ab608dfc6d129570cba7349520570ad3034b46
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-p2-g2.md
        sha256: 9b3192ffcf8d53ec4c80048cae88487c7b34dec4a1f2c2d0af034dcf17d313b9
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/C2.closer.md
        sha256: 41d0ccaa127ecf6d282b7a6e9d9d145803806cb90c05e1a4fe2b5d1ad30aa2dd
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c2-g2.md
        sha256: 48f24b3f43edd57ccf46574bb30268cf12dbb3681ca2bd4292defbca32cb8662
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/RAISE-C7-1.md
        sha256: 9bd2c66307a9b945e032b0b1af87e250cb80d20c35b1f9b5338d519c462b71f4
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c3-g4.md
        sha256: 21c02808515dc1da4898c9f9d3e352e6920479a2521af846fbd2f139ac7633ac
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-v1-g5.md
        sha256: 81b841724d690c9e76ec65248628a4ba1f688d2b8165718d36a822e922bd7cbe
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-p1-g1.md
        sha256: 519c70d1f28543995c6cdf1662748e0d52220608c58a7150353989d546c615f1
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/C18-S4-DISPOSITION-1.md
        sha256: c2fe0f9f416c4067ffb3fdbebad9ce98baee873911ab3fefaa4e359da1c678b7
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/TRIAGE.md
        sha256: ebec4a174154fd757617a22822f886f6b3fbccf258a8bde275b566b0b07171c1
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-p1f-g3.md
        sha256: 590aa6d706140938c662112e1bf07fe90ee56eb3f3cb12d77f4c2dee94ba7fce
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c4-g3.md
        sha256: 05bfef40bee758960d5a717122e8b138bedde2e0afb4db31707d3b08a334552f
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c1f-gC.md
        sha256: eed0f5cdc7cd30fb55fa5350b979384ef245f0844f43c051c6919e47f7977b3d
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c1f-gB.md
        sha256: 128bbdceb709fd1f672391815f5151b3d0107596a306a774aa98e24d2c782e29
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-source-change-1-g1.md
        sha256: 25365b6f3b58ed0df52c249cdd7382c3aa425b8a5019f7b3744a57cd47213a11
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c5-g1.md
        sha256: 120eaf2591dd2078d127c44e579239b753c01593d430afce9c2f768605f39bcf
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/C18-S4-INV-1.md
        sha256: 09ebb10be45b7b8d52aa922ea936b79c58627fe31d365a066128059424d43485
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/VERIFICATION-9.md
        sha256: 5f0ed3038065f7b3f59afeeab8115ac417bbbf15a189f3cb6866d15cb4a7979c
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/RAISE-C4-2.md
        sha256: ac97a790153fecb83f64e5415ffd29e3a89669d1004c4e0b2a65334fcbc58bbd
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c4-g5.md
        sha256: 62916da105738e2879b28bcb3690ad5e3b2af345c6536af3b3ec03eb194d7d87
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c7f-gA.md
        sha256: ef281bc5739549a93bed3b304da7e619391090c659cf2217dc2865bd9756b39d
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/RAISE-C3-1.md
        sha256: 15ab563694a9b34a06087ff2340b09157defde385b062d2badd007e3272830cb
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-e1-gC.md
        sha256: 9fdcd923b309241de443a209a81fe4a5db22619d4a683b8895b389ef0b79e191
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c5-g3.md
        sha256: 77ab98d500fb79a2879e2514f07d721e427f1cb64dde64730ddc13abe276bb74
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c7-gB.md
        sha256: f6acc798f3ab5ccdf64b4e4bac50d1a6faced416aa22e1fc1cb0f611c8bb5659
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/05_GATE-3.md
        sha256: 3668062f489f1628b62a81b2811df8a34e63df8bce33be0939c702803591aa57
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-e1-gB.md
        sha256: a2249d3bb26685a2f22fff2de8650888b7f433aae59aa2190288b088cb64aa08
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-p2-g4.md
        sha256: cfc8f8fe5da2c7a3568fd27da1bf26d0295cd938183c322c0e1f2cb8841aed28
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c10f-g2.md
        sha256: 9ea33caaef17972d0826ef94f8e595b593a69f2502f5831831f2b6b4a2b0c76a
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/RAISE-C1-9.md
        sha256: c97d09af52822c24316a439d6c02fd4354cbcee5b55cde859b5bdbf42fb1c551
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c1f-gD.md
        sha256: c682e2cd7131048b8a08c228b1f022a3fdbadf3bea1711d5758706be57ad87a1
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c1f-gE.md
        sha256: 4ba9185476520ac2c54c2aae3b7596a62b14ab5f59d8b04eb8f985e6388d9c77
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c8-g1.md
        sha256: 8c96ded20feb288bfa69075334010acd4297e851fc079c73b21e828c80eb4b18
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c4-g2.md
        sha256: bfb2d9afd98a9eaafbc0bd0a483496ac51ada99862ea5f5d3a540c11d87dabfd
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/RAISE-C4-1.md
        sha256: 30d555534677be8a6408a32a9138fb5a327ecaaeb8a3a17e777deef389830462
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c5-g2.md
        sha256: 38bedfad915d3d84b57ce7006d26ec02f05c335f3221011c82296119356f711c
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c5-g4.md
        sha256: ee34c23d2324940a76e0e4d8f1073fd181299d99a8b1b2c9ab330375895873c6
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c8-g4.md
        sha256: f7fe166a9de00c4f85e043bcaad9a01bce1d82f071fba8958c19a3a06213aea2
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-e1-gA.md
        sha256: baf69d0afb25508040af4db151e13608f0e6bb20c5c8851f51e1ccdb0026d432
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c9f-g2.md
        sha256: c19991093aeaebf6adeca0ab280c033cc4b113d9fa54c2a4c158940e82b8cfb2
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c5-g5.md
        sha256: 530d80cb2c51d4f8b4f75069029d1fde3c5027fffa7730aba0798d9695764840
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c1-gB.md
        sha256: b2062995f87e099269e453bae75ab9bedac8cb41f3339797c851eec71ecf6db7
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-p1f-g5.md
        sha256: e7578c402a7209ab570d50df7f5110835dfacba5b316ea57c8e31b3fa995e998
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/RAISE-C7-2.md
        sha256: 7d2673d1e70a681a8940d0d6c068304743d18e2b64ab13a32de840c5ba59d6b2
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c1-gC.md
        sha256: e415cd2af09d59cd149b12881c707eec0660c03b46b5573d35a1162431d3963b
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/SCOPE.md
        sha256: f4cb3946d51505c961b0effdb68ff308e5976f282ed95b3fb1aa70a878754b2c
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c4-g1.md
        sha256: 705d16da799fe8f2f30588d7a4fee5f0d81bb3e84a670e6110747fa380f2acb7
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c8-g2.md
        sha256: 0fd082c14fc2fac186ae9514cb19922e097ef3256f7043c2ced620ab12fad91b
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/CHANGE.md
        sha256: 99bfce5b8b2daa60e2ce9877cc5668b7b4492070d5c6a4b200cbe3b332325da1
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/RAISE-C1-1.md
        sha256: d9220825e88a7e5b7f9cc1303bad73d316673858245f4a60c1afdf98a655d096
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-p1-g2.md
        sha256: 5f81c78dfdcf8fb8b4177bf93685ba1b3936f05ff204af3526d00d1a065bed7d
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-p1f-g6.md
        sha256: 6e2da73ae39292a87b541acf52c911e1ea1aa90f55ac05665b464491ead19390
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/RAISE-C1-4.md
        sha256: 64756b1b2d7d7306016bb5f811dae3e1093659771436ba42490987049b1d44fc
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/VERIFICATION-3.md
        sha256: 4a0e53cccc0f67fc09be925066ba91954fecae485de65edc1f635988609d6d88
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c3-g6.md
        sha256: b9a077c05c704cbb9009599d255e784e517e4f9993e60e2430e5f38a607c7cbc
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c9-g3.md
        sha256: 9ef382ef7ee9312a6bab5f89f1cb3226e0cf99c34f2db030d1b5eed6e7504536
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/VERIFICATION-1.md
        sha256: ca9a58d3cc8d8382357d14e3ff98ad444145057a89957592842233de6f32a656
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c3-g1.md
        sha256: 696e32807c294e110c782b196da1139e73542aea58a7b2597a5cbdbaaf1ace8f
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/VERIFICATION-7.md
        sha256: 2ab9c71e6b87bcfc798699d2fb76bb81d26191d788657daa5bee0362bc45c1da
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c7-gA.md
        sha256: 26163d9196b6555df001320933d7749a35995514d2da2f8c81f6c24f9369a652
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c1f-gG.md
        sha256: 164607a9ccb96bb358b1b65df1b2a28aef54f5e9556287f1a1405281e0669b44
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c10-g1.md
        sha256: 0b409055417d17481a501d3c96d0b877a35680d93e619b0cda0d7c7f9ce6185a
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c1-gG.md
        sha256: d8a501c943b7a4661611844a4a955fca79502a34d1bbdee3bcab6c95f891941d
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/05_GATE.md
        sha256: 007e848eef030866ddf31be72bb5b51c3d68b10dd77f2935735f5fe02c6ee14a
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c9-g1.md
        sha256: 4682369a5d30c4339b8beb31bef32afb669cb1b4e3ceac36bd1602896a068444
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/APPROACH.md
        sha256: 6c2935105506946c7f533323d29dd3f5f57c3e7509196749aef2567918467c8c
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c1-gF.md
        sha256: e633f92a8493b2ba9d92c0be6db5d156b53316a0c16570a4feee8ab9b335b01e
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-p1-g6.md
        sha256: 6b568c52c2d8a06d6ef9f27f1c1c7dea926bf63b9971a938c9cd15323a278ebe
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c2-g3.md
        sha256: 15f603922f221679cde02f9d6dd574954a79a71ffc7deb0634324eed2de9a44c
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/VERIFICATION-5.md
        sha256: b2a2d942d3addadbfbfec5662844ffa8e26cb2a1ec4bac33ad79341a75be085a
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c3-g3.md
        sha256: 172b716c3e0af53e8e3ae7967a3538ad57096db82602bc123b769672082ef0d4
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/RAISE-X31-recovery.md
        sha256: 55209a39fd9d667f22fbe34f6d60653068d65c5e6e71d4bfeb131e50e06e3e05
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-recovery-r1-g4.md
        sha256: 77c710f0dbf50fd12a2229c95317b0c3da3400fc1f91f8eb8562f7cdb1fee321
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-recovery-r1-g3.md
        sha256: 2710d3cf1f4c4fdc409b11ef760b27650319137b5a19657e5536e3d6639024f4
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c4-g4.md
        sha256: a3793d36444a6a3a2406cca23356bfe1a84e1eabf2bc5503ecc0b2a1d3f48564
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/VERIFICATION-6.md
        sha256: e3a2c81bddafa279c96eb11e449633bb11ee5e1a0c6abbfec9da8948b3b80cbb
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-p1f-g1.md
        sha256: 61761da78c19026d442ad0d58927afaa40e53670b89f8102f1411f72939d700c
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/C18-S4-REVIEW-1.md
        sha256: 6e5990807d03394012ffcb576e1c69e7a218efaa53a0c32068bd1fe6d4d149d8
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-v1-g2.md
        sha256: b525c7766cc4ccfadf79a41cf1fd3cc8f8a6ebcd395b367d4084a62ecdab62d5
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/VERIFICATION-8.md
        sha256: 0a1c08062e7f360fd2024b5af7c774be693ac974284543b9b4e38a09aa71b7e4
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/RAISE-C12-1.md
        sha256: e5d98335aee3517c34a3861fb7aa5a8468278541fd43ee7c4c6c2612b0529048
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/RAISE-C1-2.md
        sha256: 8627a4888a8aa579da49087af7036fb9c0f4f34e4a354f4a325d6156c252c7a4
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c7f-gG.md
        sha256: a6ec9ba70cba9b5db514b4895510c4cfd15447976ca847ad39ccafbc25682e09
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/C18-return-order.cjs
        sha256: 4d36ddfbc8ea5d3bad3ca7854509f8553cb85fccb8939ab95c7129aa74d8e8d3
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c5-g7.md
        sha256: fbad33c880e016b37421970e4c55cf0a9f33f3849e9da3bf2b3ac7ea5e45352f
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-p2-g1.md
        sha256: 90f6e8f32d9034a7d4eee96d85c353e22e52f9e7b2026868be9d47c44b0fbead
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-source-change-1-g3.md
        sha256: 0c8cb453cce3a7068478bf0a5517a333abc777926cb88e2692102a7651f2e384
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-source-change-1-g2.md
        sha256: 1b977115c74dbbffeb52ec536bc1db7d3648d80aca427f9044d2ef959352d83c
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-recovery-r1-g1.md
        sha256: 61566e92ae486c8b3f2c8c99e2dd7a722d397db8ae112ce382e736f5836edea2
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c8-g3.md
        sha256: 28f3e9856c602e2e341cd469e4006f22634646803806a1262e50c27c7c9bc6e9
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c9-g2.md
        sha256: cf0c33ac9208c95be8a9cf2b55ea65a2e7427f3f5d537b258060caa7d9cc4f78
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/RAISE-C10-1.md
        sha256: f994844eb926bf17eef196226869c91f35a20820a859254fede8dbdeedb9c598
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-v1-g6.md
        sha256: 77eda5afc3b63cac95ca4c7aaa0c7cbbd453bf76d96d0aae64e2358abc0cdf3f
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-source-change-1f-g3.md
        sha256: 4a129c591e41d5ae79edd53d33f4d696a0f15cd6177e688b3a3d0fdc54f627b9
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c7-gC.md
        sha256: 2804a9fd24ba1a2f31cf72edb76a8cbd6d0f3ef0d1d412320e0b70959d827f36
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c7-gD.md
        sha256: 8f77035fd7936ebeab4929c41e30ed1152926f234e3702dfc439f834e80833f7
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c2-g1.md
        sha256: d5288d0b624ef59025a005e4a0fa52646a3c617ae31aade993f5ffa264726897
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c1-gD.md
        sha256: eabac61f9c4f67fc01e14516cf06a47805a1efe2c5b5ea0e5d31bf7b6a01cf92
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/VERIFICATION-4.md
        sha256: 3513647c5270a4f1068ea390d2cbc7b68f68326a85549825521d3e9d50a6190e
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c2-g4.md
        sha256: 00447580df05d5a70c80115a1f068e704df8d501880eda7ab8ba2aebd74779f7
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/RAISE-X32-recovery.md
        sha256: 93b71ce377648c63fbd37043351c87aba94a91f49b041d6f27532066bc410ae2
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/VERIFICATION-2.md
        sha256: 3695b17681a09124cdeb336c7ae08376365d32dbb0a7ecdc7cf12dc77fdb3af6
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/DESIGN.md
        sha256: d658235f7cdb4001717cffe3093d19e4938798be1926fac9ddc817267becb0e4
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c3-g5.md
        sha256: 0abaceb1b0eb7e168872ff59b87f460214e0f02a240c9c6ebc62134daf93d41b
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-recovery-r1-g2.md
        sha256: 76790a9eddcc275e3066e6491b48ad1ac5ab1e7e40e0c5b8967078496e480a6a
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-p2-g3.md
        sha256: bcc1beeed13feaab6dbc0f35664a1b4bbc24a3858eadd59fff9a840565d99380
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-v1-g4.md
        sha256: d4c1aa695ec1c56d69fbd1ec658c77df2b1cdec369603770b9588364fe3f6d8c
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-p2-g5.md
        sha256: aa3446cf9b28aa3b2c6fb8054be432edb2d9e6e0c4ac03467c3a4e1df3a801bb
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c3-g2.md
        sha256: e143579056906b69a26d38d12a849c1bfdbcdabb4d8ffa82503950f624dab714
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c1-gA.md
        sha256: 148f6f63c3fca8668567d2be21e11d9598f91d076af8c2ebc67cd10b6bee727d
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c5-g6.md
        sha256: 22b71c6c363727d6c5543ba9a6f9064f667a95e7fd9310caa61e0926527d82b3
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/RAISE-C5-1.md
        sha256: 04332ddae09ae05fd6984d75597805909979f2aeda2d89909628620f63a90260
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c1f-gA.md
        sha256: 554a9c5c294a8a0fbcf4ba882478d575113d17a0540f1a73375efc960d61f844
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-v1-g1.md
        sha256: 56321da1637696fa0cb0cdbe2b8aabe3298562da7c7c56b1626d2086a006bd9b
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-v1-g3.md
        sha256: a8bb4e60bc220c7ae31d3fe68d86d7fd495f4b0aca7af8a0531b7baa8b79cac9
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/RAISE-C1-3.md
        sha256: f74c38ca837a8aa0e5552b0f5be27a0d7b53196dc314dc4bcd56f1719cdc4885
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-p1-g3.md
        sha256: 19d226dcce0d043ea444f96114bc62ca8a8a609c56e1d25305c545b6c5702d07
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-p1-g4.md
        sha256: d0aba617a8694cafd9f0dd0cb5726e3b1522e45cd6ad10c251a3aba59b8381a1
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c7f-gC.md
        sha256: c347aa62985f8df4447805f51d7350cd94cf6aaa9c9b339dcb13ee8d8c90a234
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/RAISE-C1-12.md
        sha256: 7206e9ee64a3b2c53749d0850fdc2e9a7655839b374833e584d9d88766e8caf6
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c7f-gB.md
        sha256: f4c24f2aae1b913df81179bd74021fde60126607609bffb732b177d625bc036d
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c7-gF.md
        sha256: 46fd884e0e13cc6ca3847a1aa024a1c762d784a90e82c18f1a58cbd5573cfe62
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/CONTEXT.md
        sha256: cbbf5290630906a6df6327dad930c42a81199ed945f12c2625c48189f2ffbce1
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-v1-g7.md
        sha256: ea93f514e6de8ce650a0a336cc3e0429ea0e983aa88eab04a8fcbcd3f07bde80
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-p1f-g2.md
        sha256: 8ffac1d38ea68aa4e9724971bf10deab4a78f9840e272778c64e4af4a468f711
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-p1-g5.md
        sha256: afb853cc1a6ce61d38416d88d75fe51f95184426d815d9d447b996703beaaa68
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c7-gE.md
        sha256: fa8522248cb6e9370f1cf2753b5fda87e2b15c89c7b296f26c002348b903c522
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/project/STANDING.md
        sha256: e334f2273b1bb03837ebdbbfba1110656c33c106fb992e683ed2848f245bb105
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/project/AUTHORITY.md
        sha256: 66d0d8b1b0d0bfd41607fabf846e78c21e2bff019a574147aff3791de9688d57
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/project/WORKSPACE.yaml
        sha256: af0c21912f78492fa52b2efc5d73df5f1444f35beb0a2d3130675cfa7ed96599
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/project/decisions/DECISIONS.md
        sha256: 5b076c50eeda1e7bef82dd16151eaba4bb03a5075031a2ad94b42d320fac3f49
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/project/roles/chatgpt.yaml
        sha256: e118ddc6302f857b37f3feb05b31077dd483e4288218f4069fd64e5dcca16bb6
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/project/context/MODULE.md
        sha256: 66767d7fdda07f25d6a0beeda973906b072aea03f8d5f80065df16700da7d73d
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/project/context/SCOPE.md
        sha256: 28526ec250f47cf18f744a3c366905828581a7d0ae6eb6308c676ced05d996f2
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/project/context/HOST-REFERENCE.md
        sha256: afb84db29c046ea7f1a1f10f3cd47bcb70319876e51bafed731f3a36b9801830
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/project/context/CONTRACTS.md
        sha256: d01ca7c5d6b46c0e5625c34ab08c7126fd587b804184bc4f86b67d0c29dec01d
  - repository: /workspace/scratch/628c0886f810/emailpayments-resume-src
    head: "7fede5571de0c24d696acc5c96f7fd839d2dc526"
    uncommitted_paths_read: []
candidate_blob_evidence:
  repository: /workspace/scratch/23f000ce3682/ep
  revision: "5dd687807ab76071fce23888c1a244bf75f80a22"
  access: immutable git-show blobs, never the later working tree
digest_manifest: EVIDENCE.json
```

The fixed historical design exports are not a separate checked-out application repository; their registered source revision and byte digests are retained in EVIDENCE.json. This report makes no claim about their directory having a Git HEAD. All initially hashed packet/source/fixed-reference/method files and both repository HEADs are rechecked before return. See the manifest’s final stability result; only this dispatch’s out/ files are written.

Final stability check: both HEADs unchanged; all 172 captured file digests and 6 immutable candidate-blob digests unchanged. Historical source evidence is clean (`uncommitted_paths_read: []`); this does not assert that the whole working workspace is clean.

Reproduction reach: `in/C18-return-order.cjs` preserves the host input, applies each proposal before the next observation, assigns distinct synthetic saved overlay IDs, and asserts per-decision replay equality. Its successful exit intentionally does not assert delivery-order independence. The reported financial defect and controls are observations to adjudicate, not a passing independence test. This consult read the script and did not run it.

## Triage 14

## Direction

**Smallest coherent repair.** Keep C10c inside C10a and Slice 4 as the answer to C12-1, for the three reads that turn a paid mark into an end date: the earlier sender's filter, the amount route's end date, and the cycle that end date is computed for. Leave X33 out. Nothing else in the four slices moves.

**The rule at its scope.** How far a correction reaches back to a payment is fixed by what was paid, never by which other payments have ended since. That is one rule for every reach `resolveCorrection` computes, for both senders and both end-date functions. Run at `baa5d7c` in this consult, the same two returns leave $200 or $100 owed on C10a's route by delivery order, and the same order dependence shows on the two routes C10a left alone (an earlier sender, and a return dated only by when it was sent). So C10c is as wide as the defect. Its fourth read, the inferred pairs, is not part of that width (see its row).

**One misreading behind X33.** That the engine accepts a state does not mean anything produces it. One payment held on two cycles at once is allowed by the types and by 03:16's wording, and no built or designed operation creates it. The correction path and the combined view assume a payment sits on one cycle at a time (the one-row rule of A29 (3) and A30 (3); un-closing only the correction's own cycle). Making them right for two cycles needs a new product rule: which outcome when one cycle stays covered and the other does not, and add-back by allocation. That is not a fold of F1 to F6, D-011 to D-014 or C12-1. C7a and C10-1 stay as recorded and built: completing a projection this repair wrote does not promise correct money for a shape nothing produces.

**Beyond the two ids.**
- C10c makes reach independent of endings, not of which payments are known yet. A return read before the receipt or entry that would have lengthened the watch still ties to nothing, raises an alert and leaves no record (REPORT-v12-g3 M11.2 to M11.5). State that limit and its expected result in the design. Do not widen C10c for it.
- Triage 13 left "retaining every paid mark" unverified, and C10c is that approach. What supports it: when the other payment's failure took effect before this return's date, reading the window as of that date would not tie, but the engine may decide this return before it learns of that failure and cannot undo it afterwards (failed is final). Only a reading that ignores endings comes out the same both ways, and it errs toward reopening a cycle, never toward a false "paid" (supported-inference; the designer still owes the worked results for those controls).
- The credit watch (`owner.ts:717, 733`) and the same-email receipt watch (`owner.ts:329-332`) keep reading the current state. They decide whether a question is asked, not what is owed. One line in the design saying C10c leaves them on purpose saves a closer from raising them as a miss.
- C10c is a proposed reading of "paid mark", which NOTES:266-269 defines as the latest counted payment. List it with B2 for the owner at S3's close, beside C10a.
- C10c adds a reader to two obligations already recorded: B3's strictly later instants (the "latest `reversedAt`" it restores has to be the end's own), and X17's version rule (a stored version-2 decision replays differently after C10c, as after C10a; REPORT-v12-g2 M10). Neither is a new item.

| Item | Disposition | Reason and evidence | Follow-up | decided-by |
|---|---|---|---|---|
| C10c | `fix-now` | **C12-1 is owed and nothing cheaper holds it.** It is a P1 under 03:21 and R2 (Triage 13). A return that ties to no payment on an open cycle is an alert with no card and no record, and an applied decision is never decided again (REPORT-v12-g3 M11.2 to M11.5; REPORT-v12-g2 M09), so the tie itself has to come out the same in both orders. **Run here at `baa5d7c`** (S-77 fixtures `floor-open` and `floor-pair`): returns of $100 effective Nov 2 and $50 effective Nov 3 leave the cycle owing 20000 delivered in that order and 10000 in the other, with the $100 payment still counted. The end date is read from payments still counted (`relate.ts:88-93, 140-143`), and a failure removes one (`combine.ts:125-134`). **The same defect on the routes C10a did not touch**, also run here with payments of $100 (Oct 10) and $50 (Nov 1) on a cycle whose whole amount is $100: an earlier sender's two returns leave it owing 10000, or settled with the returned $100 still counted (`R6.no_owner`; `owner.ts:626-628`); a current sender's returns dated only by when they were sent do the same through `watchEndsFor` (`owner.ts:642-645`). REPORT-v12-g2 M06 runs B, D and E show it independently with three payments. Reads 1 to 3 are therefore one defect at its real width, which the owner's instruction asks for ("re-ground a recurring defect class rather than re-patch it"). Reach only widens, inside the unchanged 35-day cap, and the amounts, dates and marks C10c relies on are kept after an end (REPORT-v12-g2 M08). **Read 4 is the counter-case.** I found no pair of deliveries, on an unchanged host read, whose money turns on it: a correction that ends a paired payment stores the link (`decide.ts:391-396`), the current state already excludes stored links (`owner.ts:665`), and what is left to pair after an end is the same in both states (supported-inference; not run, because no C10c build exists). Its effect shows only when the host read changes after a payment ended, and there it changes which payment a later notice reaches. | Stays in C10a and Slice 4 and takes impact research as a changed entry. This row clears no gate. **Reads 1 to 3:** the design owns them. Proof that would detect failure, each figure worked from the rule and not read from the code: C12-1's two orders in host, email and paired form (both payments ended, 20000 owed); the earlier-sender and sent-dated pairs above; REPORT-v12-g2's runs B, D and E in all six delivery orders and all six index orders within one email (200 and 180). Controls that must not change: a return past the as-paid end still ties to nothing; the 35-day cap; two fitting payments still Reconcile; identifiers; a repeated notice is still `R6.already_ended`; every single-return endpoint in S-77. **Read 4:** yours to decide. My counsel is to leave the pair exclusion on the current state unless a case on an unchanged host read fails without it. If you keep it, the owner's instruction on extending a rule applies, so carry its negative cases and say what each does and why. Two I derived and did not run: an entry the host read shows only after the email payment ended (today a later notice asks or ties to it; with read 4 it would be out of reach); and an entry that failed first, beside an accepted email payment within five days of it (today Reconcile; with read 4 the as-paid pairing would hide the entry and end the email payment, and failed is final). Whether built operations can produce the second is not checked. | architect-recommendation |
| X33 | `unreachable` | **The behavior is real on a supplied state.** Run here at `baa5d7c` on S-78 fixtures, with K the earlier cycle and L the later: a $100 payment held $50 on K and $50 on L, K closed `nothing_due` as of Oct 9, the payment returned effective Oct 11. K stays closed and settled at 0 whichever allocation holds the payment (`R6.open.alert` when the correction's cycle is L, `R6.failed.correct` when it is K), where D-014's rule, read per cycle, would have it owe 5000, and the unsplit control reopens and owes the full amount. With the other $50 payment's return dated on or before the statement, K ends at 5000 or 0 by delivery order; dated after it, K ends at 10000 or 5000 by allocation id. Closures are lifted only on the correction's own cycle (`decide.ts:1119`), a closed cycle owes nothing (`combine.ts:141-146`), and an ended payment is one row on one cycle (`combine.ts:299-300, 325`). **Nothing produces the state.** It needs one payment with two unreversed allocations. Every `allocate` in the engine writes one allocation for the whole amount, to a new payment (`decide.ts:877, 985`) or to one whose allocations are all reversed (`decide.ts:854` under `owner.ts:396`; `decide.ts:966-973`), and `displace` re-keys or suspends what exists (`displace.ts:76, 90`). No built operation raises a payment's unreversed allocations above one (enumerated over `src/engine` at `baa5d7c`; IMPACT-c1f-gG, IMPACT-c1-gA and IMPACT-c9-g1 enumerate the same at earlier revisions; four two-receipt emails run here each left one). No handler for a card answer, a user entry, Undo or a merge exists (REPORT-v12-g2 M07), and the handoff, decisions, notes and specs name no operation that places one payment on two cycles at once (keyword search; the handoff not read in full). **Nobody holds it.** No application layer exists, and no decision, the only carrier of an allocation (03:227), was saved outside tests (DF-01). Left out, nothing stays wrong for anyone. This does not narrow D-014 or R1: both are met for every payment that can exist. Repairing it here would add a product rule and change the combined view's arithmetic, which this design leaves alone. | Non-goals, closed as excluded, with this evidence. `exposure: none held (DF-01, 2026-12-07)`. Severity the concern would have: **P1**, a false "paid" (a cycle closed and settled while a payment returned after its statement is owed; F1's class). It becomes a bug item when a supported operation can leave one payment with two unreversed allocations, or when DF-01 no longer covers it. So that the first of those is seen, add one line to T-X11, beside X23's split picker, and to the obligations for `context/CONTRACTS.md` at S3's close: nothing may place one payment on two cycles at once until a correction of it un-closes, adds back and decides coverage per cycle. | architect-recommendation |

No row is `owner` or `settled`, so there is no decision card and nothing new to list for the owner beyond C10c's place in B2.

### Decision records

**C10c.** Keep C10c in C10a and Slice 4 as the repair of C12-1, for the earlier sender's filter, the amount route's end date and the cycle it is computed for; the inferred-pair read is the designer's to keep or drop on evidence. Rule and scope: a correction's reach to a payment is fixed by what was paid, not by which other payments have ended; it covers every reach `resolveCorrection` computes (`owner.ts:627, 643-645, 653, 670`) · rationale: the owed order result fails at `baa5d7c` on C10a's route and on the two ordinary-watch routes, no later layer recovers an untied return, and the spec's "paid mark" (03:140, 03:155) admits the reading while 03:21 requires one that does not depend on order · alternatives rejected: narrowing to C10a's endpoint alone (leaves the same order dependence for an earlier sender and for sent-dated returns and cancellations); relying on a later layer to decide an untied return again (not built, and applied decisions are never decided again); an owner card for the as-paid reading (a technical completion under the standing mandate, listed at S3's close); absorbing the order of a return against a not-yet-known payment · decided-by: architect-recommendation · premises: [S13-P1, S13-P2, S14-P1, S14-P2, S14-P3].

**X33.** Exclude X33 from this repair as unreachable, with its limit recorded for any future operation that splits a payment · rationale: no population (DF-01, 2026-12-07, and no application layer in the source) and no supported producer (enumerated `allocate`, `reallocate` and `suspend_allocation` sites); the repair would be a new multi-cycle correction rule and a change to the combined view · alternatives rejected: `fix-now` (absorbs a new product rule for a state nothing produces); `ticket` alone (says the defect is real today, which it is not; the limit is still recorded with T-X11 and `CONTRACTS.md`); `owner` (nothing is narrowed for anyone who exists, and no policy is being asked for); a guard in `applyChanges` refusing a second unreversed allocation (a new refusal the assignment does not authorize, against 03:16's wording and C7a's built cases) · decided-by: architect-recommendation · premises: [S12-P1, S14-P4, S14-P5, S14-P6].

**S14-P1: verified (observed, run).** At `baa5d7c`, `twoHost('floor-open')` and `twoHost('floor-pair')` in the S-77 block: host entries of $100 (Oct 10) and $50 (Nov 1) on a $200 cycle, the next cycle's statement dated Oct 20. Returns [$100 effective Nov 2, then $50 effective Nov 3]: both entries failed, remaining 20000. Returns [$50 effective Nov 3, then $100 effective Nov 2]: only the $50 entry failed, remaining 10000, the second return `R6.open.alert` with no change. Same figures in the paired form.

**S14-P2: verified (observed, run); independently reported.** At `baa5d7c`, email payments of $100 (Oct 10) and $50 (Nov 1) on a cycle with a $100 whole-bill amount, no statement on the next cycle. Earlier sender (binding revision 0): [$100 effective Nov 2, $50 effective Nov 3] ends both, remaining 10000; the other order ends only the $50 (`R6.failed.correct`), then `R6.no_owner`, and the cycle is settled with the $100 counted. Current sender with `dateMeaning: 'sent'`: the same two end states, the second return `R6.open.alert` with no change. REPORT-v12-g2 M06 runs B, D and E report the same class with three payments (200 against 150; 180 against 130), which this consult did not rerun.

**S14-P3: supported-inference.** `correctionChanges` stores `linkedPaymentId` and writes the entry's failed overlay whenever a pair is inferred at the correction's cycle (`decide.ts:391-405`). `resolveCorrection` already excludes stored links from the current state (`owner.ts:665`). After such an end, the entries and email payments left to pair are the same in the current and the as-paid state, so the inferred-pair read changes no result on an unchanged host read. The two cases in the C10c row are derived from `combine.ts:189-234` and `owner.ts:664-674`, not run, and the second may need a state no built operation produces. One fixed-host-read pair of histories whose money differs without read 4 would reverse the counsel.

**S14-P4: verified (observed, run; producers enumerated).** At `baa5d7c`, S-78 fixtures (K due Oct 7, L due Nov 7): attempt a1 $100 paid Sep 30 with $50 on K and $50 on L; attempt a2 $50 paid Sep 30 on K; K `nothing_due` as of Oct 9. Return of a1 effective Oct 11: changes are `set_attempt_status` and two `reverse_allocation`, with no `clear_closure`; K remains closed, 0 remaining, in both allocation-id assignments. Unsplit control: `R6.failed.reopen`, `clear_closure`, a $0.00 assertion as of Oct 9, 10000 remaining. Second return of a2 effective Oct 12: K ends 10000 in both orders when L's allocation has the lesser id, 5000 in both when K's has. Second return effective Oct 8: 5000 or 0 by delivery order when L's allocation has the lesser id, 0 in both otherwise. Producers: `decide.ts:854, 877, 973, 985`; `owner.ts:396`; `decide.ts:966-968`; `displace.ts:76, 90`; `state.ts:124-129` appends without a check. Four emails carrying two receipts for one unplaced scheduled payment (two events; a statement beside either receipt) each left one unreversed allocation.

**S14-P5: supported-inference.** DF-01 (2026-12-07) is worded for payment-decision records. Allocations commit only with a decision (03:227), and the source has no application layer that could save either (REPORT-v12-g1, REPORT-v12-g3: nothing outside `src/engine` imports the engine). So the fact is read as covering allocations. It does not cover the earlier BillTap implementation, which this module neither reads nor migrates (D-003; `SOURCE.md`, "Deployment facts"). If allocations were ever saved by another route, X33 is a P1 bug item.

**S14-P6: excluded by search, not enumerated.** Searches of `08_HANDOFF.md`, `04_DECISIONS.md`, `S3-DESIGN-NOTES.md` and the eight spec files for `split`, `allocat`, `portion`, `never exceed` and `live allocations` found the data-model wording that admits several live allocations (03:16; 04:125; 05:89) and no operation that creates two for one payment. The displaced-payment picker re-allocates one payment to one chosen cycle (`08_HANDOFF.md:472-475`). The handoff was read in part.

### Evidence, reach and limits

- **What ran.** A disposable copy at `/tmp/t14probe`, made with `git archive` from `/home/claude/ep-src`, `npm ci --ignore-scripts`, then `npx jest` on `src/engine/__tests__/reviewCycle18.test.ts` (probe cases added to the copy only) and one probe file. They reproduce existing behavior. The probe source and raw output are in `out/evidence/probes.ts.txt` and `out/evidence/probe-output.txt`. No candidate for C10c was built or run. `/home/claude/ep-src` was not written: its HEAD and clean status were rechecked before this return.
- **An isolation note.** `git archive` also extracted the repository's other top-level folders (`items/`, `decisions/`, `history/` and others) into the copy. Their names were listed once. They were deleted unread before any work, and `src/` and `context/` in the copy were compared equal to the pinned root.
- **Packet coverage.** Read in full: `TRIAGE.md`, `CONTEXT.md`, `CHANGE.md`, `APPROACH.md`, `SOURCE.md`, both raises, REPORT-v12-g1 and REPORT-v12-g2. Read in the parts that bear on these two ids: `DESIGN.md` (lines 1-260 and 697-846), `SCOPE.md` (Triage 12's direction and records, Triage 13's direction, table and records, the X22 and X23 rows), REPORT-v12-g3 (M11), REPORT-v12-g4 (M13). The other research, impact and verification reports were searched by keyword (`correctionWatchEnd`, split and two-live-allocation wording, `clear_closure`, as-of, C12) and read only at the hits. That is short of a full read of the packet. Only the four v12 reports are at `baa5d7c`, and no other report names C10c or X33.
- **Not available here.** The C12 investigation and disposition files Triage 13 cites (`C18-S4-INV-1.md`, `C18-S4-DISPOSITION-1.md`) are not in this packet, so their same-day, earlier-ending and future-floor controls were not read. The row does not rest on them.
- **Independence.** The packet does not say which model wrote C10c or X33, so independence from the designer's model cannot be stated from here.

### Provenance

```yaml
status: complete
consult_mode: delegated
model: claude-fable-5-2
requested_model: fable
requested_effort: xhigh
model_note: runtime model as reported to this session; the effort setting cannot be confirmed from inside the session
tree:
  - repository: /home/claude/ep-src
    head: "HEAD baa5d7c9a2d40520cb320217923307745d285579"
    uncommitted_paths_read: []
    # clean at start and at return; blobs read: src/engine/owner.ts 646ec8f9, relate.ts 5aa07250, combine.ts 3e996f01,
    # decide.ts db31d229, allocation.ts 14a1774a, state.ts fd581c11, displace.ts ed8b3056
  - repository: /home/claude/s3
    head: "HEAD fe98947f2ba901e98e60407381ea9dee204feea5"
    uncommitted_paths_read:   # working-tree, uncommitted: the dispatch's in/ folder is untracked
      - path: items/FEAT-001-S3/fix-C18/dispatch/176-architect-triage-14/in/TRIAGE.md
        sha256: cb3e6cd906485680c2ef017d3d81c8f4eb6a799c285ae60c27eece94a5a0370b
      - path: items/FEAT-001-S3/fix-C18/dispatch/176-architect-triage-14/in/CONTEXT.md
        sha256: f598457fd97e328bf7884aa6e022ebea66c487da98fac73d2f4334224827ac4c
      - path: items/FEAT-001-S3/fix-C18/dispatch/176-architect-triage-14/in/CHANGE.md
        sha256: ca72f47d1522d8e0b200ef7e226ef5bb203960d84442b2ff125df31a0b9462eb
      - path: items/FEAT-001-S3/fix-C18/dispatch/176-architect-triage-14/in/RAISE-C12-1.md
        sha256: e5d98335aee3517c34a3861fb7aa5a8468278541fd43ee7c4c6c2612b0529048
      - path: items/FEAT-001-S3/fix-C18/dispatch/176-architect-triage-14/in/RAISE-X33.md
        sha256: 60c4b46324dda5ea4a608eb619e01a69bafd39c3a4765cbb72d8bcdf9c7665ad
      - path: items/FEAT-001-S3/fix-C18/dispatch/176-architect-triage-14/in/SOURCE.md
        sha256: f60409b13aa338bdcaf9c617a9db1d1b7bc9cc5f471dc34bea017b1b61ceabf6
      - path: items/FEAT-001-S3/fix-C18/dispatch/176-architect-triage-14/in/APPROACH.md
        sha256: 6c2935105506946c7f533323d29dd3f5f57c3e7509196749aef2567918467c8c
      - path: items/FEAT-001-S3/fix-C18/dispatch/176-architect-triage-14/in/DESIGN.md
        sha256: d658235f7cdb4001717cffe3093d19e4938798be1926fac9ddc817267becb0e4
      - path: items/FEAT-001-S3/fix-C18/dispatch/176-architect-triage-14/in/SCOPE.md
        sha256: 4f47fdcfdb4cd7f0687f38886b29b687e65770f68e8780955e393f47cf51378b
      - path: items/FEAT-001-S3/fix-C18/dispatch/176-architect-triage-14/in/research/REPORT-v12-g1.md
        sha256: b1d321a9c1e25ca4ad5d3ab8268454bca206de7a834a02f37eab12b8b37f9ad0
      - path: items/FEAT-001-S3/fix-C18/dispatch/176-architect-triage-14/in/research/REPORT-v12-g2.md
        sha256: a84809247af909eab12b9447405c26342409124ff382a24f3b9602ae26ce1ace
      - path: items/FEAT-001-S3/fix-C18/dispatch/176-architect-triage-14/in/research/REPORT-v12-g3.md
        sha256: e6cb3c6b3dec9e743153dfb098774b1867f7a574ca08a3cd3b09fc9a249cf5d4
      - path: items/FEAT-001-S3/fix-C18/dispatch/176-architect-triage-14/in/research/REPORT-v12-g4.md
        sha256: 68566507f3b5d5f6c30cc5a56468fb4d18a6f6edbb5c85da8289a9f29aa1cd0e
      - path: items/FEAT-001-S3/fix-C18/dispatch/176-architect-triage-14/in/research/IMPACT-c9-g1.md
        sha256: 4682369a5d30c4339b8beb31bef32afb669cb1b4e3ceac36bd1602896a068444
    # clean at this HEAD: methods/agent-os/kit/skills/project-architect/SKILL.md and _shared/scope-triage.md
  - repository: /home/claude/ep-ref   # fixed copies, not a Git repository
    head: "Git unavailable"
    uncommitted_paths_read:
      - path: 08_HANDOFF.md
        sha256: 8d879455896dc7c65c4d17e1f9339bfd7473627a3122a8552c21d2d954c168e1
      - path: 04_DECISIONS.md
        sha256: 00d86b5124b80f10e8ece5f1efac2cd35e37dc72c214f4200e774fb6b41e98df
      - path: S3-DESIGN-NOTES.md
        sha256: 818c7d54a9f043d1ce7e57f312ca27316fd459a8e419f8de5aa8e777ae6fa4f5
      - path: D-014.md
        sha256: 38d711df74d91b3b7aafc14250c47435afd6ed96db34d84886c5925996733513
# Heads and digests were rechecked before return and had not moved.
```

## Triage 15

### Direction

**Smallest coherent repair.** Keep C10d inside C10a and Slice 4, beside C10c. It changes one function, `watchedAt` (`owner.ts:329-332`), which has two callers: a failure and a receipt in one email (`namesReceived`, `owner.ts:300`) and a receipt read after a failure that tied to nothing (`owner.ts:478`). Nothing else in the four slices moves. The credit watch stays as it is.

**The rule at its scope.** Whether a failure reaches a payment does not depend on whether BillTap read the payment's receipt before, with or after the failure. That is NOTES A23 (3), and it covers every reader that ties a failure to a payment by amount and date: `resolveCorrection` for a stored payment, `namesReceived`, and the reported-failure branch of `resolveReceived`. IMPACT-c11-g3 M11 lists them as D3, D5, D7 and D11, and there are no others. Say this once in the design, so that the next change to the stored reader's end date or state carries the other two with it.

**One misreading behind X35.** C10a's text treated the two receipt-side watches as separate watch users, like the credit watch. They are the same tie, read in another order.

**A correction to Triage 14.** Its Direction said the same-email receipt watch decides "whether a question is asked, not what is owed". That is wrong for `watchedAt`: it decides whether a receipt is recorded as a payment or kept as evidence, so it decides the money (X35, and the run below). I withdraw that line for `watchedAt`. It stands for the credit watch, which only asks or ignores and writes nothing (`DESIGN.md:747`).

**Beyond the one id.**
- **The reported record has no sender revision** (`types.ts:70-75`). On the stored path an earlier sender's failure gets the ordinary end and reaches only its own payments (`owner.ts:626-628, 642`). On the reported path the engine cannot tell, so C10d compares it with the correction end, as CHANGE.md says. This gap already exists inside the ordinary watch; C10d carries it out to the correction end (derived, not run). State it as a limit and add it to B3 for `context/CONTRACTS.md`: the record needs the sender's revision before the earlier-sender rule can apply. Do not widen C10d for it.
- **With no reported failure supplied, the return-then-receipt order records the payment as paid whatever its date**, even inside the ordinary watch (run here). That is B3's existing obligation on S6, which is unbuilt. So the reported route's result is specified and built in the engine, and available only once S6 supplies the record. The same-email route is available today in one `decide` call.
- **The accepted S-77 row** (`reviewCycle18.test.ts:2530`, mode `same-email`) pins the exclusion C10d removes. Its ledger assertion does not discriminate: that fixture owes 15000 either way. Name it as a changed test with the reason, and prove the money on X35's $100 form.
- **List C10d with C10a and C10c in B2** for the owner at S3's close. No spec text describes the correction end at all (IMPACT-c11-g4 M16.1).
- C10d adds one more reader to X17's version rule, as C10a and C10c did. Not a new item.

| Item | Disposition | Reason and evidence | Follow-up | decided-by |
|---|---|---|---|---|
| C10d | `fix-now` | **Required behavior.** R2: arrival order never decides the money (03:21; principle 3; `DESIGN.md:199`). NOTES A23 (3) makes the receipt-side ties use "the watch-period rule a stored payment gets ... so the order the two are read in decides nothing" (`S3-DESIGN-NOTES.md:666-668`). X27, a statement read first that makes a return miss its payment, has been in scope since Triage 4 (`DESIGN.md:81-83`). The owner's instruction: "When a fold extends a rule to another path, carry over every condition the original path holds" (`SOURCE.md:9-13`). **What stays wrong without it, run here at `baa5d7c`.** October owes $100; receipt of $100 dated Oct 10; November statement dated Oct 20; return of $100 payment-dated Oct 25. Receipt then return: October owes 10000. Return then receipt (return supplied in `reportedFailures`): 0, settled, the payment `accepted`. Both in one email, as two events or one: 0, settled. With the statement as a third email, four of the six delivery orders owe 10000 and two (statement, return, receipt; return, statement, receipt) end settled at 0. That is a false "paid" after a verified return, the error principle 7 ranks worst. **This repair made the split.** At `8d54b33` (`2c14f48~1`, before C10a) the three deliveries agree at 0, and with the statement as an email two orders owe and four are paid. C10a repaired the two orders where the payment is stored first and left the two where the receipt is read last. So this is X27's own class half-repaired, and a preserved rule (A23 (3)) broken by this repair's change; it is not an independent defect to ticket. **The gap can be wide.** Statement Oct 12, payment Oct 1, return Oct 20: same split (ordinary end Oct 15, correction end Oct 25). **Reachable by supported operations.** The same-email route is one `decide` call in the built engine; spec 05 names emails that carry a return and a receipt (SEQ-40, 05:381). `reportedFailures` is a typed engine input with a stated contract (`types.ts:61-67`). So DF-01's empty population does not make it `unreachable`. **No cheaper layer.** The comparison is inside the engine (`owner.ts:331`), so S6 cannot correct it. An untied return on an open cycle is an alert with no card and no record, and applied decisions are never decided again (REPORT-v12-g3 M11.3 to M11.5; `08_HANDOFF.md:418-426`, DD-26). **Not `owner`.** Nothing is narrowed and no new policy is set: C10d applies A23 (3). The clause it reverses ("Do not extend ... same-email hypothetical receipts ... or reported-failure watches", `DESIGN.md:787-788`) is the designer's own technical text, not a ruling (`DESIGN.md:800-802`). A past gate does not close it. **Counter-case tested.** An unrelated failure of the same amount dated in the gap makes a good receipt "kept as evidence", a false "unpaid". The stored path gives the same result in the other order, the ordinary watch already works this way (A21 (2)), and the user recovers with one tap. A retry receipt dated after the failure still asks through the unchanged 5-day allowance. | The design owns it; it takes impact research as a changed entry under the orchestration's rules. This row clears no gate. **Proof that would detect failure**, each figure worked from the rule: X35's three deliveries all owe 10000 (Oct 25 is the inclusive correction end, Nov 15 less 21 days); the six orders with the statement as an email all owe 10000; the Oct 1 / Oct 12 / Oct 20 form owes 10000 in every delivery. **Controls that must not change** (all agree across deliveries today, run here): return Oct 24 owes 10000; return Oct 26 leaves 0; no November statement owes 10000; `failed` behaves as `returned`. **Negative cases carried from the stored path:** a cancellation and a sent-dated return keep the ordinary end (0 in every delivery today); the number route has no date bound; the 5-day allowance; a failure dated before the receipt; the 35-day cap; no next cycle or no key gives mark plus 35 on both ends; the floor from another counted payment on the cycle, read as paid (C10c); C5's every-fitting-date rule with one failure inside the ordinary watch and one in the gap. **Changed test:** `reviewCycle18.test.ts:2530`, mode `same-email`; mode `reported` has no receipt and stays. **Limits to state:** the sender-revision limit and the S6 supply obligation, as in Direction. **Yours to decide:** the mechanism, including reading the cycle from the current state and the end from the as-paid state. I see no case against it: the cycle is where this receipt would be placed if recorded now. | architect-recommendation |

No row is `owner` or `settled`, so there is no decision card. C10d joins C10a and C10c in B2 for the owner at S3's close.

### Decision record

**C10d.** Keep C10d in C10a and Slice 4: `watchedAt` uses the end date `resolveCorrection` uses, under the same condition (current sender, `failed` or `returned`, `dateMeaning: payment`), from C10c's as-paid state. Rule and scope: a failure reaches a payment by one watch rule whether the payment is a stored record or a receipt read with or after the failure; it covers `resolveCorrection`, `namesReceived` and the reported-failure branch of `resolveReceived`, and no other reader · rationale: R2 and A23 (3) require it, X27's class is in scope, the money differs by delivery order at `baa5d7c` and did not at `8d54b33`, and no other layer can recover it · alternatives rejected: `ticket` (the split is this repair's own, inside R2 and X27); `other-layer` at S6 (the comparison is the engine's; nothing re-decides an applied alert); `unreachable` on DF-01 (supported operations produce it); `owner` (no narrowing, no new policy; the reversed clause is technical text); withdrawing C10a so the readers agree again (reopens X27's false "paid"); extending the credit watch too (it writes nothing) · decided-by: architect-recommendation · premises: [S15-P1, S15-P2, S15-P3, S15-P4, S15-P5, S15-P6].

**S15-P1: verified (observed, run).** At `baa5d7c`: bill fixed, October due Oct 15 owing 10000, November due Nov 15 with `statementDate` Oct 20. Receipt 10000 dated Oct 10, return 10000 dated Oct 25, no numbers. Receipt then return: `R9.auto`, `R6.failed.reopen`, remaining 10000. Return then receipt with the return in `reportedFailures`: `R6.open.alert`, `R9.auto`, remaining 0, settled. One email (two events, or one event with both claims): `R6.open.alert`, `R9.auto`, remaining 0. Controls: return Oct 24 gives 10000 in all (`R9.kept_as_evidence`; `R6.same_email`); Oct 26 gives 0 in all; no November statement gives 10000 in all; cancelled and sent-dated give 0 in all; both numbered gives 10000 in all. Statement as a third email, return Oct 25: P,S,R / P,R,S / S,P,R / R,P,S owe 10000; S,R,P and R,S,P end at 0, settled.

**S15-P2: verified (observed, run).** At `8d54b331` (`2c14f48~1`; `correctionWatchEnd` absent from `relate.ts` and `owner.ts`): the same three deliveries all end at 0. Six orders: P,R,S and R,P,S owe 10000; the other four end at 0. The Oct 24 and Oct 26 controls match `baa5d7c`.

**S15-P3: verified (source; callers enumerated by search of `src/engine`).** `watchedAt` is called at `owner.ts:300` and `owner.ts:478` only, and uses `watchEndsFor` (`owner.ts:331`). `resolveCorrection` uses `correctionWatchEnd` for a current sender's `failed` or `returned` claim with `dateMeaning: payment` (`owner.ts:642-645`; `relate.ts:135-146`). `namesReceived` is reached only for a current sender (`owner.ts:697-700`). IMPACT-c11-g3 M11 (D7, D11 "Never C") and IMPACT-c11-g1 M02 report the same.

**S15-P4: verified authority.** 03:21; 03:155-157; NOTES A21 (2) and A23 (3) (`S3-DESIGN-NOTES.md:639-642, 666-668`); `DESIGN.md:81-83, 199, 783-802`; `SOURCE.md:9-13`. The rulings in `SOURCE.md` (D-003 to D-015, DC-6, DC-7) say nothing on the receipt-side watches. An owner ruling keeping them on the ordinary end would reverse this row; none was found.

**S15-P5: supported-inference (derived, not run).** `ReportedFailure` holds `billId`, `claim` and `observationId` (`types.ts:70-75`). An earlier sender's reported failure already ties to a current sender's receipt inside the ordinary watch, where the stored path would not tie (`owner.ts:626-628`). C10d moves that gap's end; it does not create it.

**S15-P6: supported-inference.** No change kind records an unmatched correction, nothing outside `src/engine` imports the engine, and DD-26 re-decides only open decisions (REPORT-v12-g3 M11.3 to M11.5; IMPACT-c11-g3, boundary note and cross-mission 2 and 3; `08_HANDOFF.md:418-426`).

### Evidence, reach and limits

- **What ran.** Two disposable copies: `/tmp/t15probe` (`git archive HEAD` of `src` and the build files from `/home/claude/ep-src`, `npm ci --ignore-scripts`) and `/tmp/t15before` (`git archive 2c14f48~1` of `src` and the build files, the same `node_modules`). One probe file, `npx jest src/probe/x35.test.ts`, at each; it prints and asserts no expected value. Source and raw output are in `out/evidence/`. The pinned S-77 test at `:2530` was also run at `baa5d7c` and passes in both modes. No C10d candidate was built or run. `/home/claude/ep-src` was not written; its HEAD and clean status were rechecked before return.
- **Reach.** Observed on one bill, one binding, monthly, the dates listed. The three-reader enumeration is by search. Not run: earlier-sender cases, non-monthly cadence, a second counted payment raising the floor, a user's entry in place of a receipt.
- **Packet coverage.** Read in full: `DISPATCH.md`, `TRIAGE.md`, `CONTEXT.md`, `CHANGE.md`, `APPROACH.md`, `SOURCE.md`, both raises. Read in the parts that bear on C10d: `DESIGN.md` (1-260, 697-846), `SCOPE.md` (Triage 13 direction, table and records; Triage 14 whole; the X27 rows), IMPACT-c11-g3 (shapes, M11, M12, discoveries), IMPACT-c11-g4 (sections 0, M13.1-M13.4, M13.7-M13.11, M16, discoveries), IMPACT-c11-g1 (M02, discoveries), IMPACT-c11-g2 (reported failures, discoveries), VERIFICATION-10 (P36, P37), REPORT-v12-g3 (M11.3-M11.5). Every other report was searched for `watchedAt`, `namesReceived`, `reportedFailures`, same-email and `C10d`, and read only at the hits. That is short of a full read of the packet.
- **A note on the raise.** It cites IMPACT-c11-g4 M13.4. The three-delivery result is in IMPACT-c11-g3 "Arrival order"; M13.4 is a wider set of orders with a replacement receipt. The designer's script `receipt-return-order.cjs` is not in the packet; this row rests on the run here.
- **Disclosures.** A `git status` in `/home/claude/s3` listed five modified file names under `items/`; none was opened. `git log --oneline` was run on `src/engine/relate.ts` and `owner.ts` in `/home/claude/ep-src` to find the commit before C10a. No `items/` history or content outside this dispatch was read.
- **Independence.** The packet does not say which model wrote C10d, so independence from the designer's model cannot be stated from here.

### Provenance

```yaml
status: complete
consult_mode: delegated
model: claude-fable-5-2
requested_model: fable
requested_effort: xhigh
model_note: runtime model as reported to this session; the effort setting cannot be confirmed from inside the session. The session was restarted once mid-run; heads and digests were rechecked after it.
tree:
  - repository: /home/claude/ep-src
    head: "HEAD baa5d7c9a2d40520cb320217923307745d285579"
    uncommitted_paths_read: []
    # clean at start and at return; blobs read: src/engine/owner.ts 646ec8f9, relate.ts 5aa07250, types.ts d2289206,
    # decide.ts db31d229, combine.ts 3e996f01, __tests__/reviewCycle18.test.ts c5d3495d,
    # context/specs/BillTap-Email-Payment-Detection/03-Decisions-and-scheduling.md 3f7b6dd5
    # also read by git archive only: src at 8d54b331f3874de889918daed0c28b3fb034756c (2c14f48~1)
  - repository: /home/claude/s3
    head: "HEAD fe98947f2ba901e98e60407381ea9dee204feea5"
    uncommitted_paths_read:   # working-tree, uncommitted: the dispatch folder is untracked
      - path: items/FEAT-001-S3/fix-C18/dispatch/181-architect-triage-15/DISPATCH.md
        sha256: dfa74c8fc09d259e3cef175f3bb0350c349d547e36c5ac49d9285c952d8988ff
      - path: items/FEAT-001-S3/fix-C18/dispatch/181-architect-triage-15/in/TRIAGE.md
        sha256: c73b37eda1c370fe975792975869918a2336223fca6f805aac2a8c6a4b5f0998
      - path: items/FEAT-001-S3/fix-C18/dispatch/181-architect-triage-15/in/CONTEXT.md
        sha256: f598457fd97e328bf7884aa6e022ebea66c487da98fac73d2f4334224827ac4c
      - path: items/FEAT-001-S3/fix-C18/dispatch/181-architect-triage-15/in/CHANGE.md
        sha256: fbdabeeecb1f919c07c1fd1839953437db6d9e3ff44d65c36c2f978e92e5f636
      - path: items/FEAT-001-S3/fix-C18/dispatch/181-architect-triage-15/in/APPROACH.md
        sha256: 6c2935105506946c7f533323d29dd3f5f57c3e7509196749aef2567918467c8c
      - path: items/FEAT-001-S3/fix-C18/dispatch/181-architect-triage-15/in/SOURCE.md
        sha256: f60409b13aa338bdcaf9c617a9db1d1b7bc9cc5f471dc34bea017b1b61ceabf6
      - path: items/FEAT-001-S3/fix-C18/dispatch/181-architect-triage-15/in/DESIGN.md
        sha256: d658235f7cdb4001717cffe3093d19e4938798be1926fac9ddc817267becb0e4
      - path: items/FEAT-001-S3/fix-C18/dispatch/181-architect-triage-15/in/SCOPE.md
        sha256: d914d9b18a3d4406c04e163518d656629240569b8780953fafaa04b66db330e9
      - path: items/FEAT-001-S3/fix-C18/dispatch/181-architect-triage-15/in/RAISE-X35.md
        sha256: ed9ad83d7fc0cf30d8e1ac610b7c7ff8e85916888e40db2183e156524e0f6c1f
      - path: items/FEAT-001-S3/fix-C18/dispatch/181-architect-triage-15/in/RAISE-C12-1.md
        sha256: e5d98335aee3517c34a3861fb7aa5a8468278541fd43ee7c4c6c2612b0529048
      - path: items/FEAT-001-S3/fix-C18/dispatch/181-architect-triage-15/in/research/IMPACT-c11-g1.md
        sha256: 29e777edfa277666a6db409351b5930622bdd55a7fbfa14927a96d40e345e818
      - path: items/FEAT-001-S3/fix-C18/dispatch/181-architect-triage-15/in/research/IMPACT-c11-g2.md
        sha256: ba80de57b0a468e09232d21c128a338ddf443219708633705af9a27c34751e85
      - path: items/FEAT-001-S3/fix-C18/dispatch/181-architect-triage-15/in/research/IMPACT-c11-g3.md
        sha256: 2864958b4aec729c63eed3f7578c480caf1f075a2bb54479d9d046c456cc40e2
      - path: items/FEAT-001-S3/fix-C18/dispatch/181-architect-triage-15/in/research/IMPACT-c11-g4.md
        sha256: 6140d8e68de37b3a289d0815412b0ba6c02734016dee0cf3c5211ec84fb91560
      - path: items/FEAT-001-S3/fix-C18/dispatch/181-architect-triage-15/in/research/VERIFICATION-10.md
        sha256: eace1c07154da04be671e9c599eae179620fc3f4095a002e9ea19ba86106abba
      - path: items/FEAT-001-S3/fix-C18/dispatch/181-architect-triage-15/in/research/REPORT-v12-g3.md
        sha256: e6cb3c6b3dec9e743153dfb098774b1867f7a574ca08a3cd3b09fc9a249cf5d4
    # clean at this HEAD: AGENTS.md, methods/agent-os/kit/skills/project-architect/SKILL.md,
    # _shared/scope-triage.md, _shared/fix-design-contract.md, _shared/fix-deep-orchestration.md,
    # _shared/finding-disposition-covenant.md
  - repository: /home/claude/ep-ref   # fixed copies, not a Git repository
    head: "Git unavailable"
    uncommitted_paths_read:
      - path: 08_HANDOFF.md
        sha256: 8d879455896dc7c65c4d17e1f9339bfd7473627a3122a8552c21d2d954c168e1
      - path: S3-DESIGN-NOTES.md
        sha256: 818c7d54a9f043d1ce7e57f312ca27316fd459a8e419f8de5aa8e777ae6fa4f5
      - path: D-014.md
        sha256: 38d711df74d91b3b7aafc14250c47435afd6ed96db34d84886c5925996733513
# Heads and digests were rechecked before return and had not moved.
```

## Triage 16

### Direction

**Smallest coherent repair.** Pull C10c and C10d back to the one end date this repair added: C10a's correction end, which serves a payment-dated `failed` or `returned` claim from the current sender. Read that end's floor from payments as they were paid (C12-1), and have `watchedAt` use the same function under the same condition (X35). Leave the ordinary end (`watchEndsFor`, `watchEnds`) on the current state in every reader, as it was before this repair. The receipt added to the state and the settled amount carried with it then have nothing to serve, and leave C10d.

**Why the wider form did not converge.** C10a's end reads dates only: the mark, the next cycle's due date and stored statement date, and the dates of the payments counted on the cycle. It never reads whether the cycle is settled (`relate.ts:135-146`). So, with ended payments read as paid, it gives one answer whether or not the receipt is stored. Run here at `baa5d7c`, with a $50 payment of Nov 1 on the cycle: the end for an Oct 10 mark is Nov 2 with the receipt stored or absent and the cycle settled or not, and Oct 25 in all of those once the $50 payment has ended. The ordinary end is not like that. It reads the cycle's settled state, and a stored receipt is part of what settles a cycle: on the same run it is Oct 25 with the receipt absent and Nov 2 with it stored. C10c as proposed also reads the ordinary end as paid, and Triage 14 endorsed that width. Gate 5's element 2 and gate 6's M1 both trace to it. Once the stored reader's ordinary end was read as paid, the receipt side had to reproduce what storing a receipt does to a cycle, and each gate found another part of it.

**One misreading behind C10c and C10d.** NOTES A23 (3) gives a receipt read with or after a failure "the watch-period rule a stored payment gets". That comes for free only while the rule does not depend on the payment being stored. C10a's end meets that condition. The ordinary end never did, before this repair or after.

**A correction to Triage 14.** Its C10c row called the ordinary-end routes "one defect at its real width" with C12-1. They have the same shape, but they are not this repair's. Run here at `f91b06b`, before any of the repair: two returns dated only by when they were sent, two cancellations, and an earlier sender's two returns each leave the cycle owing 10000 in one delivery order and settled with the returned $100 still counted in the other. The output is identical at `baa5d7c`. Triage 14 also did not weigh what reading them as paid does to the receipt side. Gate 5's table and gate 6's M1 each show three readings that agree today and differ once the stored reader reads as paid and the receipt side does not, or imitates the receipt incompletely. I withdraw that part of the row. The defect is real and would be a P1; it moves to the ticket drafted in C10c's row.

**The rule at its scope.** For a payment-dated failure or return from the current sender, one function gives the end date to every reader that ties it to a payment by amount (`resolveCorrection`, `namesReceived`, the reported-failure branch of `resolveReceived`). That function reads only dates that do not move when a payment ends or a receipt is stored. For every other claim, all three readers keep the ordinary end on the current state. The repair changes nothing there, so it creates no new difference there.

**Beyond the four ids.**
- **State the guarantee as the end date, not the money.** "The three readers compute the same end date for the same mark and cycle" is provable from one function. "The same money in three readings" is not: what is recorded differs when a receipt is kept as evidence (no payment, no add-back, no settled amount). Those differences are X38 and X40. They, X39 and X41 exist before this repair, and the narrowed change does not enter them (gate 6: "Baseline behaves the same"; S16-P6). They need no authority as exceptions to 03:21: nothing grants one, and the design should not claim them. They are open defects against 03:21, ticketed, and listed for the owner at S3's close, as X15 and X16 have been since Triage 4.
- **One root, one later design.** X38 to X41 and the new ticket share a root: a correction's reach to a payment whose receipt is read later is imitated by a date test, not decided against a state that holds the payment (IMPACT-c11-g4:503, "Order dependence starts at storage"). Keep them as one family, so the item that takes them designs that once.
- **B3 cannot rely on a re-decision.** Its sentence "a verified correction that tied to nothing is decided again when a payment it could reach is recorded" (`DESIGN.md:230`) asks S6 for what DD-26 rules out. DD-26 re-decides only open decisions, "never an applied, rejected, resolved or ignored decision" (`08_HANDOFF.md:418-427`), and an untied correction's alert is applied (REPORT-v12-g3:99). 04:208 promises that a re-evaluation is a new decision linked to the old one; DD-26 says which decisions are re-evaluated. Move that sentence out of the obligations and into the ticket, as a question for the owner. The `two_cycles` half can stay: an asked decision is open.
- **The third-payment limit** (a correction read before a payment that would have lengthened the window). C10a's own text already declines it: no "invariance under arbitrary schedule/host/payment changes" (`DESIGN.md:808-809`). A second payment on a cycle does not arrive by Auto (03's Auto row: "the cycle has no other accepted payment"; `owner.ts:349-361`). So this is order against a user's answer or a host change, not between two emails the engine records by itself (S16-P7, not run). State it once beside that sentence and in B2.
- **B2.** List C10a's end, its as-paid floor and the one function for three readers. Whether an ordinary watch reads payments as paid goes with the ticket: no text answers it (IMPACT-c11-g4:418).
- **The S-77 supplement** narrows with C10d. Only a payment-dated `failed` or `returned` beside a receipt, or reported before one, changes. A sent-dated or cancelled notice keeps the accepted exclusion. I could not read `S-77.md`; it is outside this packet.

| Item | Disposition | Reason and evidence | Follow-up | decided-by |
|---|---|---|---|---|
| C12-1 | `fix-now` | **Stands, at the width of C10a's end.** Required: 03:21, and Triage 13's result for the raise (both payments ended and 20000 owed, in both delivery orders). **This repair made the raise's case.** Run here with two email payments ($100 Oct 10, $50 Nov 1) on a cycle owing 20000 and the next cycle's statement dated Oct 20. At `f91b06b` the $100 return effective Nov 2 ties to nothing in both orders, and the cycle ends at 10000. At `baa5d7c` it ends at 20000 or 10000 by order. Cause: C10a's floor reads only payments still counted (`relate.ts:139-143`; `combine.ts:125-135`), so the end is Nov 2 while the $50 payment counts and Oct 25 once it has ended (run here). Gates 5 and 6 each ran C10c on this route and found both orders agreeing in the cases they ran. **No other layer.** An untied return leaves no record, and its alert is never decided again (REPORT-v12-g3 M11.3 to M11.5; DD-26). Supported operations produce it, so DF-01 does not exclude it. | The design owns it, through C10c as narrowed below. Proof, each figure worked from the rule: C18-10u, 10v, 10y and the payment-dated rows of 10x. Add the settled form run here (cycle amount 10000, no next statement, payment-dated returns): it differs by order at `f91b06b` and `baa5d7c` alike and is on C10a's route, so the narrowed C10c must end both payments and leave 10000 owed in both orders. In the traceability matrix, "expanded to the class" becomes "C10a's end"; the ordinary-end routes point to the ticket. This row clears no gate. | architect-recommendation |
| X35 | `fix-now` | **Stands, through C10d as narrowed below.** Required: NOTES A23 (3) (`S3-DESIGN-NOTES.md:666-668`), 03:21, and the owner's "carry over every condition the original path holds". Triage 15's runs stand: 10000, 0 and 0 by reading at `baa5d7c`, where all three were 0 before C10a. **New since Triage 15: gates 5 and 6.** What they found against the extension itself is answered by parts of C10d that stay: the receipt side reads the same as-paid dates (gate 5 element 1), an earlier sender's untied correction is not supplied (element 3), and the S-77 row is a declared exception (element 4). Every other failing case lies on the ordinary end (sent-dated returns and cancellations: gate 5 element 2, gate 6 M1) or predates the repair (gate 6 M2 and M3: "Baseline behaves the same"). For C10a's class the receipt side needs no stored receipt: the end is the same with the receipt stored or absent (run here; IMPACT-c11-g1:288 derives it: "A payment's own counted mark never moves its own end"). Gate 5's own prototype with only the as-paid read added gave $100 owed in all three readings for an explicit return. | The design owns it. Proof: C18-10z whole; the payment-dated rows of 10z2; gate 5's case with an explicit return ($100 owed in all three readings: the end is Nov 2 from the $50 payment read as paid, and Oct 28 is inside it). This row clears no gate. | architect-recommendation |
| C10c | `fix-now` | **Narrowed to the correction end, on evidence Triage 14 did not have** (gates 5 and 6; the runs here). **Keep** the floor of `correctionWatchEnd` and the cycle it is computed for, read from payments as they were paid. That is all C12-1 needs. **Return to the current state** the earlier sender's filter (`watchEnds`, `owner.ts:626-628`) and the ordinary end on the amount route (`watchEndsFor`, `owner.ts:642-645`, for sent-dated claims and cancellations). (1) **Not this repair's.** The three ordinary-end forms run here give the same two end states at `f91b06b` and at `baa5d7c`, and the formula is unchanged (`windowOpens` and `watchEndsFor` in `f91b06b:src/engine/relate.ts`; `owner.ts:621, 637` there). (2) **Repairing them in the stored reader alone makes a new difference.** Gate 5: with another payment already ended, a sent-dated return leaves $0, $0, $0 owed today and $100, $0, $0 as written. (3) **Repairing both sides needs the receipt's own effect on `settled`,** and `settled` reads much more than payments: closures, the settled amount, intent, a suspended payment elsewhere on the bill (VERIFICATION-10 P36 reads 3 and 7; IMPACT-c11-g1:290-293, observed; gate 6 M1). (4) **It would be a new reading of a spec term.** No text says whether a watch reads payments as paid or as they stand (IMPACT-c11-g4:418). Inside C10a's own formula that is a technical choice. On 03:140's window it is a rule for the owner. **Not a narrowing of the assignment.** No finding, ruling or raise names the ordinary end. RAISE-C12-1 is about C10a's endpoint, and this ledger has ticketed order differences that predate the repair since Triage 4 (X15, X16). The owner's "re-ground a recurring defect class" is met for the class this repair owns: one function, read as paid, for every reader of C10a's end. The ordinary end's class is re-grounded at its own root, storage, which a date test here would not reach. **The counter-case:** a P1 stays in the engine. It does, as before the repair, and it is not put aside: see Follow-up. | The design revises C10c, and the changed entry takes the orchestration's usual routing; every read it keeps was in round c11. C18-10w and the sent-dated rows of 10x leave the proof and become the ticket's cases. **Yours to decide:** a derived state or a plain list of the dates of the payments that went out on the cycle; either must give C18-10y's results. **Drafted ticket (suggested id X42): the ordinary watch end follows other payments' state.** `watchEndsFor` takes the next window's opening from the previous cycle's current `settled` state and counted payments (`relate.ts:80-96, 114-118`). (a) A correction on the ordinary end (a return dated only by when it was sent, a cancellation of an accepted payment, any correction from an earlier sender) misses its payment once another payment on the cycle has ended or the cycle is no longer settled. Two verified corrections then leave a returned payment counted in one delivery order (run here; REPORT-v12-g2 M06 run E, 180 or 130). (b) Read for a receipt not yet stored, the same end lacks the receipt's own settling effect (Oct 25 against Nov 2, run here), so a receipt and its correction can differ by reading order. Both predate fix-C18. Severity P1: a false "paid" after a verified return. Reachable by supported operations; no saved decision holds it (DF-01, 2026-12-07). Owners: S3's engine, with S6. Two questions for the owner before its design: is a watch read from payments as they were paid; and may an applied alert be decided again when a payment is recorded (DD-26 says never). Direction: decide the correction against a state that holds the payment, not by reproducing Auto's effects in a date test. Same root as X38 to X41. Cases: C18-10w, and the sent-dated and cancelled rows of 10x, 10z2 and 10z3. In this workspace the ticket becomes a bug item for the queue pass, where a reachable P1 inside the module's scope is queued and only the owner puts it aside. | architect-recommendation |
| C10d | `fix-now` | **Narrowed to what X35 needs.** **Keep:** `watchedAt` receives the correction claim and chooses its end by the stored reader's condition; for a payment-dated `failed` or `returned` it reads the correction end from the same as-paid dates; the declared S-77 exception; the S6 input obligation for an earlier sender's untied correction. **Drop:** the receipt added to the state as an accepted payment, and the settled amount carried with it (`CHANGE.md:205`; `APPROACH.md:29-34`; `DESIGN.md:842`). The design gives their one purpose: without them "a sent-dated return and a cancellation still differ by order". With C10c narrowed, those claims keep today's end in all three readers. Nothing is left for the additions to serve, and gate 6's M1 does not arise. The correction end never reads `settled` and is unmoved by the receipt's own mark (S16-P1, S16-P3). **Counter-case: gate 5's table under this form.** Explicit return: $100 owed in all three readings. Sent-dated return: $0 in all three, as today. The gate is right that today's figure is wrong. It is the defect that predates the repair, now the ticket's, and this repair no longer touches it. **Gate 6's M2 and M3** are X39 and X41: outside the claim and unchanged by it. **Not `owner`:** nothing the assignment or a ruling requires is dropped. The additions were mechanism, added after gate 5. | The design revises C10d; usual routing. **State the claim as:** for a payment-dated failure or return from the current sender, the three readers compute the same end date for the same mark and cycle. **Proof that would detect failure,** figures worked from C10a's formula (`DESIGN.md:785-791`): the end for an Oct 10 mark with a $50 payment of Nov 1 on the cycle is Nov 2, with the receipt stored or absent, the cycle settled or not, and the $50 payment counted or ended (the sixteen states run here), beside S-77's other endpoint rows; then C18-10z and the payment-dated rows of 10z2 in three readings. **Controls that must equal `baa5d7c` in every reading:** the sent-dated and cancelled forms of 10z, 10z2 and 10z3; an earlier sender; the scheduled route; credits. Pin each as an unchanged difference under its ticket, as C18-10f does for T-X16. **A variable bill, payment-dated:** unpaid in all three readings. The two figures (the paid amount, or the host's) are X38's difference: state them, do not assert them equal. **C18-10aa:** generate only C10a's class, or it fails on the ticketed differences. **Changed test:** `reviewCycle18.test.ts:2530`, mode `same-email`, as Triage 15 said. This row clears no gate. | architect-recommendation |

No row is `owner` or `settled`, so there is no decision card. For the owner at S3's close: C10a's end with its as-paid floor and its one function for three readers (B2), and the new ticket with its two questions.

### Decision records

**C12-1.** Keep C12-1 in C10a and Slice 4, repaired by reading the correction end's floor from payments as they were paid. Rule and scope: C10a's end does not move when another payment on the cycle ends · rationale: the raise's case is order-independent at `f91b06b` and order-dependent at `baa5d7c`, so the repair made it; 03:21 forbids it; no later layer recovers an untied return · alternatives rejected: leaving it for a ticket (a regression of this repair's own); S6 (nothing decides an applied alert again) · decided-by: architect-recommendation · premises: [S13-P1, S14-P1, S16-P1, S16-P2].

**X35.** Keep X35 in C10a and Slice 4, repaired by C10d as narrowed. Rule and scope: every reader that ties a payment-dated failure or return from the current sender to a payment by amount uses C10a's one end · rationale: A23 (3) and the owner's instruction on extending a rule; the split is this repair's; the gates' failing cases are answered by what C10d keeps, lie on the ordinary end, or predate the repair · alternatives rejected: as Triage 15 · decided-by: architect-recommendation · premises: [S15-P1, S15-P2, S15-P3, S15-P4, S16-P1, S16-P3].

**C10c.** Narrow C10c to the correction end: its floor and its cycle are read as paid; the earlier sender's filter and the ordinary end read the current state as before. The ordinary-end defect is ticketed · rationale: it predates the repair (same output at `f91b06b` and `baa5d7c`); read as paid in the stored reader alone it makes a new difference (gate 5); read as paid on both sides it needs the receipt's effect on `settled` (gate 6 M1; VERIFICATION-10 P36); it re-reads a spec term the texts leave open · alternatives rejected: Triage 14's width with a simulated receipt (two gates found the simulation incomplete, and `settled` has more inputs than they reached); the width without a simulated receipt (gate 5's new difference); dropping the floor from C10a so that no payment moves its end (derived, not run: a statement would again shorten the reach of a payment on a cycle a later payment settled, which reopens X27 there); an `owner` card for the width (no assignment text, ruling or raise requires the ordinary end, and the owner has asked that design gaps be resolved in design; it is listed at S3's close); `unreachable` (supported operations produce it) · decided-by: architect-recommendation · premises: [S16-P1, S16-P2, S16-P3, S16-P4].

**C10d.** Narrow C10d to one end for three readers in C10a's class, read from the same as-paid dates, without adding the receipt or a settled amount to the state · rationale: the correction end does not depend on the receipt being stored, so there is nothing to simulate; the additions served only the ordinary end, which the narrowed C10c no longer changes · alternatives rejected: the simulated receipt (gate 6 M1; its completeness cannot be shown from a date test); keeping today's ordinary end on the receipt side only for sent-dated claims while the stored reader reads as paid (gate 5's new difference); `ticket` for X35 itself (the split is this repair's) · decided-by: architect-recommendation · premises: [S15-P3, S16-P1, S16-P3, S16-P5, S16-P6].

**S16-P1: verified (observed, run).** At `baa5d7c`, S-77 fixtures (`withRow`, `paid4`), October cycle `bill77@2026-10-15`, next due Nov 15. A $50 host payment of Nov 1 on October; the $100 payment of Oct 10 absent or stored as an email payment; the $50 payment counted or ended by a failed overlay; the cycle owing 10000 or 20000; the November cycle with or without `statementDate` Oct 20. Sixteen states. `correctionWatchEnd` for the Oct 10 mark: Nov 2 in the eight states where the $50 payment counts, Oct 25 in the eight where it has ended, the same with the receipt stored or absent and the cycle settled or not. `watchEndsFor`: Oct 24 in all eight states with the November statement; without it, Oct 25 in seven states and Nov 2 in the one where the receipt is stored, the $50 payment counts and the cycle (10000) is settled. Source and output: `out/evidence/enddate-probe.ts.txt`, `enddate-output-baa5d7c.txt`.

**S16-P2: verified (observed, run at both revisions).** One probe file, unchanged, at `f91b06b` and `baa5d7c`: email payments of $100 (Oct 10) and $50 (Nov 1) on the October cycle; returns or cancellations X ($100, effective Nov 2) and Y ($50, effective Nov 3), delivered X then Y and Y then X. Cycle amount 10000, no November statement: for sent-dated returns, for cancellations, for an earlier sender's payment-dated returns and for the current sender's payment-dated returns, X then Y ends both payments with 10000 owed, and Y then X ends only the $50 payment, the second notice changing nothing (`R6.open.alert`, or `R6.no_owner` for the earlier sender), with the cycle settled and 10000 counted. Identical at both revisions. Cycle amount 20000 with November's statement dated Oct 20, payment-dated returns, current sender: at `f91b06b` both orders end only the $50 payment (10000 owed, 10000 counted); at `baa5d7c` X then Y ends both (20000 owed) and Y then X ends one (10000 owed). That form's X-then-Y order is the only place the two outputs differ. Source and outputs: `out/evidence/order-probe.test.ts.txt`, `order-output-f91b06b.txt`, `order-output-baa5d7c.txt`.

**S16-P3: verified (source, derived for the whole class).** `correctionWatchEnd` returns the later of `boundedWatchEnd(mark, windowOpens(next))` and `boundedWatchEnd(mark, opening)`, where `opening` is the next due date less the lead, raised to the day after every counted payment on the cycle (`relate.ts:127-146`). With no statement date on the next cycle, `windowOpens` starts from the same lead and is raised only when the cycle is settled, to the day after its latest counted payment (`relate.ts:83-95`), so the first term never exceeds the second. With a statement date it returns that date and reads no payment (`relate.ts:81-82`). So the end depends on the mark, the recurrence, the next cycle's due date and statement date, and the dates of the counted payments, and on nothing else. A payment's own mark adds one day against a floor of fourteen (`relate.ts:127-131`). IMPACT-c11-g1:157, 288 report the same.

**S16-P4: verified authority, with one reported part.** 03:21, 03:140, 03:155, 03:157 and 04:208 read here; NOTES A21 and A23 (3) (`S3-DESIGN-NOTES.md:623-647, 666-668`); DD-26 (`08_HANDOFF.md:418-427`); C10a's text and disclaimer (`DESIGN.md:776-813`); the owner's instruction (`SOURCE.md:9-13`) and rulings D-003 to D-015, DC-6 and DC-7, which do not mention the ordinary end. That no text says how a watch reads ended payments is IMPACT-c11-g4:418's finding; I read 03 and the notes cited, not all eight specs. An owner ruling that the ordinary watch is read as paid, or that this repair owes the ordinary end, would reverse C10c's row. None was found.

**S16-P5: supported-inference (derived, not run).** With `watchedAt` reading `correctionWatchEnd` from the same as-paid dates, the three readers get one end for the same mark and cycle (S16-P3). No candidate was built here. The nearest observation is gate 5's prototype row "Receipt side also reads as-paid", explicit return: $100 owed in all three readings. One case in C10a's class where the three readers differ on the end with the same mark and cycle would reverse C10d's row.

**S16-P6: supported-inference.** X38 to X41 predate the repair: gate 6 reports M2 and M3 as unchanged from baseline at `baa5d7c`; `watchedAt` took the first of several cycles at `f91b06b` (`owner.ts:328-330` there); the 35-day scheduled route is NOTES A19 (1) and A23 (2); a receipt kept as evidence writes nothing since A21 (2) (REPORT-v12-g3 M11.4). Not run at `f91b06b`. In the gap the narrowed C10d adds, a receipt that today is recorded as paid is kept as evidence instead: on a dated balance the figure is the same either way (a payment dated on or before the balance is not subtracted, `combine.ts:150-161`), and on a variable bill a false "paid" becomes unpaid at the host's figure (derived).

**S16-P7: supported-inference (not run).** A receipt on a cycle that already holds an accepted payment asks (03's Auto row; `heldPayment`, `owner.ts:349-361`, reached from `owner.ts:533` and `confirmChecks`). So a second accepted payment on a cycle comes from a user's answer or the user's own entry, neither built here.

### Evidence, reach and limits

- **What ran.** Two disposable copies made with `git archive` of `src` and the build files only (no `items/`, `decisions/` or other top-level folder was extracted): `/tmp/t16probe` from `baa5d7c` with `npm ci --ignore-scripts`, and `/tmp/t16before` from `f91b06b` with the same `node_modules` (the lock files are identical). `npx jest` on one probe case added to the copy of `reviewCycle18.test.ts` and on one probe file. Both print and assert no expected value. They call existing functions and `decide`; no candidate for C10c or C10d was built or run. `/home/claude/ep-src` was not written.
- **Reach.** Observed on one fixed monthly bill, one binding, the dates listed. S16-P3 is derived from the whole of the four date functions and covers the class. Not run: host-entry and paired forms at `f91b06b`; non-monthly cadence; any case with `reportedFailures` supplied (Triage 15 and both gates ran those); X38 to X41 at `f91b06b`.
- **Packet coverage.** Read in full: `DISPATCH.md`, `TRIAGE.md`, `CONTEXT.md`, `SOURCE.md`, `CHANGE.md`, `APPROACH.md`, both raises, the three gate responses. Read in the parts that bear on these ids: `DESIGN.md` (1-260, 629-704, 776-843, 959-998), `SCOPE.md` (Triage 4, the Triage 13 direction and C12-1 row and records, Triages 14 and 15 whole), IMPACT-c11-g1 (M02, M03's settle-rule section, discoveries), IMPACT-c11-g3 (M11), IMPACT-c11-g4 (M13.11, M16.1 to M16.4, discoveries), REPORT-v12-g2 (M06), REPORT-v12-g3 (M11.3 to M11.5), VERIFICATION-10 (P36 and the questions not asked). Every other report was searched for `C10c`, `C10d`, as-paid wording, `watchedAt`, `correctionWatchEnd`, `DD-26` and `variableSettlement` and not read further. That is short of a full read of the packet. No research report names C10c or C10d; only the c11 and v12 reports and VERIFICATION-10 are at `baa5d7c`.
- **Not available here.** `S-77.md` and `S-77.inputs.md`; the gates' prototypes and scripts under `/tmp/gate`; the designer's `evidence/v12` scripts. The rows rest on the gate responses as written and on the runs here.
- **Disclosures.** `git log --oneline` on `src/engine/relate.ts` and `owner.ts` and `git show f91b06b:<path>` were run in `/home/claude/ep-src` to read the engine before the repair. `git status` in `/home/claude/s3` was limited to this dispatch's folder and the methods files. No `items/` content or history outside this dispatch was read.
- **Independence.** The packet does not say which model wrote C10c or C10d, so independence from the designer's model cannot be stated from here. This triage revises rows of Triages 14 and 15, which the same runtime model wrote.

### Provenance

```yaml
status: complete
consult_mode: delegated
model: claude-fable-5-2
requested_model: fable
requested_effort: xhigh
model_note: runtime model as reported to this session; the effort setting cannot be confirmed from inside the session
tree:
  - repository: /home/claude/ep-src
    head: "HEAD baa5d7c9a2d40520cb320217923307745d285579"
    uncommitted_paths_read: []
    # clean at start and at return; blobs read: src/engine/owner.ts 646ec8f9, relate.ts 5aa07250, combine.ts 3e996f01,
    # types.ts d2289206, __tests__/reviewCycle18.test.ts c5d3495d, __tests__/fixturesA.ts 3192abc0,
    # context/specs/BillTap-Email-Payment-Detection/03-Decisions-and-scheduling.md 3f7b6dd5,
    # 04-Data-privacy-and-compliance.md a1962928
    # also read at f91b06bc17197723cd85dcfa5470a7666c38262e: src/engine/owner.ts 0f06e7db, relate.ts 803bfb52,
    # combine.ts dd6cca64, __tests__/fixturesA.ts 86963c1e
  - repository: /home/claude/s3
    head: "HEAD 1c1f3c2ec5f22e9bcdebf58673191dac88b4e421"
    uncommitted_paths_read:   # working-tree, uncommitted: the dispatch's in/ folder is untracked
      - path: items/FEAT-001-S3/fix-C18/dispatch/184-architect-triage-16/DISPATCH.md
        sha256: 97c132832ae8f6d3eb71bae5b6f2459872de972a0522c2d2313e0b49b2fd3e64
      - path: items/FEAT-001-S3/fix-C18/dispatch/184-architect-triage-16/in/TRIAGE.md
        sha256: 6548e916ed31cdab82749ec243e0d997308b6b4ecc29c3d9958741762521d3fb
      - path: items/FEAT-001-S3/fix-C18/dispatch/184-architect-triage-16/in/CONTEXT.md
        sha256: f598457fd97e328bf7884aa6e022ebea66c487da98fac73d2f4334224827ac4c
      - path: items/FEAT-001-S3/fix-C18/dispatch/184-architect-triage-16/in/CHANGE.md
        sha256: 344df0241a83f25da8976d3837f6e86dda7e2e5f53771885de518c6ce15f9574
      - path: items/FEAT-001-S3/fix-C18/dispatch/184-architect-triage-16/in/APPROACH.md
        sha256: 78b69ec333e9d94c54ff188a582e6acb7b99fe6fa0581de43e80f1c101597baf
      - path: items/FEAT-001-S3/fix-C18/dispatch/184-architect-triage-16/in/SOURCE.md
        sha256: f60409b13aa338bdcaf9c617a9db1d1b7bc9cc5f471dc34bea017b1b61ceabf6
      - path: items/FEAT-001-S3/fix-C18/dispatch/184-architect-triage-16/in/DESIGN.md
        sha256: 5eca3f566aecd73b4a17550270cb50e1e1e34cab763a8d60f98a5a1a3501ec18
      - path: items/FEAT-001-S3/fix-C18/dispatch/184-architect-triage-16/in/SCOPE.md
        sha256: 8bc49c5cedecb44471225eba6b9f9e5388fdbd240ac62b3496f225d1a76db657
      - path: items/FEAT-001-S3/fix-C18/dispatch/184-architect-triage-16/in/RAISE-C12-1.md
        sha256: e5d98335aee3517c34a3861fb7aa5a8468278541fd43ee7c4c6c2612b0529048
      - path: items/FEAT-001-S3/fix-C18/dispatch/184-architect-triage-16/in/RAISE-X35.md
        sha256: ed9ad83d7fc0cf30d8e1ac610b7c7ff8e85916888e40db2183e156524e0f6c1f
      - path: items/FEAT-001-S3/fix-C18/dispatch/184-architect-triage-16/in/05_GATE-3.md
        sha256: 3668062f489f1628b62a81b2811df8a34e63df8bce33be0939c702803591aa57
      - path: items/FEAT-001-S3/fix-C18/dispatch/184-architect-triage-16/in/05_GATE-5.md
        sha256: e026c81720eccf8c50cfb85106ac2a583ba6b9abda8b41dde5ef535b347e5493
      - path: items/FEAT-001-S3/fix-C18/dispatch/184-architect-triage-16/in/05_GATE-6.md
        sha256: 25e4eb27461bd2b6253176099f231704a76cea2e700358c8f9fa7dac35725144
      - path: items/FEAT-001-S3/fix-C18/dispatch/184-architect-triage-16/in/research/IMPACT-c11-g1.md
        sha256: 29e777edfa277666a6db409351b5930622bdd55a7fbfa14927a96d40e345e818
      - path: items/FEAT-001-S3/fix-C18/dispatch/184-architect-triage-16/in/research/IMPACT-c11-g3.md
        sha256: 2864958b4aec729c63eed3f7578c480caf1f075a2bb54479d9d046c456cc40e2
      - path: items/FEAT-001-S3/fix-C18/dispatch/184-architect-triage-16/in/research/IMPACT-c11-g4.md
        sha256: 6140d8e68de37b3a289d0815412b0ba6c02734016dee0cf3c5211ec84fb91560
      - path: items/FEAT-001-S3/fix-C18/dispatch/184-architect-triage-16/in/research/REPORT-v12-g2.md
        sha256: a84809247af909eab12b9447405c26342409124ff382a24f3b9602ae26ce1ace
      - path: items/FEAT-001-S3/fix-C18/dispatch/184-architect-triage-16/in/research/REPORT-v12-g3.md
        sha256: e6cb3c6b3dec9e743153dfb098774b1867f7a574ca08a3cd3b09fc9a249cf5d4
      - path: items/FEAT-001-S3/fix-C18/dispatch/184-architect-triage-16/in/research/VERIFICATION-10.md
        sha256: eace1c07154da04be671e9c599eae179620fc3f4095a002e9ea19ba86106abba
    # clean at this HEAD: CLAUDE.md, AGENTS.md, methods/agent-os/kit/skills/project-architect/SKILL.md,
    # _shared/scope-triage.md, _shared/fix-design-contract.md, _shared/fix-deep-orchestration.md,
    # _shared/finding-disposition-covenant.md
  - repository: /home/claude/ep-ref   # fixed copies, not a Git repository
    head: "Git unavailable"
    uncommitted_paths_read:
      - path: 08_HANDOFF.md
        sha256: 8d879455896dc7c65c4d17e1f9339bfd7473627a3122a8552c21d2d954c168e1
      - path: S3-DESIGN-NOTES.md
        sha256: 818c7d54a9f043d1ce7e57f312ca27316fd459a8e419f8de5aa8e777ae6fa4f5
# Heads and digests were rechecked before return and had not moved.
```

## Triage 17

### Direction

**Smallest coherent repair.** Take the payment floor out of C10a. The floor is C10a's third step: raise the correction end to the day after the latest payment counted on the cycle (`relate.ts:139-143`; `DESIGN.md:788-790`). Without it, the correction end is the later of the ordinary end and an end worked from the payment's own date and the next due date. That still repairs X27's named case (paid Oct 10, next statement Oct 20, returned Oct 25). C10c then has nothing to read and leaves the change set. C10d stays, with the stored reader's sender condition carried into the same-email reader (185-2). How a window reads the other payments on a cycle becomes X42's whole subject, for every correction and every reader.

Whether to take that form or keep the floor is the owner's, on the one card below. Each form leaves something already promised unmet, so I recommend one and do not hand the choice back as a technical one. Nothing else in this return is the owner's: no other row is `owner` or `settled`.

**One misreading behind C12-1, C10c and gate 7's first element.** The floor treats "the latest payment on the cycle" as a date that is there to read when a correction is decided. It is a fact about other payments, and each of them can have ended, can be recorded later, or can be read only as evidence and never recorded. The repair has answered these one at a time: no settled test (C10a), then ended payments read as paid (C10c). Gate 7 found the two that are left. They have no answer of that kind, because a payment with no record cannot be read at all. The engine decides a correction once (DD-26). So an end that reads other payments can differ by delivery order however it reads them. Only two forms cannot: an end that reads no other payment, and deciding the correction again when a payment is recorded. The second changes DD-26 and is X42's second question.

**The rule at its scope.** This repair owns the statement side of a correction's end: a statement read first never pulls the end below the opening worked from the next due date. X42 owns the payment side: how a window reads the previous cycle's paid mark (03:140), in every reader, for every kind of correction.

**What the runs here show.** One probe file, unchanged, on four trees: `f91b06b` (before the repair), `baa5d7c` (built), a throwaway copy of `baa5d7c` without the floor's four lines, and that copy with `watchedAt` choosing its end as `resolveCorrection` does. One bill; October owes the amount named and is due Oct 15; November is due Nov 15. Payments are $100 of Oct 10 and $50 of Nov 1; returns are payment-dated, $100 effective Nov 2 and $50 effective Nov 3 unless a row says otherwise. Figures are what October still owes, in cents, for the two deliveries or states compared.

| History | `f91b06b` | `baa5d7c` | No floor |
|---|---|---|---|
| C12-1: both payments stored, both returned, either order; October owes 20000, November's statement (Oct 20) stored | 10000, 10000 | 20000, 10000 | 10000, 10000 |
| The same cycle with only the $100 returned, read before or after the $50 payment is recorded | 5000, 5000 | 5000, 15000 | 5000, 5000 |
| The same two returns, with the $50 payment's return read before its receipt, so the receipt is kept as evidence; against the receipt recorded first | 10000, 10000 | 10000, 20000 | 10000, 10000 |
| October owes 15000 and the $50 payment settles it; the $100 return read with the statement not yet stored, or stored | 10000, 0 | 10000, 10000 | 10000, 0 |
| X27's named case: one $100 payment, returned Oct 25; statement not yet stored, or stored | 10000, 0 | 10000, 10000 | 10000, 10000 |
| X35: one receipt and its return of Oct 25, three readings, statement stored | 0, 0, 0 | 10000, 0, 0 | 10000, 0, 0; with one end for the three readers, 10000 in all three |
| October owes 15000, no statement, both returned, either order (X42's defect) | 15000, 5000 | 15000, 5000 | 15000, 5000 |

Read down the last column: without the floor, every row equals `f91b06b` except the two this repair exists for, X27's named case and X35. The built floor repairs the fourth row and makes the first three depend on order, where they did not before. Of the 801 engine tests, the copy without the floor fails three, the S-77 rows `floor-open`, `floor-settled` and `floor-pair`; with one end for the three readers it fails those and `reviewCycle18.test.ts:2530` in mode `same-email`, the exception already declared.

**Corrections to my earlier rows.**
- Triage 13 required "both payments ended, 20000 owed" for C12-1 and rejected "uniform rejection of the accepted S-77 match". Triage 16 kept the floor read as paid and rejected dropping it. Both assumed the floor could be made free of delivery order. Gate 7's element 1 shows it cannot, and the second and third rows above reproduce its two classes on the built engine.
- Triage 16 inferred that what remained was "order against a user's answer or a host change, not between two emails the engine records by itself" (S16-P7, not run). The third row is two emails: a return read before its own receipt leaves no payment record, so the floor never sees that payment.
- Triage 16 said that dropping the floor "reopens X27" on a cycle a later payment settled. That is true (fourth row). It is why the choice goes to the owner and not back to the designer.

**Beyond the listed ids.**
- **An older gap beside 185-2.** In one email, an earlier revision's return dated inside the ordinary watch already makes the current revision's receipt "kept as evidence", while the return itself is decided `R6.no_owner`. Nothing is recorded and nothing is asked. It is the same at `f91b06b` and `baa5d7c` (run here, return dated Oct 24). It is not this repair's. Chip it, P2, beside T-X30; the mechanism 185-2 needs would also serve it, but closing it changes a result this repair does not own.
- **With the floor out, the repair changes nothing where November has no stored statement.** There the correction end equals the ordinary end (derived, S17-P3; observed in the rows above). The claim, the impact research on the revised entry and C18-10aa's generator can all be bounded by that: generate C10a's class with a stored statement, or the generator pins X42's differences.
- **The S-77 supplement** then replaces three more rows (`floor-open`, `floor-settled`, `floor-pair`), derived independently before the tests change, as for the same-email row.
- **Two sentences to correct in APPROACH.md,** from gate 7's notes. "An untied return on an open cycle leaves no record" is true of the engine's own writes; `reportedFailures` is how S6 is to carry it to a later receipt (`types.ts:61-67`), and S6 is unbuilt. And "Outside it" should say that November's statement date is an input to the end, so a statement dated after the due-derived opening can still lengthen a watch by being read first. That is older than the repair and belongs with X42.
- **B2 at S3's close** follows the card: C10a's end and its one function for three readers in either case; the floor and its as-paid reading only if the owner keeps them.

| Item | Disposition | Reason and evidence | Follow-up | decided-by |
|---|---|---|---|---|
| C12-1 | `fix-now` | **Stands: the raise's defect is that delivery order decides, and this repair made it.** Run here, first row above: both orders leave 10000 owed at `f91b06b`, and 20000 or 10000 at `baa5d7c`, with or without November's statement. 03:21 forbids it. No later layer recovers an untied return: its alert is applied and never decided again (DD-26, `08_HANDOFF.md:418-427`; REPORT-v12-g3 M11.5). **New since Triage 16:** gate 7's element 1 and RAISE-185-1. C10c makes these two orders agree only while both payments are stored. With the $50 payment recorded after the $100 return, or read only as evidence, the built engine leaves 5000 or 15000, and 10000 or 20000 (second and third rows). C10c reads nothing there, because no ended record exists for it to read as paid (derived from `CHANGE.md:190`; gate 7 and RAISE-185-1 each report $100 owed in 14 of the 24 orders with C10c and C10d applied). **What I withdraw is Triage 13's figure,** not the obligation. What is owed is that the orders agree. | The design owns it. The figure the orders agree on follows the card. **Floor dropped:** the end for the Oct 10 mark is Oct 25, the later of Oct 24 (the statement's Oct 20 against the 14-day minimum) and Nov 15 less 21 days. The Nov 2 return is past it in every order: the $50 payment ends (or, read only as evidence, is never recorded), the $100 payment stands, 10000 is owed, and the return alerts. With the $100 return effective Oct 25, both end and 20000 is owed in every order. **Floor kept:** 20000 while both payments are stored, and the other orders as the limit the owner accepted. **Proof in either case** covers gate 7's two classes: the other payment recorded after the correction, and read only as evidence, in separate emails and in one. C18-10u to 10y and 10aa are worked again from the rule chosen. This row clears no gate. | architect-recommendation |
| X35 | `fix-now` | **Stands, through C10d, whichever way the floor goes.** Run here, sixth row above: the three readings leave 0, 0, 0 at `f91b06b`, 10000, 0, 0 at `baa5d7c`, and 10000 in all three once `watchedAt` chooses its end as `resolveCorrection` does. A return dated Oct 24 leaves 10000 and one dated Oct 26 leaves 0 in every reading on every tree. Gate 7 found the same on its own prototype (ledger rows 2 and 3), and RAISE-185-1's last two histories agree in every order under both forms of the floor. Nothing new stands against it. | The design owns it. Proof: C18-10z, as Triage 16 said. C18-10z2 rests on an end of Nov 2 that the floor supplied; work it again from the rule chosen. This row clears no gate. | architect-recommendation |
| C10a, its payment floor (RAISE-185-1) | `owner` | **With the floor, order decides, whatever the floor reads.** Second and third rows above, at `baa5d7c`: the same emails leave 5000 or 15000, and 10000 or 20000. At `f91b06b` each pair agreed. Read as paid (C10c), the floor still cannot see a payment recorded later or never recorded. An accepted exception to 03:21 that this repair itself creates narrows R2, and only the owner can accept one. **Without the floor, one case the build repairs is given back.** Fourth row: on a cycle a later payment settled, a Nov 2 return ties when November's statement is not yet stored and does not once it is, at `f91b06b` and on the copy without the floor; the build ties in both. That is X27's class in the one sub-case where the reach came from the paid mark. D-014 says such a payment "is owed whichever order the statement and the failure are read in" (`D-014.md:13-14`), and Triage 4's X27 row sends "a weaker reading of D-014" to its owner. **What the floor is not needed for:** X27's named case (fifth row), every history with no stored statement (identical to `f91b06b`), and 798 of the 801 engine tests. **Not a technical choice,** because each form leaves an explicit commitment unmet in a state supported operations produce, and choosing either on my word would overrule my own rows of Triages 13 and 16. **Not `unreachable`:** the engine's own entry points produce both sides from inputs its types admit; DF-01 covers held data only. **No cheaper layer:** the comparison is inside the engine, and nothing decides an applied alert again. | The decision card below. Recommended: drop the floor. | owner-pending |
| C10c | `owner` | **It exists only to serve the floor, so the same card decides it.** On the evidence since Triage 16 it settles the orders in which the other payment is stored and has ended: gates 5, 6 and 7 each found both orders of two stored returns agreeing, and RAISE-185-1 reports 0 of 12000 generated cases differing against 271 as built. It settles none in which that payment has no record (C12-1's row). No gate faulted how it derives the as-paid state. | No second question: the card's answer applies. **Floor dropped:** C10c leaves `CHANGE.md` and Slice 4. Its as-paid reading goes on file with X42 as the candidate answer to that ticket's first question, with VERIFICATION-10 P34 to P36 as its research. **Floor kept:** Triage 16's narrowed row stands, with gate 7's proof cases and the accepted limit stated beside the guarantee. | owner-pending |
| C10d | `fix-now` | **Stands as Triage 16 narrowed it, with one condition added (185-2).** Gate 7: "C10d fully repairs the single receipt and return" and "The S-77 exception is accurate and properly narrow". What gate 7 found wrong is not the function. It is the guarantee's sentence that neither another payment's end nor whether a receipt is stored moves the end (`DESIGN.md:831`; ledger row 6), which is false while the floor reads stored payments, and the missing sender in the same-email reader (ledger rows 8 and 9). Run here: with one end for the three readers, the only engine test that changes beyond the floor's rows is `reviewCycle18.test.ts:2530`, mode `same-email` (797 of 801 pass). | The design owns it. **Restate the guarantee to the card's answer.** With the floor dropped: for a payment-dated failure or return from the current sender, the three readers use the same due-derived end, a function of the mark, the cadence and the next due date; where the next cycle has a stored statement date, the whole end is the same in all three; with none, the end is the ordinary end, with X42's differences. **Controls that must equal `baa5d7c` in every reading:** sent-dated returns, cancellations, an earlier sender on the stored path, the scheduled route, credits. **With the floor dropped, every result with no stored statement must also equal `f91b06b`.** Changed test: `:2530`, mode `same-email`. This row clears no gate. | architect-recommendation |
| 185-2 (05_GATE-7.md, Missing Element 2) | `fix-now` | **C10d extends a rule to another reader without the condition the first reader holds.** The stored reader gives the correction end only to the current sender (`owner.ts:626-628, 642`) and returns nothing for an earlier one (`owner.ts:697`). The same-email reader takes failures from `emailClaims`, which `candidatesOf` builds from every revision of the bill's bindings and without the revision (`owner.ts:92-97, 308-314`). Run here on the copy with one end for the three readers: an earlier revision's return dated Oct 25 makes the current revision's Oct 10 receipt `R9.kept_as_evidence`, where `baa5d7c` records it (`R9.auto`). The return itself is `R6.no_owner`. So a verified receipt goes unrecorded and unasked on the word of a claim that owns nothing, against 03:133. The owner's instruction covers it: "carry over every condition the original path holds and test the extension's negative cases" (`SOURCE.md:9-13`). **Not `unreachable`:** the engine's input type admits one email with events under two revisions, and nothing in `src` refuses it. **Not `other-layer`:** S6 is unbuilt, so an obligation there protects nothing yet, and the engine holds the revision at the line where it drops it. `reportedFailures` is different: that record has no revision, and B3's obligation on S6 stays the answer there. | The design owns it, inside C10d. Yours to decide how the reader learns the sender; `Candidate.emailClaims` is built in memory on each call, so carrying the revision changes no record. **Proof that would detect failure:** one email with a revision-0 return and a revision-1 receipt, the return dated each side of the ordinary end and of the correction end. Between the two ends the receipt's result must equal its result in the same email without the return (03:133: an earlier sender's claim corrects only its own payments). The same return from revision 1 ties (10000 owed). Inside the ordinary end the present result is pinned under its chip, as C18-10f pins T-X16's. This row clears no gate. | architect-recommendation |
| X42 | `ticket` | **Real, a P1, and not this repair's.** The ordinary end reads the state at the moment a correction is decided, and the engine at `f91b06b` already did: last row above, 15000 or 5000 by order on all three trees; and with October owing 15000 and no statement, the $100 return read before or after the $50 payment is recorded leaves October settled at 0 or owing 10000 on all three trees. No finding of cycle 18, ruling or raise names the ordinary end (Triage 16, S16-P4). Repairing it in one reader makes new differences (gates 5 and 6). Its root is storage and re-decision, which need two answers from the owner. **Counter-case:** a reachable P1 stays in S3's engine. It does, as before the repair, and this row does not put it aside. | Non-goals, with the ticket below filed in `CHIPS.md`. In this workspace it becomes a bug item for the queue pass, where a reachable P1 inside the module's scope is queued and only the owner puts it aside. | architect-recommendation |

For the owner at this stop. Settled without the owner in this triage: none. One card. X42's two questions travel with its ticket and block nothing here.

## Decision card

**FEAT-001-S3 · fix-C18 · C10a's payment floor**

**Stage: repair design, re-entry 3 (C12-1) — stopped at the re-gate limit, 6 of 6. NOT READY**

**Status: Decision needed**

When a return notice carries no confirmation number, BillTap ties it to a payment by amount only inside a window after that payment. This repair made the next statement unable to shorten that window, which D-014 needs. It also stretched the window to the day after the latest payment on the same cycle. That second step is the payment floor, and it is the element gate 7 marked blocking. With it, the same emails read in a different order can leave different amounts owed, and no way of reading the other payments removes that, because a payment not yet recorded cannot be read.

Example: October owes $200. $100 paid Oct 10, $50 paid Nov 1. The $100 is returned Nov 2 and the $50 on Nov 3.

- **Drop:** the window uses only the payment's own date and the next due date. The Nov 2 return is past it, so BillTap alerts and October shows $100 owed, in every reading order, as before this repair. The case D-014 was written for (returned Oct 25) still ties in every reading run. Given back: on a cycle a later payment settled, a statement read first still stops that Nov 2 return from tying, as before this repair. That gap goes to X42, the open P1 ticket on how windows read other payments. Three S-77 test rows are withdrawn with the floor.
- **Keep,** reading ended payments as paid: the Nov 2 return ties when the $50 payment was already recorded, and October shows $200. It does not tie when that payment was recorded later, or when its receipt was read after its own return: $200 in 10 reading orders and $100 in 14, by gate 7's count and the coordinator's. You would be accepting, as a recorded limit of this repair, an exception to "arrival order never decides what happened to the money" (03:21) that the repair itself creates.

Either answer needs more re-gates and assignments to finish; the stop report gives the counters.

**If you do nothing:** the run stays stopped and S3 stays open. The built code (`baa5d7c`) keeps both defects this re-entry is for: two returns that leave $200 or $100 owed by reading order (C12-1), and a receipt and its return that leave $100 or $0 owed by reading order (X35).

[Design, this dispatch's copy](/home/claude/s3/items/FEAT-001-S3/fix-C18/dispatch/186-architect-stop-14/in/DESIGN.md) · [Details](/home/claude/s3/items/FEAT-001-S3/fix-C18/dispatch/186-architect-stop-14/out/SCOPE.md)

**Recommended: Drop — it is the only form that adds no dependence on reading order, it keeps the case D-014 names, and it removes the mechanism behind C12-1 and the last gate return.**

**Drop** · **Keep** · **Review**

### Drafted ticket, X42

**A watch's end is read from the state at the moment a correction is decided.** `watchEndsFor` takes the next window's opening from the next cycle's stored statement date, or else from the previous cycle's current `settled` state and counted payments (`relate.ts:80-96, 114-118`). A correction is decided once (DD-26). So the same verified emails can leave a returned payment counted or ended by reading order:

- (a) Another payment on the cycle ended, or the cycle stopped being settled, before the correction is read. Triage 16's runs; here, October owing 15000 with no statement: 15000 or 5000.
- (b) The payment that would lengthen the window is recorded after the correction, or is read only as evidence and never recorded. Here, October owing 15000 with no statement: settled at 0 or 10000 owed in the first case, 5000 or 15000 in the second.
- (c) The receipt of the corrected payment itself is not yet stored, so the end lacks that receipt's own settling effect (Triage 16, S16-P1).
- (d) A statement for the next cycle read before the correction removes the paid-mark term. Here: 10000 owed, or settled at 0. The built floor repairs this for stored payments; with the floor dropped it is as at `f91b06b`.
- (e) A statement dated after the due-derived opening lengthens a watch, so reading it before or after a correction can differ (derived from `relate.ts:81-82`; gate 7's second note).

It applies to every correction on the ordinary end: returns dated only by when they were sent, cancellations of accepted payments, an earlier sender's corrections, and, with the floor dropped, payment-dated returns wherever the ordinary end is the later one (RAISE-185-1: 216 of 12000 generated cases with stored payments and no next statement). Severity P1: a false "paid" after a verified return. Reachable by supported operations; no saved decision holds it (DF-01, 2026-12-07). Older than fix-C18: the same end states at `f91b06b`. Owners: S3's engine, with S6.

Two questions for the owner before its design. First, is a window read from payments as they were paid? C10c's reading is on file as the candidate, and it answers (a) only. Second, may a verified correction that tied to nothing be decided again when a payment is recorded? DD-26 says an applied alert never is, and (b) needs it. Direction: decide the correction against a state that holds the payment, once, for this ticket and X38 to X41. Cases: C18-10w; the sent-dated and cancelled rows of 10x, 10z2 and 10z3; the runs in this triage's evidence folder.

### Decision records

**C12-1.** Keep C12-1 in Slice 4 as owed: the raise's two deliveries, and gate 7's two further classes, give one result. Rule and scope: on C10a's end, no delivery order of the same verified corrections and receipts changes the money · rationale: order-free at `f91b06b` and order-dependent at `baa5d7c`, so the repair made it; 03:21; no later layer decides an untied return again · alternatives rejected: Triage 13's fixed figure of 20000 (it rests on a floor that cannot be made free of order); a ticket (the repair's own regression) · decided-by: architect-recommendation · premises: [S13-P1, S16-P2, S17-P1, S17-P4].

**X35.** Keep X35 in Slice 4, repaired by C10d, as Triages 15 and 16 recorded · rationale: unchanged, and confirmed on a copy with one end for the three readers · alternatives rejected: as Triage 15 · decided-by: architect-recommendation · premises: [S15-P1, S15-P2, S15-P3, S17-P6].

**The payment floor, and C10c with it.** Put to the owner: drop C10a's payment floor (recommended), or keep it read as paid with the remaining order dependence accepted as this repair's recorded limit. Rule and scope if dropped: C10a's end reads no other payment; the paid-mark term of a window is X42's · rationale: with the floor, order decides in two classes no reading reaches; without it, the engine equals `f91b06b` except in the two cases this repair exists for, and one sub-case of X27's class is given back; each form leaves an explicit commitment unmet (03:21 newly, or D-014's order clause in the paid-mark sub-case as before the repair) · alternatives rejected: handing it back as a technical choice (Triage 4's X27 row sends a weaker reading of D-014 to its owner, an accepted exception to 03:21 is a narrowing, and either would overrule Triages 13 and 16 on my own word); the floor behind a settled test (derived, not run: it equals the ordinary end without a statement, so it would carry X42's dependence into histories with a stored statement, where `f91b06b` had none); deciding the correction again inside this repair (changes DD-26; X42's second question); `unreachable` (supported operations produce both sides) · decided-by: owner-pending · premises: [S17-P1, S17-P2, S17-P3, S17-P4, S17-P5, S17-P8].

**C10d and 185-2.** Keep C10d in Slice 4 as narrowed, and carry the stored reader's sender condition into the same-email reader. Rule and scope: a failure reaches a payment by one end whether the payment is stored or read from a receipt, and an earlier sender's claim never moves another sender's receipt further than it does today; it covers `resolveCorrection`, `namesReceived` and the reported-failure branch of `resolveReceived` · rationale: A23 (3), 03:133, and the owner's instruction on extending a rule; the extension without the condition widens a silent drop of a verified receipt · alternatives rejected: an S6 obligation for the same-email case (unbuilt, and the engine holds the fact); `unreachable` (the input type admits it); closing the older gap inside the ordinary watch here (a result this repair does not own; chipped) · decided-by: architect-recommendation · premises: [S15-P3, S16-P5, S17-P6, S17-P7].

**X42.** Ticket X42, with the text above · rationale: the same end states at `f91b06b`; no finding, ruling or raise names the ordinary end; its root needs two owner answers · alternatives rejected: `fix-now` (Triage 14's width, withdrawn in Triage 16 on gates 5 and 6); `unreachable` (supported operations produce it); `owner` now (its questions block nothing in this repair, and the queue pass raises them with the bug item) · decided-by: architect-recommendation · premises: [S16-P2, S16-P4, S17-P1, S17-P5].

### Premises

**S17-P1: verified (observed, run at two revisions).** Probe rows A1, A2 and A3. At `f91b06b`, with November's statement stored: A1 leaves 10000 in both orders (20000 cycle) and 5000 in both (15000 cycle); A2 leaves 5000 in both, and settled at 0 in both; A3 leaves 10000 in both, and 5000 in both. At `baa5d7c`: A1 20000 or 10000, and 15000 or 5000; A2 5000 or 15000, and settled at 0 or 10000 owed; A3 10000 or 20000, and 5000 or 15000, the receipt decided `R9.kept_as_evidence` with no attempt stored. With no statement stored, the 20000 cycle shows the same splits at `baa5d7c` and none at `f91b06b`; the 15000 cycle differs by order at both (A1 15000 or 5000; A2 settled at 0, or 10000; A3 5000 or 15000).

**S17-P2: verified (observed, run on a throwaway copy).** With `relate.ts:140-143` removed and nothing else changed, every probe row equals `f91b06b` except the Oct 25 return with the statement stored (rows C and X, receipt first), which ties. `npx jest src/engine`: 798 of 801 pass; the three failures are `floor-open`, `floor-settled` and `floor-pair` (`reviewCycle18.test.ts:2444-2453`). Unchanged `baa5d7c`: 801 of 801.

**S17-P3: verified (source; derived for the class).** Without the loop, `correctionWatchEnd` returns the later of `boundedWatchEnd(mark, windowOpens(next))` and `boundedWatchEnd(mark, provisionalOpening(next))` (`relate.ts:127-146`). The second term reads the mark, the cadence and the next due date. With no statement date on the next cycle, `windowOpens` starts from the same provisional opening and only raises it (`relate.ts:83-95`), so the first term is never earlier and the end is the ordinary end. With a statement date, `windowOpens` returns it and reads no payment (`relate.ts:81-82`). IMPACT-c11-g1 M02 gives the same formulas.

**S17-P4: derived from the change text; counts reported, not run here.** C10c's as-paid state changes only attempts with lifecycle `failed` or `cancelled`, their last-held reversed allocations, and `failed` overlays (`CHANGE.md:190`). In A2's first order the $50 payment is not in the state when the return is decided; in A3 it never is. So the as-paid state equals the current state there. Gate 7 (its own prototype) and RAISE-185-1 (the coordinator's) each report $200 in 10 orders and $100 in 14 for the first history. No C10c candidate was built here.

**S17-P5: verified (observed, run).** Probe row B: October owes 15000 and both payments are stored. A $100 return effective Nov 2 with November's statement not stored ties on all four trees (10000 owed). With it stored, it ties at `baa5d7c` only; at `f91b06b` and without the floor the cycle stays settled at 0 and the return alerts. Effective Nov 3 it ties nowhere.

**S17-P6: verified (observed, run on a throwaway copy).** With `watchedAt` taking the correction claim and choosing `correctionWatchEnd` for a payment-dated `failed` or `returned` claim (no sender condition, because that reader holds no sender; `CHANGE.md:200-202`): row X leaves 10000 in all three readings for Oct 25, and the Oct 24 and Oct 26 controls are unchanged. `npx jest src/engine`: 797 of 801, adding `:2530` mode `same-email`. Row E: a revision-0 return dated Oct 25 with a revision-1 receipt gives `R6.no_owner` and `R9.kept_as_evidence`, 10000 owed, nothing stored; unchanged `baa5d7c` gives `R6.no_owner` and `R9.auto`.

**S17-P7: verified (source and run).** `candidatesOf` sets `earlier` from the interpretation's revision (`owner.ts:92`) and builds `emailClaims` from other events' interpretations of any binding on the bill, with no revision kept (`owner.ts:93-97`). `reportedFailuresOf` reads them (`owner.ts:311`). Row E, return dated Oct 24: `R6.no_owner` and `R9.kept_as_evidence` at `f91b06b` and `baa5d7c` alike.

**S17-P8: verified authority.** 03:21, 03:133, 03:140, 03:155, 03:157 and rule 6 with the Alert and Reconcile rows (03:46-53, 66, 69); NOTES windows and A23 (3) (`S3-DESIGN-NOTES.md:266-269, 666-668`); `D-014.md:10-17`; DD-26 (`08_HANDOFF.md:418-427`); the owner's instruction (`SOURCE.md:9-13`) and his words on design gaps (`SOURCE.md:304`); Triage 4's and Triage 10's X27 rows (`SCOPE.md:464, 930`). No ruling in `SOURCE.md` names the floor. No permitted text describes a correction end or says which state a watch is read from (IMPACT-c11-g4 M16.1). An owner ruling that already chose between 03:21 and the floor would make the card unnecessary; none was found.

### Evidence, reach and limits

- **What ran.** Four throwaway trees under `/tmp/t17`: `cur` (`git archive HEAD` of `src`, `scripts` and the build files from `/home/claude/ep-src`, then `npm ci --ignore-scripts`), `old` (`git archive f91b06b` of `src` and the build files; the lock files are identical, and it uses the same `node_modules`), `f0` (`cur` without `relate.ts:140-143`), `f0d` (`f0` with `watchedAt` changed as S17-P6 says). One probe file, `npx jest src/probe/t17.test.ts`, on each; it prints and asserts no expected value. `npx jest src/engine` on `cur`, `f0` and `f0d`. Sources, diffs and raw outputs are in `out/evidence/`. The two changed copies are evidence of what the stated rules produce, not proposed code. `/home/claude/ep-src` was not written.
- **Reach.** Observed on one fixed monthly bill, one binding, email payments, the dates listed. A stored statement is supplied as cycle state, as S-77 does, not read as an email. A payment "recorded" after an asking receipt is a stored attempt added to the state, because no handler for a card answer exists. S17-P3 is derived from the whole of the date functions and covers the class. Not run: host-entry and paired forms; non-monthly cadence; the 24-order and 12000-case sweeps (reported by gate 7 and the coordinator); any C10c candidate; the store, records and scripts suites.
- **Packet coverage.** Read in full: `DISPATCH.md`, `TRIAGE.md`, `CONTEXT.md`, `SOURCE.md`, `CHANGE.md`, `APPROACH.md`, the three raises, the three gate responses. Read in the parts that bear on these ids: `DESIGN.md` (1-262, 630-709, 777-838, 952-991), `SCOPE.md` (Triage 4's direction and its X27 row, its other rows in part; Triage 10's X27 row; Triage 13's direction and table, Triages 14, 15 and 16 through their records), IMPACT-c11-g1 (M02, M03 from S13 on, discoveries), IMPACT-c11-g4 (M16.1 to M16.4, discoveries, limits), REPORT-v12-g3 (M11.4 to M11.7), VERIFICATION-10 (P36). Every other report was searched for `correctionWatchEnd`, floor wording and `emailClaims`, and not read further. That is short of a full read of the packet. No research report weighs an end without the floor. Gate 7 and RAISE-185-1 are the only sources for it, beside one line in Triage 16 that rejected it unrun.
- **Not available here.** `S-77.md` and `S-77.inputs.md`; gate 7's prototype and sweeps; the coordinator's `evidence/v12/arrival-orders.cjs`. The rows rest on those results as reported and on the runs here.
- **Disclosures.** Listing the dispatch folder showed the names of other dispatch folders, and listing `/tmp` showed the names of earlier scratch folders; none was opened. In `/home/claude/ep-src`: `git cat-file -t`, `git log --oneline` on `relate.ts`, `git archive` and `git rev-parse`. In `/home/claude/s3`: `git rev-parse HEAD`, a `git status` limited to this dispatch and the methods files, and at the final recheck one `git status` that was not limited and listed the names of twenty untracked files under `items/`; none was opened. No `items/` content outside this dispatch was read.
- **Independence.** The packet does not say which model wrote C10c or C10d, so independence from the designer's model cannot be stated from here. This triage revises rows of Triages 13, 14 and 16, which the same runtime model wrote.

### Provenance

```yaml
status: complete
consult_mode: delegated
model: claude-fable-5-2
requested_model: fable
requested_effort: xhigh
model_note: runtime model as reported to this session; the effort setting cannot be confirmed from inside the session
tree:
  - repository: /home/claude/ep-src
    head: "HEAD baa5d7c9a2d40520cb320217923307745d285579"
    uncommitted_paths_read: []
    # clean at start and at return; blobs read: src/engine/relate.ts 5aa07250, owner.ts 646ec8f9, combine.ts 3e996f01,
    # rules.ts d8e489c1, types.ts d2289206, __tests__/reviewCycle18.test.ts c5d3495d, __tests__/fixturesA.ts 3192abc0,
    # context/specs/BillTap-Email-Payment-Detection/03-Decisions-and-scheduling.md 3f7b6dd5
    # also read by git archive only: src at f91b06bc17197723cd85dcfa5470a7666c38262e
  - repository: /home/claude/s3
    head: "HEAD 946b38d3cc1f19e0cfc1090c5fa47456ca7b7f54"
    uncommitted_paths_read:   # working-tree, uncommitted: the dispatch's in/ folder is untracked
      - path: items/FEAT-001-S3/fix-C18/dispatch/186-architect-stop-14/in/TRIAGE.md
        sha256: b78b5ffcacea7a7c575a98c382b3d5e58f235d842e1f3b8b7cbd6b86e566b21e
      - path: items/FEAT-001-S3/fix-C18/dispatch/186-architect-stop-14/in/CONTEXT.md
        sha256: f598457fd97e328bf7884aa6e022ebea66c487da98fac73d2f4334224827ac4c
      - path: items/FEAT-001-S3/fix-C18/dispatch/186-architect-stop-14/in/SOURCE.md
        sha256: f60409b13aa338bdcaf9c617a9db1d1b7bc9cc5f471dc34bea017b1b61ceabf6
      - path: items/FEAT-001-S3/fix-C18/dispatch/186-architect-stop-14/in/CHANGE.md
        sha256: 8c4462b14fe187c2f30f64317f8df605996f9dfb870a63cc20de33fb6bcb3f2c
      - path: items/FEAT-001-S3/fix-C18/dispatch/186-architect-stop-14/in/APPROACH.md
        sha256: 96d4497dfedc20aea8dbf58b8d17e72e6dfdc0ed34cf98d99467fac1dbac5ec7
      - path: items/FEAT-001-S3/fix-C18/dispatch/186-architect-stop-14/in/DESIGN.md
        sha256: 779d894585454518c06bf49b1f18cd0d15ad8424e2d850c1c97109e779f48fb6
      - path: items/FEAT-001-S3/fix-C18/dispatch/186-architect-stop-14/in/SCOPE.md
        sha256: f93473161fdc58b25a08018e04dfc0ca37d3bb4b5598edac3adc437a99ab41e1
      - path: items/FEAT-001-S3/fix-C18/dispatch/186-architect-stop-14/in/05_GATE-5.md
        sha256: e026c81720eccf8c50cfb85106ac2a583ba6b9abda8b41dde5ef535b347e5493
      - path: items/FEAT-001-S3/fix-C18/dispatch/186-architect-stop-14/in/05_GATE-6.md
        sha256: 25e4eb27461bd2b6253176099f231704a76cea2e700358c8f9fa7dac35725144
      - path: items/FEAT-001-S3/fix-C18/dispatch/186-architect-stop-14/in/05_GATE-7.md
        sha256: e1d0adb3f7698d24e7a154df299dd41d968f36b2044636f42d8b420f81ae16bf
      - path: items/FEAT-001-S3/fix-C18/dispatch/186-architect-stop-14/in/RAISE-185-1.md
        sha256: d77bbb3e900e4db74190ff9d7afefcdd070f075725a21ccc3c889d75330d9381
      - path: items/FEAT-001-S3/fix-C18/dispatch/186-architect-stop-14/in/RAISE-C12-1.md
        sha256: e5d98335aee3517c34a3861fb7aa5a8468278541fd43ee7c4c6c2612b0529048
      - path: items/FEAT-001-S3/fix-C18/dispatch/186-architect-stop-14/in/RAISE-X35.md
        sha256: ed9ad83d7fc0cf30d8e1ac610b7c7ff8e85916888e40db2183e156524e0f6c1f
      - path: items/FEAT-001-S3/fix-C18/dispatch/186-architect-stop-14/in/research/IMPACT-c11-g1.md
        sha256: 29e777edfa277666a6db409351b5930622bdd55a7fbfa14927a96d40e345e818
      - path: items/FEAT-001-S3/fix-C18/dispatch/186-architect-stop-14/in/research/IMPACT-c11-g4.md
        sha256: 6140d8e68de37b3a289d0815412b0ba6c02734016dee0cf3c5211ec84fb91560
      - path: items/FEAT-001-S3/fix-C18/dispatch/186-architect-stop-14/in/research/REPORT-v12-g3.md
        sha256: e6cb3c6b3dec9e743153dfb098774b1867f7a574ca08a3cd3b09fc9a249cf5d4
      - path: items/FEAT-001-S3/fix-C18/dispatch/186-architect-stop-14/in/research/VERIFICATION-10.md
        sha256: eace1c07154da04be671e9c599eae179620fc3f4095a002e9ea19ba86106abba
    # read at this HEAD, tracked and unmodified: items/FEAT-001-S3/fix-C18/dispatch/186-architect-stop-14/DISPATCH.md
    # (sha256 07e485a06d5207ec9a1e7daa35b734d759542bfc0c4bdcbf5578cc50345437d4); methods/agent-os/kit/skills/
    # project-architect/SKILL.md, _shared/scope-triage.md, _shared/fix-design-contract.md, _shared/fix-deep-orchestration.md,
    # _shared/finding-disposition-covenant.md, and kit/templates/decision-card.md
  - repository: /home/claude/ep-ref   # fixed copies, not a Git repository
    head: "Git unavailable"
    uncommitted_paths_read:
      - path: 08_HANDOFF.md
        sha256: 8d879455896dc7c65c4d17e1f9339bfd7473627a3122a8552c21d2d954c168e1
      - path: S3-DESIGN-NOTES.md
        sha256: 818c7d54a9f043d1ce7e57f312ca27316fd459a8e419f8de5aa8e777ae6fa4f5
      - path: D-014.md
        sha256: 38d711df74d91b3b7aafc14250c47435afd6ed96db34d84886c5925996733513
# Heads and digests were rechecked before return and had not moved.
```

## Triage 18

### Direction, Triage 18

**Smallest coherent repair.** It is the one now in the candidate: C10a-2 and C10d, with related events stored whole. Nothing should be added to its mechanism and nothing in it can be dropped. Taking C10d out would leave X35, a difference this repair made. What gate 191 left open is one seam sentence, and its text is already folded. I built the candidate in a disposable copy, and it gave the result the design states in every case I ran. It is specified, not built: `baa5d7c` still has C12-1 and X35.

**One concern behind the last three gate returns.** Each found a fact that a test relies on and the seam did not carry exactly: the sender (185-2), another event's other readings (190-1), which failures are supplied (191-M1). So read the known-failures sentence once more for exactness before the next gate. I found four points in it, and the next gate could return on any of them:

1. **B3 states the obligation twice, and the two differ.** `DESIGN.md:234` says "exactly the set C10d states". `DESIGN.md:239-240`, in the same paragraph, still says "verified failures tied to no known payment". That older set also admits a sender on probation and an event naming two bills. Delete the older clause and keep "in any order".
2. **"That bill's current sender" does not say when.** `ReportedFailure` carries no revision (`types.ts:71-75`), so the engine cannot check. Run here: a return is read while its sender is current, the user moves the bill to a new sender, and the new sender's receipt is then read. October owes 10000. Receipt first, it owes 0, because the old sender's return is then `R6.no_owner`. By 03:133 and the rule 185-2 set, I would add "and is still that bill's current sender when the failure is supplied".
3. **The set has a second reader.** `scheduledFacts` also reads it (`decide.ts:348-350`; IMPACT-c12-g2 M08), and gate 191 tried the set on receipts only. Its remark that a return on probation "changes nothing" does not hold there. Run here: a verified cancellation from a sender on probation, or one naming two bills, read before the scheduled notice gives `R8.notice` under today's comment and `R8.pending` under the new set. I would keep one set. The notice then gets the result it gets when read first, and Review and Reconcile change nothing until answered (03:69-70). But say so, and pin one row.
4. **The unsigned receipt (gate 191's N1).** See the C10d row. "Both leave $100 owed" is true only until the user answers.

**The rule at its scope.** For a payment-dated failure or return from the current sender, one end, which reads no other payment, serves every reader that ties it to a payment by amount. Within one email, a claim explains another only when BillTap would act on both. A failure already decided in its own email has raised its own alert, so the second rule has nothing to protect there.

**X42 is wider than the recheck.** `APPROACH.md:92` assigns five limits to X42, and the step shown to the owner is "deciding a return again when another payment is recorded". I imitated that by deciding each untied return once more after the last email. It settles two of the five:

| Limit (what October owes, unless said) | Read once | Untied returns decided again |
|---|---|---|
| October 15000, no statement, $100 returned Nov 2 | 10000 in 2 orders, 0 in 4 | 10000 in all 6 |
| 190-2: the $80 receipt's cycle (November owes) | 8000 in 5, 0 in 1 | 8000 in all 6 |
| October 15000, no statement, both returned | 15000 in 2, 5000 in 22 | unchanged |
| C12-1's example, statement stored (true figure 20000) | 10000 in all 24 | unchanged |
| D-014's case with the receipt unread (191-N2) | 10000 in 2, 0 in 4 | unchanged |

The third and fourth also need X42's first question, how a window reads other payments. The fifth needs X40, the add-back for a payment kept only as evidence. Both of those are derived, not run. State X42's release condition as these results, not as the recheck. This blocks nothing in this repair.

**For the owner at this stop.**
- Settled without the owner in this triage: none. No row is `owner`, so there is no decision card.
- The stop itself is the owner's to answer: the re-gates are spent, 8 of 8, and the candidate needs one more. Every open row is either already folded or a ticket, so less scope would not avoid it. If the limit is raised, I suggest sizing it for all the steps left (this gate, the closing review, the S-71/S-77 supplement and its review, the build). The re-gate's subject can be the known-failures sentence and the edits above. The packet does not hold the budget record, so the counters are the stop report's.
- The recheck alone does not close X42's list (table above). The owner should hear that, because DC-8's release condition was put to them as the recheck.
- X43's "before release" is the design's proposal. DC-8 names only X42.

| Item | Disposition | Reason and evidence | Follow-up | decided-by |
|---|---|---|---|---|
| C12-1 | `fix-now` | **Stands. The candidate answers it.** 03:21 requires that delivery order not decide, and this repair made it decide. Run here, all 24 orders of two receipts and two returns: `f91b06b` leaves 10000 in 24; `baa5d7c` 20000 in 2 and 10000 in 22; the candidate 10000 in 24. With the $100 returned Oct 25 instead: 10000 in 24; 20000 in 12 and 10000 in 12; 20000 in 24. With only the $100 returned, the candidate leaves 5000 in all 6 (Nov 2) or 15000 in all 6 (Oct 25). **Counter-case:** the agreed 10000 is not the true 20000. The owner was shown that and chose it (DC-8); it is X42's. | The design owns it through C10a-2. Proof: C18-10u, 10u2, 10v, 10x, 10y, 10aa. Owed until built. This row clears no gate. | architect-recommendation |
| X35 | `fix-now` | **Stands, through C10d.** NOTES A23 (3) and 03:21. Run here, one receipt and its return of Oct 25 (receipt first, return first, one email): 0, 0, 0 at `f91b06b`; 10000, 0, 0 at `baa5d7c`; 10000 in all three on the candidate. Oct 20 and 24 give 10000, and Oct 26 gives 0, in every reading on every tree. | The design owns it. Proof: C18-10z, 10z2. The return-first reading is available only once S6 supplies `reportedFailures`. Owed until built. This row clears no gate. | architect-recommendation |
| C10a-2 | `fix-now` | **The owner chose it (DC-8, 2026-12-23), and it is all C12-1 needs.** Without the floor the end reads the mark, the cadence, the next due date and the next statement date (`relate.ts:127-146`; IMPACT-c12-g1 M01). D-014's named case, with the payment stored, leaves 10000 with the statement read before or after the return. On the candidate 9 of 801 engine tests fail, exactly those the design declares: three floor rows and `same-email` in S-77, and five modes of S-71. **Counter-case:** on a cycle a later payment settled, a Nov 2 return again misses once November's statement is stored. That is as before the repair, was stated to the owner as the price, and is X42's. | The design owns it. The S-77 supplement is derived and reviewed before its tests change. Owed until built. This row clears no gate. | existing-decision(DC-8, `SOURCE.md`, 2026-12-23) |
| C10d | `fix-now` | **Stands as written, with one condition I would relax.** It repairs X35 and carries over the stored reader's conditions, as the owner's instruction on extending a rule asks. The both-claims test is needed within one email (185-2 row; gate 191 rows 6 and 7). **The receipt read after a known failure is different.** `APPROACH.md:68-69` and `DESIGN.md:841` require that receipt to be acted on too, so an unsigned one asks. Run here, unsigned receipt of Oct 10, return of Oct 25, the user taps Record when asked: receipt first leaves 10000, return first leaves 0. At `f91b06b` both leave 0, so this too is a difference the repair makes. For a return of Oct 20 the engine already keeps the unsigned receipt as evidence, and both orders leave 10000. | The design owns it. **Yours to decide.** I recommend that a known failure tie the receipt whatever the receipt's signature, keeping the both-claims test for one email. In a copy with only that change, both orders leave 10000 and the same nine tests fail, no others. Nothing is silenced, because the return has already alerted. The cost is a question not asked about an unsigned receipt, as inside the ordinary end today. C18-10z3 (11) would then expect evidence. If you keep "asks", list the difference with X42, whose recheck would reach it. Proof: 10z, 10z2, 10z3. This row clears no gate. | architect-recommendation |
| 185-2 (05_GATE-7.md, Missing Element 2) | `fix-now` | **Stands, and the candidate answers it.** 03:133: an earlier sender corrects only its own payments. Run here, one email with an earlier revision's return of Oct 25 and a current receipt: the receipt is `R9.auto`, as at `baa5d7c`. With the return dated Oct 24 it is still `R9.kept_as_evidence`, the same at `f91b06b`; that part is X43. **Counter-case:** the same shape through the stored list, after the user moves the bill to a new sender (Direction, point 2). The set's wording must close it, because the engine cannot. | The design owns it. Proof: C18-10z3 (1) to (4). Owed until built. This row clears no gate. | architect-recommendation |
| 190-1 (05_GATE-8.md, Missing Element 1) | `fix-now` | **Stands, and storing related events whole answers it.** The replay promise (04:204-208) and principle 3. Run here with gate 190's two-bill emails: with `contextOf` as built, the return beside a two-bill receipt and the receipt beside a two-bill return each replay to another result. With whole events both replay, as does every other decision in my candidate runs. **Not `unreachable`:** DF-01 (2026-12-07) covers stored decisions, not the producer. | The design owns it. Proof: C18-10z3 (5) and 11h, and the S-71 change in the same supplement. For the builder: match claims by the focal event's own objects (gate 191, N3; already at `DESIGN.md:842`). Owed until built. This row clears no gate. | architect-recommendation |
| 190-2 (05_GATE-8.md, Missing Element 2) | `ticket` | **The wrong sentence is corrected; the behavior is older.** The guarantee now speaks of a given mark on a given cycle, and 10aa (2) generates only cycles the two receipts do not settle. Run here, gate 190's example leaves November owing 8000 in five orders and 0 in one at `f91b06b`, at `baa5d7c` and on the candidate alike. **Counter-case:** a returned payment reads as paid in that one order. It does, as before the repair; deciding the return again brings all six to 8000. | Add to X42 as case (f): a receipt not yet recorded takes the cycle its date is assigned to, and another payment can change that cycle, so the correction's end changes with it. Acceptance: November owes 8000 in all six orders. Severity P1, as X42. | architect-recommendation |
| 191-M1 (05_GATE-9.md) | `fix-now` | **Owed: C10d reads this input, and an inexact set lets a returned payment read as paid.** I ran both of the gate's cases for returns of Oct 20 and Oct 25. Leaving out spam, or leaving out `R6.same_email`, gives 0 owed when the return is read first. The set now written gives 10000 in both orders. 03:42 and 02:142 let a verified return from spam count. **Not `other-layer`:** S6 must supply the set, but S6 is unbuilt and the sentence is this design's. **Not only wording:** three points still leave it inexact (Direction, 1 to 3). | The design owns the sentence, in `APPROACH.md`, `DESIGN.md` (B3 and C10d) and the comment at `types.ts:61-67`. Its text is folded. Also: delete the older clause at `DESIGN.md:239-240`; say when the sender must be current; name the scheduled notice as the set's second reader and pin one row for it. Yours to decide how; my recommendations are in Direction. Acceptance rows for S6: 10z3 (9) and (10). This row clears no gate. | architect-recommendation |
| 191-N2 (05_GATE-9.md) | `ticket` | **Real, and older in the orders that stay wrong.** Receipt of Oct 10, $0.00 past due of Oct 20, return of Oct 25, all unread at the start: 0 in all six orders at `f91b06b`; 10000 in the two receipt-first orders and 0 in the other four on the candidate. The repair fixed two and broke none. In three of the four the receipt is kept as evidence, so no payment exists to add back. In the fourth the statement has closed October, and the receipt's question names November. **Counter-case:** D-014 says such a payment "is owed whichever order the statement and the failure are read in". Its ruling was made on a payment already on record, and that case holds in both orders. This is a reading of its purpose. If the owner means unread receipts too, this row becomes `fix-now`. | **X42 as described does not reach it** (Direction, table): no payment is recorded, so nothing triggers the recheck, and deciding the return again changes nothing. File it as X42's case (g), and bring X40's add-back into X42's scope for it. Acceptance: October owes 10000 in all six orders. Severity P1: a false "paid" after a verified return. Correct `APPROACH.md:92` to say the case needs X42 with X40. | architect-recommendation |
| X42 | `ticket` | **Real, a P1, and placed by the owner:** the next piece after this repair, required before release (DC-8). Not this repair's: with no statement stored, two returns leave 15000 in 2 orders and 5000 in 22, and one return of Nov 2 leaves 10000 in 2 and 0 in 4, the same on every tree run, `f91b06b` included. **Counter-case:** a reachable P1 stays in S3's engine. It does, and the release condition holds it. | Triage 17's ticket stands, with these changes. Payment-dated returns are in its scope wherever the ordinary end is the later one. Add cases (f) and (g). Record its second question as answered in direction by DC-8 (a return may be decided again; its design amends DD-26). Its first question, how a window reads other payments, is still open for the owner and is needed for two of the five limits. Acceptance is the results in Direction's table, not the presence of a recheck. | existing-decision(DC-8, `SOURCE.md`, 2026-12-23) |
| X43 | `ticket` | **Real, older, and not widened.** Run here, one email with a return of Oct 25 and a late copy (Sep 24) of a recorded payment's receipt, no statement stored: `R6.same_email`, no alert, the payment still counted. The same return alone alerts. Identical at `f91b06b`, `baa5d7c` and the candidate. The earlier sender's return of Oct 24 also silences a current receipt on all three. **Counter-case:** C10d's test for claims acted on would serve here, so why not now? Because it changes results inside the ordinary end that this repair does not own and no finding, ruling or raise names, and it would reopen research on a candidate that has settled. | Non-goals, and a ticket in `CHIPS.md`. **Drafted text:** in one email, a claim BillTap would not act on, or one that belongs to a recorded payment, still explains another claim inside the ordinary end. A real return can lose its alert, or a real receipt go unrecorded and unasked. Severity P1 in the first form. Reachable by supported operations; no saved decision holds it (DF-01, 2026-12-07). Owner: S3's engine. Direction: apply C10d's test at both ends, designed with X42. Cases: the two above, and the Oct 24 rows pinned in C18-10z3. The queue pass places it, and only the owner puts it aside. | architect-recommendation |

### Decision records

**C12-1, X35, C10a-2, 185-2, 190-1.** Keep each in Slice 4 as the candidate has it. Rule and scope: a correction's end reads no other payment; one function serves the three readers; within one email both claims must be ones BillTap would act on; a stored decision keeps related events whole · rationale: each defect or requirement is this repair's own, and the candidate gives the stated result in every case run · alternatives rejected: dropping C10d to shorten the run (X35 returns); a further narrowing (none found that leaves 03:21 met) · decided-by: C10a-2 existing-decision(DC-8), the rest architect-recommendation · premises: [S18-P1, S18-P2, S18-P3].

**C10d, the receipt after a known failure.** Recommend that a known failure tie a receipt whatever the receipt's signature; the designer chooses · rationale: the return has had its own decision and alert, so nothing is silenced; the ordinary end already works this way; "asks" leaves a difference this repair makes · alternatives rejected: "asks" (0 or 10000 by order once the user answers), unless it is listed with X42 · decided-by: architect-recommendation · premises: [S18-P4].

**191-M1.** Keep the set as folded, stated once, with the time of "current" and its second reader named · rationale: two statements of one obligation differ, the record carries no revision, and the notice reader's result changes with the set · alternatives rejected: leaving today's comment (it admits a sender on probation); a separate list for notices (a second seam for a result that already agrees with the notice-first order) · decided-by: architect-recommendation · premises: [S18-P5, S18-P6, S18-P7].

**190-2, 191-N2, X42.** One ticket, X42, with cases (f) and (g), accepted on results · rationale: the same end states before the repair in every order still wrong; the recheck alone settles two of five limits · alternatives rejected: `fix-now` (re-decision amends DD-26, which the owner placed in the next piece); `unreachable` (supported operations produce every case); `owner` for 191-N2 (nothing required is dropped, and DC-8's release condition covers it once the ticket names it) · decided-by: X42 existing-decision(DC-8), the rest architect-recommendation · premises: [S18-P8, S18-P9].

**X43.** Ticket, designed with X42 · rationale: older, not widened, outside the findings · alternatives rejected: `fix-now` with C10d's test (changes results inside the ordinary end) · decided-by: architect-recommendation · premises: [S18-P10].

### Premises

- **S18-P1: verified (observed, run).** The end states in the C12-1 and X35 rows, on `f91b06b`, `baa5d7c` and the candidate copy.
- **S18-P2: verified (observed, run).** `npx jest src/engine`: 801 of 801 at `baa5d7c`; 792 of 801 on the candidate copy. The nine are `floor-open`, `floor-settled`, `floor-pair`, `same-email`, and S-71's `equal`, `billmove`, `nonfocal`, `history` and `option`.
- **S18-P3: verified (observed, run).** With `contextOf` as built, gate 190's two emails each give one decision that replays differently. With whole events, no decision in the probe did.
- **S18-P4: verified (observed, run).** The unsigned-receipt rows on four trees. The "Record" answer is a stored attempt added by the probe, because no answer handler exists.
- **S18-P5: verified (observed, run).** The known-failure list built under four readings of the rule: today's comment, inbox only, by outcome, and the set as written.
- **S18-P6: verified (observed, run, and source).** The moved-sender case. `ReportedFailure` has `billId`, `claim` and `observationId` only.
- **S18-P7: verified (observed, run).** Cancellation first: `R8.notice` under today's comment and `R8.pending` under the new set, on every tree. Notice first: `R8.pending`, then `R5.review` or `R6.several`, with the payment still scheduled.
- **S18-P8: verified (observed, run).** The Direction table. "Decided again" re-reads each untied return once, after the last email. It imitates X42; it is not X42's design.
- **S18-P9: verified for the six orders; the reading of D-014 is `supported-inference`.** Its Authority line rests on a case where one reading order "owes the payment", so the cycle held it (`D-014.md`). An owner statement that it covers unread receipts would reverse 191-N2's row.
- **S18-P10: verified (observed, run).** The two X43 emails, on three trees.

### Evidence, reach and limits

- **What ran.** Disposable trees under `/tmp/t18`: `old` (`f91b06b`), `cur` (`baa5d7c`), `new` (my reading of C10a-2, C10d and whole related events), `var` (`new` with the receipt condition relaxed), `noctx` (`new` with `contextOf` as built). One probe file on each; it prints and asserts no expected value. `npm ci --ignore-scripts`; the lock files are identical. The probe, its outputs and the three diffs are in `out/evidence/`. The changed trees are evidence of what the stated rules give, not proposed code. `/home/claude/ep-src` was not written.
- **Reach.** Observed on one fixed monthly bill, email payments, the dates listed, and two bills for 190-1 and the notice cases. In the C12-1 and X35 rows the next statement is stored cycle state, not an email. Not run: host-entry and paired forms, other cadences, random sweeps (gate 191 reports 40,000 emails), the store and scripts suites.
- **Packet coverage.** Read whole: `DISPATCH.md`, `TRIAGE.md`, `CONTEXT.md`, `SOURCE.md`, `CHANGE.md`, the three raises, gates 7, 8 and 9, and Triage 17. Read in part: `APPROACH.md` (the delta), `DESIGN.md` (overview to basis, C10a to C10d, the re-entry cases, Slice 4, risks and matrix), Triage 16 (direction, table and records), IMPACT-c12-g1 and -g2 (headings, M08 and the parts on this seam). The other reports were only searched for `reportedFailures` and "still current". That is short of the full read the preset asks for.
- **Not available here.** `CHIPS.md`, `S-71` and `S-77`, the owner's record of 2026-12-23, the budget, and the designer's `evidence/v12` scripts. X40's text is known only from `DESIGN.md:87` and `:846`.
- **Disclosures.** I opened `/home/claude/s3/roles/claude.yaml` and searched `STANDING.md` for model names, to state independence. Listing the dispatch folder showed other dispatches' names; none was opened.
- **Independence.** This run is on Opus. The roles file gives the architect Opus unless the coordinator runs on Opus. The packet does not say which model wrote the candidate, so independence cannot be stated from here. Gate 191's role is also pinned to Opus.

### Provenance

```yaml
status: complete
consult_mode: delegated
model: claude-opus-5-6
requested_model: opus
requested_effort: xhigh
model_note: runtime model as reported to this session; the effort setting cannot be confirmed from inside the session
tree:
  - repository: /home/claude/ep-src
    head: "HEAD baa5d7c9a2d40520cb320217923307745d285579"
    uncommitted_paths_read: []
    # clean at start and at return; blobs read: src/engine/owner.ts 646ec8f, relate.ts 5aa0725, decide.ts db31d22,
    # replay.ts 6e99e0d, rules.ts d8e489c, types.ts d228920, __tests__/reviewCycle18.test.ts c5d3495,
    # __tests__/fixturesA.ts 3192abc, context/specs/BillTap-Email-Payment-Detection/03-Decisions-and-scheduling.md 3f7b6dd
    # also run from git archive: src at f91b06bc17197723cd85dcfa5470a7666c38262e
  - repository: /home/claude/s3
    head: "HEAD df8a9a90145068c7215a8305f5369e5b4d86f6d9"
    uncommitted_paths_read:   # working-tree, uncommitted: the dispatch's in/ folder is untracked
      # all under items/FEAT-001-S3/fix-C18/dispatch/192-architect-stop-15/
      - {path: in/TRIAGE.md, sha256: 3d3fe0929ee7e3496d4d5c28b3ab80e590d23367254ce1b1ab666efe11aeb8a0}
      - {path: in/CONTEXT.md, sha256: f598457fd97e328bf7884aa6e022ebea66c487da98fac73d2f4334224827ac4c}
      - {path: in/SOURCE.md, sha256: ee19b2b0f2d126d57c1a073b0277a326c530de3cfdc005ef775c91abeb89e442}
      - {path: in/CHANGE.md, sha256: b6dc317d0cb1135ea4311c55a59292a92ee65914c4a3fd0bc8f2932ded7a11c9}
      - {path: in/APPROACH.md, sha256: 05c1be24eefcdc8eaae3c68cfaa4ba18de8a884c26c3f2b144f5337e7494e7ae}
      - {path: in/DESIGN.md, sha256: c2cb9ae171164db2d5357fd2675ccba9da944ab1190bfc2e69cad7033162b89e}
      - {path: in/SCOPE.md, sha256: 9908747c8b23bfe0a758e1467724a69d80d721eb8ec9eba5484106baae0bd702}
      - {path: in/05_GATE-7.md, sha256: e1d0adb3f7698d24e7a154df299dd41d968f36b2044636f42d8b420f81ae16bf}
      - {path: in/05_GATE-8.md, sha256: c65e4fb48fbabaf03f05271e0a3118d51997dcb391fedca35398540f754915e3}
      - {path: in/05_GATE-9.md, sha256: 545a2683d056740d29d60a20a68c21b44c0665dd4e9b5fb11a9bdd3807678e98}
      - {path: in/RAISE-185-1.md, sha256: d77bbb3e900e4db74190ff9d7afefcdd070f075725a21ccc3c889d75330d9381}
      - {path: in/RAISE-C12-1.md, sha256: e5d98335aee3517c34a3861fb7aa5a8468278541fd43ee7c4c6c2612b0529048}
      - {path: in/RAISE-X35.md, sha256: ed9ad83d7fc0cf30d8e1ac610b7c7ff8e85916888e40db2183e156524e0f6c1f}
      - {path: in/research/IMPACT-c12-g1.md, sha256: e2b689589161028189900df09bbc1d53a1f26e070de567c7bd676e7e9ab46c76}
      - {path: in/research/IMPACT-c12-g2.md, sha256: 9eaaea1a4d3a7acf6c956631bc1498ab24421af14985286b7383762ca345afb1}
    # read at this HEAD, tracked and unmodified: the dispatch's DISPATCH.md
    # (sha256 03ceb261930bba6a2272bf25c9d8f6d0457d778b55f1805488d87ca9e5080a74), roles/claude.yaml, and under
    # methods/agent-os/kit: project-architect/SKILL.md, _shared/fix-design-contract.md, scope-triage.md,
    # fix-deep-orchestration.md, finding-disposition-covenant.md, templates/decision-card.md
  - repository: /home/claude/ep-ref   # fixed copies, not a Git repository
    head: "Git unavailable"
    uncommitted_paths_read:
      - {path: 04_DECISIONS.md, sha256: 00d86b5124b80f10e8ece5f1efac2cd35e37dc72c214f4200e774fb6b41e98df}
      - {path: 08_HANDOFF.md, sha256: 8d879455896dc7c65c4d17e1f9339bfd7473627a3122a8552c21d2d954c168e1}
      - {path: S3-DESIGN-NOTES.md, sha256: 818c7d54a9f043d1ce7e57f312ca27316fd459a8e419f8de5aa8e777ae6fa4f5}
      - {path: D-014.md, sha256: 38d711df74d91b3b7aafc14250c47435afd6ed96db34d84886c5925996733513}
# Heads and digests were rechecked before return and had not moved.
```

---

Returned by dispatch 209, opus xhigh, 2026-12-24. Verbatim.

## Triage 19

## Direction

**Smallest coherent repair.** The one the plan now states: Slice 4 as built at `f982b89`, plus two small changes. One is C10d's lone-pair count. The other is C10e's trust condition and its card. I built both in a throwaway copy (about 20 lines in `owner.ts`, `rules.ts` and `decide.ts`). Add nothing more to the mechanism. Failures read in an earlier email already behave as the plan says, so C18-1 needs no code.

**What the runs show.**
- Typecheck is clean. 984 of 986 engine tests pass. The two failures are built expectations the rule changes (edit 1 below).
- Every row of 10z4 that I ran gives the stated result in every index order: (1) to (10), (12), (14), (15), and (16) in part. (13) gives the stated card; (11) gives both receipts kept.
- 40,000 seeded one-email cases, compared with the same build using only the ordinary end inside one email. The 32,567 emails that are not a lone pair are identical. Of 7,433 lone pairs, 108 change, and in all 108 the receipt is kept as evidence. No alert is dropped beside a question or a recorded payment. Every decision replays.

**One concern behind nearly every raise since the adjudication.** All but C16-1 need an email that gives one bill more than one receipt, or more than one correction. The specs stop short of that. 02:239 says one email yields one payment claim in the current phase, with line-item layouts in Phase 2. The largest active scenario I found is SEQ-40: one return and one receipt. A lone pair is therefore as far as the active scenarios go, and each rule that tried to go further missed a case. X25 still holds the text question, so I do not call these emails `unreachable`.

**The rule at its scope.** Inside one email, the later end is for a lone pair. Every other email gets its result from before this repair, right or wrong, and what is wrong there belongs to X42 or X43. A review that shows only that such an email keeps its old result repeats a stated limit. That works only if the limit is stated exactly, which edit 2 is for.

**Edits I would make before the next closing review.** All are yours to decide.
1. **Name the two built tests that change.** They are `reviewCycle18.test.ts:3931` (`z-two-25`, the one-email reading) and `:4271` (`13-25`). Rows 10z and 10z3 (13) already state the new results, but Slice 4 does not name the tests. Its own convention requires that, and S-80 and S-81 need the same supplement step as before.
2. **Correct "never silent past the ordinary end"** in Residual Risks. Two receipts have two ordinary ends. October owes $100, November's statement is Oct 12, and one email holds receipts of Oct 3 and Oct 8 (one payment, 5 days apart) and a return of Oct 18 to 22. October reads **$0 settled, with no alert and no question**, in all six index orders. Separate emails leave $100. It is the same at `f91b06b` and `baa5d7c`; `f982b89` as built leaves $100. No ticket or row holds it: 10z4 (3) pins only October owing $200. File it as X43's eighth form and pin it.
3. **C10e's card says too much inside one email.** A failed signature covers the whole email, so BillTap does not act on the return in it either. In all 63 such lone pairs of the sweep, that return was `R5.review`, `R6.no_owner` or `R4.unbound`. The new card still gives the reason `receipt_of_returned_payment`, naming no payment, when BillTap holds none as returned (principle 4). At Oct 25 the same email already gets the plain unverified question. I would use the new card only when the failure is on record or supplied, and pin the one-email form.
4. **State C10e's price.** If the user taps Record on a mismatched receipt, October shows $100 when the receipt was read first and $0 when the return was. MN-45 requires the question, and B3 is what repairs the answer. Say so beside X39.
5. **Optional: narrow exception E2** in `outcomeTable.test.ts:26-30` to exclude `mismatch`. With that change the outcome table fails on `f982b89` and passes with C10e, so it would catch a missing C10e by itself.

**For the owner at this stop.**
- **Settled without the owner:** X52, on 03:157.
- **No row is `owner`, so there is no decision card.** The stop is a resource stop, and this triage cannot settle it.
- **Less scope does not avoid the remaining work.** The built tree cannot close as it is: receipts of Sep 19 and Sep 24 with a return of Oct 25 in one email leave October at $0 with no alert (C15-1). The only smaller form keeps the ordinary end for every single email. It fails 39 built engine tests against 2, brings back X35's $0 for one receipt and its return in one email, and needs the same closing review.
- **If the limit is raised, size it for all the steps left.** Those are the closing review, the scenario supplement and its review, the build and its code review. From the dispatch numbers in the packet, each closing review that returned a High finding has cost three assignments (inferred). I suggest 10 to 12 more. C18 is the eighteenth review cycle by its number, so check that ceiling too. The packet does not hold the budget record.
- **Tell the owner one thing this repair makes worse until X42 is built.** Two equal payments in one month, one of them returned, in separate emails, with the next statement stored. October owes $200, paid Oct 1 and Oct 8, returned Oct 18 to 22, true figure $100. Before this repair: $100 in all six orders. After: $100 in two, $200 in two, and $0 in two until a "which payment" question is answered. This is what BillTap already did whenever no statement was stored. In exchange, one payment with two receipts now comes out right in all six orders, where it was wrong in four or in all six. I raise no card, because DC-8 already puts X42 before release with the right balance in every order as its goal. The packet does not show that the owner was told this form gets worse.
- **X39 and X43 are also P1, and DC-8 names only X42.** I recommend putting both under the same release condition. That is the owner's to confirm, and it blocks nothing here.

| Item | Disposition | Reason and evidence | Follow-up | decided-by |
|---|---|---|---|---|
| S4R2-F2 | `fix-now` | **The one-email form is this repair's own.** October owes $200, receipts Oct 1 and Oct 8. For returns of Oct 18 to 25, `f982b89` shows no alert and no question. `f91b06b` and `baa5d7c` asked or alerted. With the lone-pair rule, all six index orders equal the result before the repair. **Counter-case:** the separate-email form also got worse. It needs a record that a return already explained a receipt, which the engine does not keep, so it is X42's (Direction). | The design owns the one-email form through C10d. Proof: 10z4 (1) to (3). The separate-email form is pinned in 10z4 (11) and (18). Owed until built. This row clears no gate. | architect-recommendation |
| C10d, the lone-pair rule | `fix-now` | **Stands as written, with no exceptions and no additions.** It is needed: without it C15-1, C17-1 and F2 are silent. It is enough for its scope: in the sweep, every alert it gives up has its receipt kept. A return and a receipt have nothing decided between them that could move the receipt. **Counter-case:** it gives back a right result the built tree has (Direction, edit 2). That result is the older one, and each rule that looked at amounts, dates or numbers to keep it missed a case (C15, C17). **Not `owner`:** it narrows C10d's own reach, not a requirement. No email ends worse than before the repair. | The design owns it. Proof: 10z, 10z2, 10z3 and 10z4. Make edits 1 and 2. Owed until built. This row clears no gate. | architect-recommendation |
| C15-1 | `fix-now` | **Confirmed on the built tree, and answered.** Route A at `f982b89`, with October's own statement stored: $0 owed, no alert, in all six orders. With the rule, the return alerts in all six. Route B: the return of Oct 25 alerts in all six; at `f982b89` it is silent in three, by index order. **Counter-case:** October still reads $0 in route A. It does, with an alert, as before the repair; that figure is X42's. | The design owns it. Proof: 10z4 (8) and (9). Owed until built. This row clears no gate. | architect-recommendation |
| C15-2 | `ticket` | **The definition it corrects is gone.** The rule no longer asks whether two receipts are one payment. What remains is a figure. Receipts of Oct 1 and Oct 8, both numbered C1, with a return of Oct 25 in one email: the return alerts and October reads $0. In separate emails it is $100 in all six orders. **Counter-case:** a returned payment reads as paid. It does, with an alert, exactly as at `f91b06b` and `baa5d7c`. | Add to X42's row "One email that is not a lone pair". Acceptance: $100 owed. Severity P1, as X42. Pinned in 10z4 (10). | architect-recommendation |
| C15-3 | `ticket` | **Case B is answered** by the lone-pair rule: a second receipt of any standing means the ordinary end, 10z4 (7). **Case A is real and stays.** A return of Oct 20 is known, then one email holds receipts of Oct 1 and Oct 8: both are kept, $200 owed against a true $100, and nothing is asked. At `f91b06b` the Oct 1 receipt asked. **Counter-case:** the engine can see both receipts here. Counting them on this route is what C18-1 showed to be wrong, because it lets a second receipt restore a false "paid". Between the two errors, owing is the safe one (principle 7). | X42, in the row for both receipts in one email after the return. Acceptance: $100, and the user is told or asked. Severity P2. Pinned in 10z4 (11), and in Residual Risks for the owner. | architect-recommendation |
| C16-1 | `fix-now` | **Answered in the text.** C10e now states the card, B3 covers ended payments on record, 10z4 (13) asserts the card, and "Verified Safe" names the rule change. Run here: a mismatched receipt after its stored payment failed gives one `receipt_after_return` card naming that payment, unverified, nothing recorded, $100 owed. With October owing $200 and the return supplied, it is the same card, not `partial`. | The design owns it through C10e. The one-email form is still open (edit 3). Owed until built. This row clears no gate. | architect-recommendation |
| C16-2 | `ticket` | **The wrong sentence is corrected; the behavior is older.** The guarantee is now limited to separate emails and lone pairs, and Residual Risks, B2 and 10z4 (15) state the rest. Run here, with an unrelated $40 cancellation: both corrections alert, the receipt is recorded and October reads $0, the same as at `f91b06b`. **Counter-case:** a correction that ties to nothing cannot move the receipt, so the count could skip it. That exception would be one more judgment about which other claim matters, the kind that failed in C15 and C17. | X42, in the row "One email that is not a lone pair". Acceptance: $100 owed. Severity P1. | architect-recommendation |
| C17-1 | `fix-now` | **Confirmed, and answered by counting every receipt.** Run here for (a), an amount due only and no amount, and (b), a $50 receipt sharing R1's number. The Oct 25 return alerts in every index order. At `f982b89` it is silent in all of them. The Oct 24 results are unchanged, and are X43's. | The design owns it. Proof: 10z4 (14), with its Oct 24 controls. Owed until built. This row clears no gate. | architect-recommendation |
| C18-1 | `fix-now` | **The raise is right about the plan it read, and the present text answers it.** A failure read in an earlier email is outside the count. Run here with a second receipt of $40, with no amount, and from an earlier sender, both reading orders and both index orders: the $100 is never counted. REPORT-v16 M01 agrees on `f982b89`. At `baa5d7c` one order left $0. **Counter-case:** one supplied return can then explain several receipts. It can (C15-3), and it errs toward owing. | The design owns the text and the row. **No code changes for it:** the built route already behaves this way. Proof: 10z4 (16), as a guard that the count never reaches this route. This row clears no gate. | architect-recommendation |
| C10e | `fix-now` | **Required by MN-45 and NOTES A11 (1), and this repair added silent cases.** A mismatched receipt of Oct 10 after a known return of Oct 25 asks at `f91b06b` and is kept in silence at `f982b89`. For Oct 20 it was already silent, and one condition in the rule serves both. **Not a new policy:** the contract already says such a receipt asks. **Counter-case:** it brings back a difference by reading order once the user answers (edit 4). For an unsigned receipt that settled the matter the other way (Triage 18), but MN-45 names a mismatch. | The design owns it. **Yours to decide:** the card inside one email (edit 3) and exception E2 (edit 5). Proof: 10z4 (13), plus the one-email form. The wording is S7's and is listed for the owner. Owed until built. This row clears no gate. | architect-recommendation |
| X39 | `ticket` | **Real, P1, and not for this repair.** Three cycles open, receipt Oct 1, returned Oct 16, 20 or 25: return first or in one email, the return alerts, the receipt asks which month, and Record on October leaves $0. The failing readings are the same at `f91b06b`. The repair corrected the receipt-first reading where a statement is stored and the return is Oct 25. **Counter-case:** the engine could test every month the receipt might belong to. It would then keep the receipt without asking, on the strength of a month nobody chose. The month is known only at the answer, which S6 handles. | The ticket stands as widened, with X42 (f). B3 carries the obligation: the answer is decided with the failures then known, against the end of the month picked. Acceptance: October owes $100 in each case. The queue pass places it, and only the owner puts it aside. | architect-recommendation |
| X42 | `ticket` | **Real, P1, and placed by the owner:** next after this repair and required before release. New evidence only widens it: the two-payment form in Direction, C15-2, C15-3 case A and C16-2. | Add those four with their acceptance figures. For the two-payment form, include the receipts-first orders, which read $0 until the question is answered. Acceptance stays the true figure in every order, not the presence of a recheck. It needs a record that a return already explained a receipt. | existing-decision(DC-8, `SOURCE.md`, 2026-12-23) |
| X43 | `ticket` | **Real, P1 in its silent forms, and older than this repair.** The lone-pair rule widens none of them against `f91b06b`. **Counter-case:** why not cure them now, since the rule sits in the same function? Because that changes results inside the ordinary end, which no finding, ruling or raise names (Triage 18), and would reopen research on a rule that has just settled. | Add the **eighth form.** In one email, a return that one receipt reaches inside its ordinary end gives up its alert while another receipt of the same payment, with an earlier end, is recorded. Dates in edit 2; the same with one shared number. Widen the acceptance: a return is never `R6.same_email` beside a question about, **or a record of,** the payment it returned. Design it with X42. The queue pass places it, and only the owner puts it aside. | architect-recommendation |
| X51 | `ticket` | **Real, P3.** Return of Oct 20 read first, then one email with the Oct 10 receipt and a second notice of Oct 25: a second high alert, $100 still owed. With the payment stored it is `R6.already_ended`. No money is wrong, and MN-03 forbids skipping a failure as a duplicate, so the alert breaks no rule. | File with X40, which has the same cause: a payment kept only as evidence leaves no ended record. Text as in `CHIPS.md`. | architect-recommendation |
| X52 | `settled` | **The engine does what 03:157 says.** A later receipt is tied to a failed payment by its number or, with no conflicting number, by amount and a date within 5 days. "A receipt not tied to it is a new payment." Run here: receipt Oct 1, returned Oct 5, receipt of Oct 6 asks, and of Oct 7 records. A receipt of Oct 2 with another number also records. **Counter-case:** 03:34 warns that some billers issue a new number when a payment posts. That line is about a cycle that already has an accepted payment, and here the payment has failed. | No repair and no bug item. Move it out of the tickets, and list it for the owner. Wanting a question here would be a change to 03. The reading-order difference beside it (return first keeps both receipts) is X42's two-payment form. | existing-decision(03:157, `03-Decisions-and-scheduling.md`) |
| X53 | `ticket` | **Real, P2, and the same defect as X48.** A return that ties to a stored payment also keeps another receipt in the same email as evidence. Run here: $100 of Oct 8 stored, one email with a receipt of Oct 20 and a return of Oct 22. October reopens, the receipt is kept and nothing is asked. Return first in separate emails, the receipt asks. The output is the same at `f91b06b`. For a return of Oct 25 the repair exposed it, which is X43's fifth form. It errs toward owing. | Merge X53 into X48 as one ticket, designed with X43. Acceptance: a return that has ended one payment says nothing about another receipt. | architect-recommendation |

### Decision records

- **S4R2-F2, C10d, C15-1, C17-1, C18-1.** Keep the lone-pair rule as written, and keep failures read earlier outside it. Rationale: it removes every silent case this repair made in one email, and changes nothing else. Alternatives rejected: conditions on which receipts matter (each missed a case); the ordinary end for every single email (X35 returns); counting receipts for a supplied failure (C18-1). decided-by: architect-recommendation. Premises: [S19-P1, S19-P2, S19-P3].
- **C10e, C16-1.** A receipt whose signature failed asks, wherever a failure would have kept it. Rationale: MN-45, A11 (1). Alternatives rejected: asking only between the two ends (leaves the older silence for the same rule); the amount-based card when a payment is on record as returned (hides the return, C16-1). decided-by: architect-recommendation. Premises: [S19-P4].
- **C15-2, C15-3, C16-2, X42.** One ticket, accepted on figures. Alternatives rejected: `fix-now` (needs new state or a further exception); `unreachable` (the input type admits these emails, and X25 is open); `owner` (nothing required is dropped, and DC-8 holds release). decided-by: X42 existing-decision(DC-8), the rest architect-recommendation. Premises: [S19-P2, S19-P5, S19-P6].
- **X39, X43, X51, X53.** Tickets, as in the table. Alternatives rejected: `fix-now` for X39 (the month is not known until the answer) and for X43 (changes results inside the ordinary end). decided-by: architect-recommendation. Premises: [S19-P3, S19-P7].
- **X52.** No defect against 03:157. Alternative rejected: a ticket to ask (a change to the spec, not a repair). decided-by: existing-decision(03:157). Premises: [S19-P8].

### Premises

- **S19-P1: verified (observed, run).** The two changes built on `f982b89`: typecheck clean, 984 of 986 engine tests pass, and the failures are `:3931` at Oct 25 and `:4271` at Oct 25. Unchanged `f982b89`: 1313 of 1313 across the repository.
- **S19-P2: verified (observed, run).** The one-email and separate-email results quoted above, on `f91b06b`, `baa5d7c`, `f982b89` and the copy.
- **S19-P3: verified (observed, run).** The 40,000-case sweep. It covers one email of two to four claims, two bindings and an earlier revision, stored payments, numbers, missing amounts, and unsigned or mismatched mail.
- **S19-P4: verified (observed, run).** The mismatched-receipt results and cards. In the sweep, all 63 lone pairs that differ from `f982b89` are mismatched receipts beside a return BillTap does not act on.
- **S19-P5: verified (observed, run).** The two-payment and one-payment tables, with each receipt question answered as it arrives. "Record" is a payment added by the probe, because no answer handler exists.
- **S19-P6: supported-inference.** No active scenario has more than one receipt, or more than one correction, for one bill in one email. I searched 05's scenario rows by wording and did not read every row. One that does would weaken the scope argument in Direction, not the rows.
- **S19-P7: verified (observed, run).** X39, X51 and X53 on the same four trees.
- **S19-P8: verified (source and run).** 03:157 read at `f982b89`, and the four X52 histories.

### Evidence, reach and limits

- **What ran.** Throwaway trees in `/tmp/t19`, from `git archive` of `f91b06b`, `baa5d7c` and `f982b89`, plus two built copies. `cand` has both planned changes. `ord` is `cand` with the ordinary end for every single email. `npm ci --ignore-scripts`; the lock files at `f91b06b` and `f982b89` are identical, and all trees share one install. The probes print and assert no expected figure. The built copies show what the stated rules give; they are not proposed code. `/home/claude/ep-cur` was not written.
- **Saved in `out/evidence/`.** The probe files, both diffs, the outputs per tree, the sweep analysis and its summary.
- **Reach.** Observed on one monthly bill, email payments and the dates listed. Known failures were supplied by B3's rule, without its 35-day limit. Not run: host entries, paired payments, other cadences, two bills in one email, random orders over several emails, 10z4 (17) as its own row, and C16-2's form with a second receipt of the same payment. The store and scripts suites were not run on the copies.
- **Packet coverage.** Read whole or nearly so: the dispatch, `TRIAGE.md`, `CONTEXT.md`, `SOURCE.md`, `CHANGE.md`, all five raises, the adjudication, the review and the C16 closer. Read in part: `CHIPS.md` (X24 to X28, X33 to X53), `APPROACH.md` (the delta), `DESIGN.md` (overview to non-goals, basis, C10a to C10e, cases 10u to 10aa, Slice 4, risks and matrix), Triages 16 to 18, and the reports (v16 most, v14 and v15 the parts on these items, v13 headings only). That is short of the full read the preset asks for.
- **Not available here.** S-71, S-77, S-80 and S-81, the owner's record of 2026-12-23, the budget, and the closing reviews C15, C17 and C18 beyond their raises.
- **Disclosures.** I read `AUTHORITY.md` for the deployment facts and the mandate. It also records the coordinator's reading that review budgets are the coordinator's to set, while the method gives a raised ceiling to the human and DC-6 to DC-9 went to the owner. I leave that to the coordinator. Listing the dispatch folder showed other dispatches' names; none was opened.
- **Independence.** This run is on Opus. The packet does not say which model wrote the present C10d and C10e, so independence from it cannot be stated. The code review and Triage 18 were also Opus.

### Provenance

```yaml
status: complete
consult_mode: delegated
model: claude-opus-5-6
requested_model: opus
requested_effort: xhigh
model_note: runtime model as reported to this session; the effort setting cannot be confirmed from inside the session
tree:
  - repository: /home/claude/ep-cur
    head: "HEAD f982b898c2077fac6a09f3163da507efb5014435"
    uncommitted_paths_read: []
    # clean at start and at return; blobs read: src/engine/owner.ts a4e30fec, relate.ts e4fc1ae4, decide.ts 74738b6f,
    # rules.ts d8e489c1, replay.ts ba5ddc3a, types.ts 14f81d58, __tests__/reviewCycle18.test.ts fa2b43eb,
    # __tests__/outcomeTable.test.ts 36386e0f, __tests__/fixturesA.ts 3192abc0, and under
    # context/specs/BillTap-Email-Payment-Detection: 02 13cbfd11, 03 3f7b6dd5, 05 9db8d7b2
    # also run from git archive: src at f91b06bc17197723cd85dcfa5470a7666c38262e and baa5d7c9a2d40520cb320217923307745d285579
  - repository: /home/claude/s3
    head: "HEAD 637ef8cbb3c1301644693a9d7c80fc0e91135939"
    uncommitted_paths_read:   # working-tree, uncommitted: the dispatch's in/ folder is untracked
      # all under items/FEAT-001-S3/fix-C18/dispatch/209-architect-stop-16/
      - {path: in/APPROACH.md, sha256: 77bc85d58055e84d4ff8dd406773f5af13a0abb022a711976f032febcc1a11be}
      - {path: in/C16.closer.md, sha256: 593aafd4b7fdea86c6e0610fc1427235c2b8d133a3f8e0dbf54dc546fdad48ee}
      - {path: in/C18-S4-ADJ-3.md, sha256: 2ede477a8594b18e90a07d2c32b58e62aed2aca54a2f53f5f6624821dbfa861e}
      - {path: in/C18-S4-REVIEW-2.md, sha256: b8907b50db5cc2e1e0146668193ac659f211331d4e448eba98fc0011985bf8f8}
      - {path: in/CHANGE.md, sha256: ab858de69cebb7155b0e1523991537109994d5aa652e90ad01c03ec6587b103c}
      - {path: in/CHIPS.md, sha256: eb6cc5098b004853321289b8331a2891ab8157890a6ba39d6b07610993d9c90f}
      - {path: in/CONTEXT.md, sha256: 18135bc42b3910a2642e0f4bb0ea2b4ec4370b5980940e66126fdbc1217ad67b}
      - {path: in/DESIGN.md, sha256: c46486cef0f613231faf3e39061cb5b14495545653889185557fd5f0b18f4bd8}
      - {path: in/RAISE-C15-1.md, sha256: 8edd4925415a3b052b82c19569ea62df4af4f8028450cd70b6c3fbc5ffa8e998}
      - {path: in/RAISE-C15-2.md, sha256: b15445365183c040db8c8de3f28aab4b60c54d3d4e09d98d6867c216f9e68cdf}
      - {path: in/RAISE-C15-3.md, sha256: cac15ee37d8eaaa3757c03f7c8b69787fb57ef44718536a21df3ef7b3d596afc}
      - {path: in/RAISE-C17-1.md, sha256: cde0981c1c2bffa697812d966f92e2712053a21eb874ebaf3288b7f8a3cd4fb6}
      - {path: in/RAISE-C18-1.md, sha256: 7253ec6f79500fb36323675d022532cf01b482713e864861256837d9d6ec6290}
      - {path: in/SCOPE.md, sha256: 5ba56e42adc1a1cbf004fc9aec1497e14ead1de8950b2170f46100d5e0f5189d}
      - {path: in/SOURCE.md, sha256: 14ffadef8d25cfd43c6b875ed0832e1a346c05da9a77afe19c43f055501b9e5e}
      - {path: in/TRIAGE.md, sha256: 1890e9a9b8ed777a4fb3529733b0e604092dc7139ccb26d233d05548b5d2cf76}
      - {path: in/research/REPORT-v13.md, sha256: 62ef7551806635b6be8338cfeff0cbb7b0d103c24dba1bd189033f7f494e97ad}
      - {path: in/research/REPORT-v14.md, sha256: 6b24292dc0e1f9df480ffdc70d60360a55609661d4ccb779a4d3a3025d6124ff}
      - {path: in/research/REPORT-v15.md, sha256: 70389710dee17a400cddba6a20c87107af2bbcba301f8323da34abf212964e73}
      - {path: in/research/REPORT-v16.md, sha256: c200f294ae4ae776016afe4afb47c44be793392dddaceeb1936eb33c20dd0517}
    # read at this HEAD, tracked and unmodified: the dispatch's DISPATCH.md, AUTHORITY.md, and under methods/agent-os/kit:
    # skills/project-architect/SKILL.md, skills/_shared/scope-triage.md, fix-design-contract.md, fix-deep-orchestration.md,
    # finding-disposition-covenant.md, templates/decision-card.md
  - repository: /home/claude/ep-ref   # fixed copies, not a Git repository
    head: "Git unavailable"
    uncommitted_paths_read:
      - {path: S3-DESIGN-NOTES.md, sha256: 818c7d54a9f043d1ce7e57f312ca27316fd459a8e419f8de5aa8e777ae6fa4f5}
      - {path: D-014.md, sha256: 38d711df74d91b3b7aafc14250c47435afd6ed96db34d84886c5925996733513}
# Heads and digests were rechecked before return and had not moved.
```

## Triage 20

## Direction

**Smallest coherent repair.** Leave the stored-payment reader (`resolveCorrection`) exactly as built at `f982b89`. Take out both conditions the plan adds to it: the clause for a scheduled payment on record (C23, C24, C25), and the condition for a schedule in the claim's own email (C22). A stored payment is then reached by the correction end, every payment that fits shares one pool, and more than one asks. What is left to build in Slice 4 is C10d inside one email (the lone pair, the acted-on set worked for each claim, and C22-1's test in that set) and C10e.

**One concern behind C23-1, C24-1 and C25-1.** Each version of the clause picks the scheduled payment for the user when a paid one fits too, and each has missed a case. C25-1's own amendment misses one as well. On Oct 25 an autopay fails and the Oct 8 payment is returned, in two emails: the second is `R6.already_ended`, October reads $0, and nothing is shown. The specs already say what to do when two payments fit: ask.

**The clause also undoes what C10a is for.** C10a exists so that a statement read first never shortens a payment's reach. The clause shortens it again, but only when November's statement is stored. I swept 1,840 pairs: one $100 payment of Oct 8, one $100 scheduled payment (live, failed or cancelled), and one unnumbered failure or return, each with and without the statement.

| Form | Result changes with the statement | Nothing shown, October at $0, Oct 8 payment in reach |
|---|---|---|
| Before this repair (`f91b06b`) | 1,080 | 776 |
| Clause as `DESIGN.md` states it | 252 (money in 48) | 192 |
| Clause as C25-1 amends it | 108 | 96 |
| No clause (`f982b89` as built) | **0** | **0** |

Without the statement, `f91b06b` itself asks in C23-1's history. The alert the clause protects exists only in the days between the two ends, and only once the statement is stored.

**The rule at its scope.** A failure or return with no shared number that fits more than one known payment asks, whether each is paid or scheduled, live or ended. A cancellation still prefers the scheduled payment, as today.

**Text that changes with this** (all in `in/`, yours to word):
- `DESIGN.md:798` (last clause), `:832` (from "A correction that belongs to a payment its own email schedules", for the stored reader only) and `:850`; `CHANGE.md:203`. `:839` stays: it is C22-1's same-email test.
- `DESIGN.md:991` (10s): a scheduled payment's own match is unchanged, but a paid one is now its rival up to the correction end.
- `DESIGN.md:1001`, row 10z4. In (21), the stored form reopens October with an alert. In (22), a scheduled payment of Oct 25 and its repeat notice give `R6.several`. In (23), the notice read first asks. Add the two-email same-day case above and C25-1's cancelled autopay in both orders.
- The interleaving row at `:659`, the wrong-repairs list in Slice 4, and `:1292` to `:1294`.

**X42 is wider than "recheck a bounce that tied to nothing".** None of (h), (i) and (j) is such a bounce. In (h) it was explained by its own email, in (i) it tied to the wrong payment, and in (j) it tied to one already ended. Deciding the failure again fixes (j) and leaves (h) and (i) unchanged (run here). (i) would need a payment marked failed to be restored, and 03:157 says failed is final. X42's design has to take that to the owner.

**For the owner at this stop.**
- **Settled without the owner:** the clause and C23-1, both on 03's outcome rule 6 and 03:158. No row is `owner`, so there is no decision card.
- **The price, for the B2 list.** Past the paid payment's ordinary end, an autopay that fails on its own date now gives a medium-priority "which payment failed" question, not an immediate high alert. Until it is answered, the hold stays and the reminder comes at its backup time (for Oct 25, noon on Oct 29, with November due Nov 15). BillTap cannot assume that autopay paid while a failure is on file (03:62).
- **A failed autopay whose notice BillTap never recorded reopens an older paid bill of the same amount.** October reads $100 owed when $0 is true, and the user is told. This repair adds it wherever the next statement is stored. It can happen with the emails read in the order sent (X42 (i)).
- **The stop is a resource stop, which this triage cannot settle.** Less scope helps here: it removes the part the last three closing reviews returned on, and leaves the stored reader as code that is already built and reviewed. By number, C25 is the 25th of 26 review rounds, so check that ceiling too. Still to run are a closing review, the scenario supplement and its review, the build, and its code review. If the limit is raised, I suggest about 10 more assignments and 3 more review rounds (my estimate; the packet holds no budget record).

| Item | Disposition | Reason and evidence | Follow-up | decided-by |
|---|---|---|---|---|
| C22-1 | `fix-now` | **The one-email form is this repair's own, and silent.** Run here: a receipt of Oct 8, a notice of Oct 25 and its failure in one email, by ID or by amount and date. `f982b89` keeps the receipt with nothing shown, $100 owed. `f91b06b` recorded it, $0. With the test in the acted-on set, $0 again. A next-autopay notice (Nov 15) still leaves a lone pair. **Its stored-payment part should not be taken as proposed:** it brings back a silent false "paid" on D-014's own dates (last row). **Counter-case:** a failure that shares a schedule ID with its own email's notice is about that schedule, and the built reader ends the Oct 8 payment for it. It does, with an alert. `f91b06b` does the same when the statement is not stored, or inside the ordinary end. | The design owns the one-email form, through C10d (`DESIGN.md:839`). Proof: 10z4 (21), without its stored form as now worded. File the stored form with X42 (i). `reportedFailures` stays as B3 states it; that part of the finding is X42 (h). Owed until built. This row clears no gate. | architect-recommendation |
| C23-1 | `settled` | **The question is what 03 prescribes, so it is not the owner's to choose.** The finding rests on the Alert row. 03:39 has the rules tried in order, and rule 6 puts "could belong to more than one payment: Reconcile" (03:49) before "any of these on an open cycle: Alert" (03:52). A scheduled transfer is a payment attempt (03:15), and A19 (1) and A21 match failures to it. Run here: with no statement stored, and inside the ordinary end, `f91b06b` already gives `R6.several` for this history. **Counter-case:** a repeat notice of a failure already recorded now asks, where it was ignored. It does. The same stored facts also fit a real return of the Oct 8 payment, and 03 never lets a failure be skipped on a weak link (03:32). | No condition is owed. Add the changed results to B2 and Residual Risks, and correct 10s, as the finding asks if Reconcile stands. A shared number or schedule ID still ties to the scheduled payment alone when it is on record. | existing-decision(03 Outcomes rule 6 and 03:158, `03-Decisions-and-scheduling.md`) |
| C24-1 | `fix-now` | **Right, and answered by having no clause.** Run here, autopay of Oct 23 or an unconfirmed one of Sep 22, claim of Oct 25: `R6.several` naming both, for an email payment and for the user's entry (entry form run for Oct 23). Its own amendment, limiting the clause to the claim's date, keeps the same fault on that date: a return of the Oct 8 payment marks a good autopay failed, and that autopay's later receipt is kept in silence. Without the clause the receipt confirms it. | The design owns it, by removing the clause. Proof: 10z4 (22) as changed in Direction. This row clears no gate. | architect-recommendation |
| C24-2 | `ticket` | **The wrong sentence is corrected, and the behavior needs X42.** `DESIGN.md:1292` now lists three worse forms, and 10z4 (23) pins them. Run here: failure then notice leaves $100 owed on the plan and $0 at `f91b06b`. With no other payment on record the engine cannot tell whose failure it is, and 03:157 ties it to the one payment that fits. **Counter-case:** this repair makes it worse, so why not now? Because it needs a tie already made to be undone. It errs toward owing, and the user is told. | X42 (i) and (j). Reword `:1292` and the row at `:659`: with no clause, the notice read first asks, and $0 stands until the answer. | architect-recommendation |
| C25-1 | `fix-now` | **Confirmed by run, and answered by having no clause.** Under the plan's text, cancellation then `returned` leaves October at $0 with an alert that names no payment. Cancellation then `failed` is `R6.already_ended`, silent. Without the clause: $100 owed in both orders for `returned`, and `R6.several` in both for `failed`. **Its amendment is not enough:** the sweep leaves 96 silent cases, all where a *failed* scheduled payment ended on the claim's date. That includes the same-day case in Direction, and a Nov 15 autopay that failed Oct 25 followed by an unnumbered `failed` claim. | The design owns it, by removing the clause. Keep its rows as proof, in both orders and both payment forms. This row clears no gate. | architect-recommendation |
| C10d's clause for a scheduled payment on record | `settled` | **Without the clause, as `f982b89` does.** The question is whether to pick or to ask, and the contract answers it: 03:49, 03:69 and 03:158 ask when a failure could belong to more than one payment, and principles 5 and 7 say the same. The other two forms pick. They also break C10a's own rule and leave silent false "paid" results (Direction, table). **Strongest counter-case:** the everyday event is a failed autopay, and a question is a worse message than an alert. Yes, but no payment is changed on a guess, the reminder still comes, and the user can answer "None of these" (03:69). | Take the clause out of the design. No code is owed: the stored reader is already built this way. Checked on a copy with C10d's one-email rules and no clause: 984 of 986 engine tests pass, and the two failures are the ones Slice 4 already declares (`z-two-25`, `13-25`). | existing-decision(03 Outcomes rule 6 and 03:158; 00 principles 5 and 7) |
| X42 (h) | `ticket` | **Real, made by this repair, and silent.** One email with a notice and its failure of Oct 25; the $100 receipt of Oct 8 read later is kept, $100 owed. `f91b06b`: $0. Inside the ordinary end it is older. **Counter-case:** a real receipt goes unrecorded with nothing shown. It errs toward owing, and the cure needs `ReportedFailure` to say whose payment failed, for a set S6 does not supply yet. | Keep in X42, P2. **Change the text:** with the stored reader as built, receipt first is also $100, with an alert. Goal unchanged: $0 in both orders. Deciding the failure again does not reach it (run). The receipt has to be reconsidered, and the record has to say the failure was explained by a schedule. | architect-recommendation |
| X42 (i) | `ticket` | **Real, and made by this repair where the next statement is stored.** Without that statement `f91b06b` gives the same $100. **New evidence: it is not only reading order.** A notice sent before October is paid fits two open cycles, so it is `R8.notice` and nothing is recorded. Notice, receipt, statement, failure, read in the order sent, ends the Oct 8 payment, even when the failure carries the notice's own schedule ID. | Keep in X42, P2. **Add:** the early-notice history, with and without the shared ID; the failure and its notice in one email with the Oct 8 payment stored. **Change the goal:** wherever the notice was read, $0 or a question. Where no notice was ever read, 03:157 ties the failure to the one payment that fits; state that as a limit, not as X42's goal. The design must say whether a payment wrongly marked failed can be restored (03:157), and that is the owner's. | architect-recommendation |
| X42 (j) | `ticket` | **Real, P1, and older.** Run here: with a scheduled payment of Sep 25 that failed Sep 25, a return of Oct 25 is `R6.already_ended`, then the Oct 8 receipt is recorded, $0 owed, nothing shown. The same at `f91b06b`, and for a return of Oct 20. **Counter-case:** a silent false "paid" is the worst result there is. It is, and the owner's release condition on X42 (DC-8) holds it. When the return is read, the ended payment is the only one known, so no rule here can see the other. | Keep in X42, P1. Goal as written: asked, or $100 owed, in both orders. Deciding the return again once the receipt is recorded gives `R6.several` (run), so the recheck must cover returns taken for a repeat notice, not only those that tied to nothing. | architect-recommendation |
| X43, the residual "A return and a retry that read as one payment" | `fix-now` | **The part with the payment on record is D-014's, not X43's.** Run here on D-014's dates: $100 paid Oct 10, November's statement of Oct 20 read as an email, and one email with the return of Oct 25 and a retry (same date, or Oct 28 with one schedule ID). Under the plan, statement first gives `R6.same_email`, $0 owed, nothing shown; return first gives $100. `f982b89` as built gives $100 in both. D-014 requires the payment to be owed whichever is read first. So "the same as before this repair" is true and is not enough: the plan gives back a case the built tree repairs. **Counter-case:** dropping the condition ends an older payment when the email is really about a failed autopay (C22-1). That errs toward owing, with an alert; this one is a silent false "paid". Principle 7 ranks them. **The other part stays X43's:** the receipt, its return and the retry all in one email give $0 in silence, as at `f91b06b`. No payment is on record there. | The design owns the first part, by leaving the own-email condition out of the stored reader. **Yours to decide:** as built (my recommendation: no new code, and one result whichever is read first), or ask, which I also ran. Asking is right for both kinds of email but adds a path, and the statement's order still decides between a question and a reopening. **Reword the residual** to the one-email part, and add it to X43 as its ninth form, P1. Acceptance: a return is never silent beside a record of the payment it returned; asking is enough. For its design: money that has not gone out cannot come back (A23 (2)), so a return is weak evidence of a payment the same email still announces. Proof: D-014's dates, statement before and after, both retry forms, email payment and user's entry. Owed until the plan drops the condition. This row clears no gate. | architect-recommendation |

### Decision records

- **The clause, C23-1, C24-1, C25-1.** No clause in the stored reader. Rule and scope: an unnumbered failure or return that fits more than one payment on record asks. Rationale: 03 rule 6 in its order, 03:158, principles 5 and 7; no dependence on the statement's order. Alternatives rejected: the clause as stated (192 silent cases); C25-1's amendment (96); C24-1's amendment (keeps the same-date fault). decided-by: existing-decision(03 rule 6, 03:158) for the clause and C23-1, architect-recommendation for the rest. Premises: [S20-P1, S20-P2, S20-P3].
- **C22-1 and the X43 residual.** Keep the own-email test for a receipt and a failure in one email; leave it out of the stored reader. Rationale: the first removes a silent wrong debt this repair made, and the second would restore a silent false "paid" against D-014. Alternatives rejected: one rule for all three readers (gives back D-014's case); no test anywhere (C22-1 stays). decided-by: architect-recommendation. Premises: [S20-P4, S20-P5].
- **C24-2, X42 (h), (i), (j).** One ticket, accepted on figures. Alternatives rejected: `fix-now` (each needs an earlier decision or receipt reconsidered); `unreachable` (supported emails produce each); `owner` now (nothing required is dropped, and DC-8 holds release). decided-by: architect-recommendation. Premises: [S20-P6, S20-P7].

### Premises

- **S20-P1: verified (source).** 03:39, 03:47-52, 03:69, 03:157-158 and 00:70-72 at `f982b89`. 03:157 speaks of "one accepted payment". A strict reading would tie C23-1's failure to the Oct 8 payment, which is further from the clause than asking is.
- **S20-P2: verified (observed, run).** The disputed histories in every order, on `f91b06b`, `f982b89` and the three forms (`out/evidence/1-` and `2-`).
- **S20-P3: verified (observed, run).** The sweep (`5-sweep-summary.txt`). The scheduled dates are Sep 22 to Nov 15 and the claims Oct 20 to 26, with the Oct 8 payment as an email payment and as an entry. The third column counts claims dated on or before Oct 25.
- **S20-P4: verified (observed, run).** C22-1's emails, and the own-email condition on, off and asking (`2-`, `3-`).
- **S20-P5: verified (observed, run).** D-014's dates with the statement read as an email (`4-`). That statement carries a balance, not a $0.00 past due, so the $0.00 form is derived: the end reads only the statement's date (`relate.ts:80-96, 136-142`).
- **S20-P6: verified (observed, run).** (h), (i) and (j) in every order, and each failure read once more at the end (`2-`, `4-`). Reading again imitates X42; it is not X42's design.
- **S20-P7: verified (observed, run).** The early notice in the order sent, with and without a shared ID (`3-`, `4-`).

### Evidence, reach and limits

- **What ran.** Throwaway trees in `/tmp/t20`: `f91b06b`, `f982b89`, and one copy of `f982b89` with C10d's lone pair, C22-1's test and the per-claim acted-on set, switchable between the forms. C10e was not built, because no listed item turns on it. Every form gives 984 of 986 engine tests, with the same two declared failures; unchanged `f982b89` gives 986 of 986. Every decision in the probes replayed to its own rule. The copy shows what the stated rules give; it is not proposed code. `out/evidence/` holds the probe, the diff, the scripts and the outputs.
- **Reach.** One fixed monthly bill, one sender, one amount, verified mail. Known failures were supplied by B3's rule. No answer to any question was simulated. Not run: other cadences, several bills, earlier senders, paired payments, and the store and scripts suites.
- **Two payment claims in one email** are outside the current phase (02:239), and X25 still holds the scenarios that differ. C22-1 and the X43 residual both need such an email. I weighed them alike and do not call either `unreachable`.
- **Packet coverage.** Read whole: the dispatch, `TRIAGE.md`, `CONTEXT.md`, `SOURCE.md`, `CHANGE.md`, `APPROACH.md` and all five raises. Read in part: `CHIPS.md` (X33 to X53), `DESIGN.md` (overview to basis, C10a, C10d, C10e, interleaving, rows 10r, 10s and 10z4, Slice 4 to the matrix), Triages 17 to 19, REPORT-v18 (most) and REPORT-v17 (headlines and discoveries). That is short of the full read the preset asks for.
- **Disclosures.** I searched `AUTHORITY.md` for deployment facts and `roles/claude.yaml` for the independence rule. That file pins the architect to another model when the coordinator runs on Opus. This run was dispatched on Opus, and the packet does not name the coordinator's model, so independence cannot be stated. Listing `/tmp` and the Git status showed names from other work; none was opened.

### Provenance

```yaml
status: complete
consult_mode: delegated
model: claude-opus-5-6
requested_model: opus
requested_effort: xhigh
model_note: runtime model as reported to this session; the effort setting cannot be confirmed from inside the session
tree:
  - repository: /home/claude/ep-cur
    head: "HEAD f982b898c2077fac6a09f3163da507efb5014435"
    uncommitted_paths_read: []
    # clean; blobs read: src/engine/owner.ts a4e30fec, relate.ts e4fc1ae4, decide.ts 74738b6f, rules.ts d8e489c1,
    # types.ts 14f81d58, and under context/specs/BillTap-Email-Payment-Detection: 00 fcbc7129, 02 13cbfd11, 03 3f7b6dd5
    # also run: the src copy of f91b06bc17197723cd85dcfa5470a7666c38262e at /home/claude/ep-f91
  - repository: /home/claude/s3
    head: "HEAD 4af2211eed31dbe45dad818cef678f7ce40ea8b0"
    uncommitted_paths_read:   # working-tree, uncommitted; under items/FEAT-001-S3/fix-C18/dispatch/221-architect-stop-17/
      - {path: in/APPROACH.md, sha256: 89a86d159ba4c3fe5089c91090e8d67d5427b27252fb60a040f1dd8419e4d9da}
      - {path: in/C22.closer.md, sha256: dab1ddfc127d9cb96ab56fdbdd01e3e9741fc60550fb8930b7976a66ed1fa9a7}
      - {path: in/C23.closer.md, sha256: 22e2b83dbacb42d928abfa684d097b4117693e87f8c3a390acc6189e94a1f5b4}
      - {path: in/CHANGE.md, sha256: 9b02f8ac1fbc074959c7e3663f61c260cff75133564495c46778dbf9e59b7f89}
      - {path: in/CHIPS.md, sha256: e1140a45ef6d618546f1f273acd64454cc51fe2b3b492d314e5cd01f569bb4f1}
      - {path: in/CONTEXT.md, sha256: 660dba4e4da6fabcaed0164e532cc24a822436bc65293edd9e886b56fbcf5231}
      - {path: in/DESIGN.md, sha256: a988922426990d5539c14264c8d4f047afe5feb652c927646d30e10da3bdccc3}
      - {path: in/RAISE-C24-1.md, sha256: a97dae5b9fc048d5d72be115bf33cc3e9bdfd2af9a5eb737de3ac3f5289eeb52}
      - {path: in/RAISE-C24-2.md, sha256: afe229d9d85679a3fe128575544de4e10956f5c94811c16799a1f81d9b9f4537}
      - {path: in/RAISE-C25-1.md, sha256: fd6ef1f99134e61c63a92b9d0e2a229fff0f02081c4aeec513dfaac6fd301efb}
      - {path: in/SCOPE.md, sha256: 536161f6fac3998561f6c31a4e28a2428304cf67b30243179663c5936b4d7a9e}
      - {path: in/SOURCE.md, sha256: b72c51155af3ac55310a9734a811cb76941727cd1d397c24b5e2a886d02c2aef}
      - {path: in/TRIAGE.md, sha256: 7b3321325ff88b45d07f8973836118eab02069f724720f7627623aecbc46568c}
      - {path: in/research/REPORT-v17.md, sha256: 0fdde9399b1fc53eb8cf816a4dd97b5cbc9a5099d12d7fa0e8bfd648e34721c7}
      - {path: in/research/REPORT-v18.md, sha256: f49943e897add6b6626490eba55abdd26308571fb1d557e31218f4f54db86081}
  - repository: /home/claude/ep-ref   # fixed copies, not a Git repository
    head: "Git unavailable"
    uncommitted_paths_read:
      - {path: S3-DESIGN-NOTES.md, sha256: 818c7d54a9f043d1ce7e57f312ca27316fd459a8e419f8de5aa8e777ae6fa4f5}
      - {path: D-014.md, sha256: 38d711df74d91b3b7aafc14250c47435afd6ed96db34d84886c5925996733513}
```

Heads were rechecked before return, with the digests of DESIGN.md, CHANGE.md, TRIAGE.md, SOURCE.md and owner.ts; none had moved.

## Triage 21

## Direction

**C12 is the right repair in the right place, but its present text is not ready for a gate.** The clause added after gate 226 still leaves two histories where the same emails leave different money. As built, neither depends on reading order. I found both by building the rule as `APPROACH.md` states it and running it. Two small changes to that one clause close them.

1. **A late own statement of $0.00 must write its amount too.** `APPROACH.md` ("The cycle's own statement, read after the $0.00") writes a late amount only when it is above $0.00. So a cycle with its own $100 statement, then its own $0.00 statement, then a next statement showing $0.00 past due keeps $100 or $0 as its amount, by reading order. Drop "the amount is above $0.00" from the conditions for writing the amount. The late $0.00 still writes no balance and no closure.
2. **A late own amount must be able to lift a statement's closure that rested on a lower one.** The text says any closure stays. A fixed bill is $80 in BillTap and $150 in truth. The emails are its own $150 statement of Apr 10, $20 past due on May 3 and $0.00 past due on May 6. Payments of $100 (Apr 24) and $150 (Apr 26) are recorded, and the $150 is returned May 9. The cycle owes $50 in 21 orders and reads **paid** in 3. When the late amount leaves a dated, statement-closed cycle owing, turn the closure into its $0.00 balance, as `unclose` already does for a return.

| On a throwaway copy | Reading order decides the money, of 3,173 random histories | Of those, not so as built |
|---|---|---|
| As built (9a63d7d) | 467 | |
| C12 as the packet states it | 472 | **69** |
| With change 1 | 370 | 2 |
| With changes 1 and 2 | 368 | **0** |
| With both, and X55's prototype | 34 | 0 |

With both changes, 1,167 of 1,167 engine and store tests pass with their expected values unchanged. The numbers count my own grid. They do not say how often a user would meet this.

**One concern drives 225, 226 and this.** Since the rule reads the cycle's own amount, every place that writes, drops or replaces that amount now decides money. The rule at its scope: *the cycle's amount is what its newest own statement says, whenever that statement is read; a balance or closure from another statement never decides whether it is recorded.* Test the design against that sentence, not against the last example.

**A simpler closure test is available (yours to decide).** Let the $0.00 statement test its closure on step 5 alone, as built, instead of on the smaller figure. The special throwaway state from gate 225 is then not needed. With change 1, all 3,173 histories give the same figures either way, and the tests pass. The cost is that rows (15) and (16) of C18-12 would keep the $0.00 and read settled, instead of closing. I did not run this together with change 2.

**Add to C18-12 (21),** each in all 24 orders. K's own 10000 of Apr 10, own $0.00 of Apr 28, next $0.00 past due of May 6, 10000 paid Apr 20 and returned May 9:
- a fixed bill with BillTap at 8000: 8000;
- the same with a second 10000 of Apr 24 standing, BillTap at 12000: 2000;
- that second case on a bill that varies: 10000.

These are the limits already stated for an own $0.00 that replaced the amount; the point is one figure in every order. Add the $80/$150 history above: 5000.

**Text to correct.**
- D-016's last lines ("gives its amount whenever it is read ... and changes no newer balance") need both changes. That is the coordinator's to amend.
- "Both as before the repair", in the first limit, holds only with the statement read first. With the return read first, `f91b06b` closed the $80 case at $0.

### The stop

This is a resource stop, so no row here settles it. The recommendation is the owner's to take or leave:

> **FEAT-001-S3, cycle 18 repair**
>
> **Stage: design check of the $0.00 rule — stopped at its limit (12 of 12)**
>
> **Status: Decision needed**
>
> This repair made a paid bill show as owed when one of two payments is returned. The fix is nearly settled: the last check found two gaps, those are answered, and this review found two more of the same kind with a tested answer. It needs one more check before it can be built. Until then the slice cannot close.
>
> - **Raise:** allow 2 more design checks (14 in all), one expected and one spare. The two changes go in first.
> - **Remove:** take out the part of the repair that caused this. Bills then read "paid" when a single payment is returned, which is worse.
> - **Hold:** leave the slice stopped. Nothing is lost, and nothing after it can start.
>
> **If you do nothing:** the slice stays stopped, with the false "owed" still in the unreleased code.
>
> **Recommended: Raise — the direction has held through both checks, and the remaining gaps are in one clause.**
>
> **Raise** · **Remove** · **Hold** · **Review**

Before asking, the coordinator should check the assignment and review-round counts against DC-10's 220 and 26. The packet holds no budget record, and this folder is numbered 227. Still to run after the gate: the blind scenario and its review, a closing review, the build and its code review. Then comes X28, before cycle 19's reviewer runs, and X55 in cycle 19.

**For the owner's list at close (B2):** D-016 with its limits, including that a bill that varies with no statement amount still shows a returned payment as owed when another covers it. No row below is `owner`.

| Item | Disposition | Reason and evidence | Follow-up | decided-by |
|---|---|---|---|---|
| 226-1 | `fix-now` | **Right, and its own cases are now answered, but the clause is not complete.** With the rule as stated, all three of the gate's bill types read $0 in all 6 orders, and its $80/$150 case reads $100 in all 6. The two histories in Direction remain. In my grid, a cycle with both own statements and a next $0.00 depends on order in 298 of 1,134 cases, against 0 as built and 0 with change 1. If left out, 03:21 (R2) is broken by this repair, and one form is a false "paid". **Counter-case:** two own statements on one cycle are unusual. They are supported input, C18-12 (16) already assumes them, and rarity is not a reason. | The design owns it: changes 1 and 2, and the rows in Direction. The clause's "any closure ... stay" goes. This row clears no gate. | architect-recommendation |
| 226-2 | `fix-now` | **Right, and answered by the present text.** An assumed amount is passed over. On the gate's example (8000 assumed, 2000 also paid) the return of the 2000 owes 2000, and of the 8000 owes 8000, in both orders. The rule and D-016 now agree. **Counter-case:** 07 step 4 lists the assumed amount as an expected amount, so a user who turned that setting on could expect $0. But that amount is only the first payment that arrived, and a false "paid" costs more than a question (principle 7). | Keep the text and row (22). List it for the owner with D-016. No further mechanism. | architect-recommendation |
| 226 note 1 | `fix-now` | **Right, and met by a stated limit.** BillTap at $80, one $100 payment returned: $80 owed under the rule in both orders, $100 as built. Nothing in the emails shows the real amount. **Counter-case:** apply the rule only when another payment still stands, which would restore $100 here. But two returned $100 payments would then owe $200 on a $100 bill again. | Keep the limit and row (23). Correct "as before the repair", as Direction says. | architect-recommendation |
| 226 note 2 | `fix-now` | **Right, and answered in B3.** `amountKind` is required, and B3 names S6's `cycleViews` and the same host read. If left out, BillTap's reader and the engine could show different figures (DD-06). S6 is not built, so this is specified, not protection today. | Keep B3's sentence, and carry it into `context/CONTRACTS.md` at close. | architect-recommendation |
| C12 | `fix-now` | **Owed: this repair caused the harm.** $100 bill, two $100 payments, $0.00 past due, one returned: $100 owed as built in both orders, $0 at `f91b06b`, $0 with the rule. 05 MN-04 says such a notice "never reopens" the bill, and 03:48 and 03:68 say it stays paid. A single returned payment still owes $100 in both orders, so C10b's gain is kept. All 1,432 tests pass on the rule as stated. **Counter-case:** take C10b out instead. `f91b06b` then reads paid after a single payment is returned, when the return is read first. | The design owns it, with changes 1 and 2, then one scoped gate. No new record, card or stored field is needed. This row clears no gate. | architect-recommendation |
| X28, as widened | `ticket` | **Real, P1, silent, and older than this repair.** $100 paid May 2, returned May 3, a $100 retry scheduled May 4. A receipt dated May 2, 3, 5 or 7 confirms the retry: $0 owed, nothing shown. The same when the return is known only as a report, even when the two share a number. `f91b06b` and 9a63d7d agree on every row, and C12 does not touch it. The first ticket's premise, "not a false paid", is wrong. **Counter-case:** R3 asks when a receipt could belong to several payments, so why not here? The design named this pair and kept its rank, nothing got worse, and its cure adds a question to a genuine retry receipt. That needs its own design, and joining it here would hold C12 up. | Ticket, P1. **Scope: S3, before cycle 19's reviewer runs, as `CHIPS.md` says.** It is not put aside: D-008's gate cannot pass with it open, and moving it past S3 would be the owner's choice. Direction: ask whenever a failed payment, reported failure or failed entry also fits a receipt whose only live match is scheduled or assumed; a shared number with a return outranks an amount; the question mentions the return. Acceptance: the rows here, never Auto; control: with both numbered and the failed payment stored, it stays evidence, as today. | architect-recommendation |
| X55 | `ticket` | **Real, P2, and older than this repair.** $60 paid on a $100 cycle, $0.00 past due May 6 and June 10, returned May 9: $60 owed in 1 order of 6, $0 in 5; $0 is true. As built and with C12 the figures are the same. The second form also reproduces: own $0.00 of Apr 25, next of May 6, returned May 4: $100 in 1 order of 6. **It is the largest source of order differences left after C12** (368 histories to 34 with its prototype). **Counter-case:** it sits in the loop C12's cause came from, so take both together. Its prototype changes four pinned S-76 tests and makes a right case wrong, so it would reopen a design that is one clause from done. It errs toward owing, with an alert. | Ticket, P2. **Scope: S3, cycle 19, after C12 is built.** Carry the row that breaks the prototype: closed by $0.00 on May 6, $40 paid May 8, $0.00 again May 12, the $40 returned May 20. $0 is true; today it is $0 in 3 orders and $40 in 3, and with the prototype $40 in all 6. A lead, not tested: the older $0.00 decides which payments can be owed again, and the newer one which returns are already counted, so the cure may need both dates. S-76 needs its reviewed supplement. | architect-recommendation |

### Premises

- **S21-P1: verified (observed, run).** The rule built from the packet's text, on a copy of 9a63d7d: 1,432 of 1,432 tests, no expected value changed. `npm run typecheck` reported two errors, both from the test switches I added.
- **S21-P2: verified (observed, run).** The named rows on `f91b06b`, on 9a63d7d and on each variant, in every order (`evidence/4-rows.txt`).
- **S21-P3: verified (observed, run).** The grid, whose true figures come from my own ledger (`5-grid.txt`). With change 1 no case depends on order except those with two later $0.00 statements, which are X55's.
- **S21-P4: verified (observed, run).** 3,173 random histories, 107,628 runs, each tree given the same ones (`6-random.txt`). They compare orders, not true figures. Every decision in the first grid and random runs replayed to its own rule.
- **S21-P5: not rerun.** The adjudicator's prototype for X28, and the designer's 131,556-run sweep. Its description does not mention a cycle with both an own amount and an own $0.00 beside a next $0.00.

### Limits

- **Reach.** One monthly bill, one sender, verified mail, payments seeded as recorded. Not run: payments arriving as receipts, several bills, linked pairs, cancellations, flagged payments and other cadences. Change 2 was run on the random histories and the named rows, not on the grid.
- **The copy is not proposed code.** `3-throwaway.diff` has test switches in it.
- **Packet coverage.** Read whole: the dispatch, `TRIAGE.md`, `CONTEXT.md`, `SOURCE.md`, `CHANGE.md`, `APPROACH.md`, both gates, the integrated review and adjudication 5. `IMPACT-c13.md` was read nearly whole. Read in part: `CHIPS.md` (X28, X38 to X43, X55), `DESIGN.md` (overview, non-goals, basis, C10b, C12, row C18-12, Slice 5 to residuals), `SCOPE.md` (Triage 20). That is short of the full read the preset asks for.
- **Independence.** This run is on Opus. The packet does not name the model that wrote C12, so independence cannot be stated.

### Provenance

```yaml
status: complete
consult_mode: delegated
model: claude-opus-5-6
requested_model: opus
requested_effort: xhigh
model_note: runtime model as reported to this session; the effort setting cannot be confirmed from inside it
tree:
  - repository: /home/claude/ep-c12
    head: "HEAD 9a63d7dda8f396226254044be333b8acb185de43"
    uncommitted_paths_read: []
    # clean; sha256 of files read: src/engine/combine.ts 83f0f173, decide.ts 804c6cfc, state.ts 95f2949c,
    # relate.ts b994a316, owner.ts 0cb436f8, src/app/types.ts de65e334; specs 03, 05 and 07 at the cited lines
    # also run: the src copy of f91b06bc17197723cd85dcfa5470a7666c38262e at /home/claude/ep-f91
  - repository: /home/claude/s3
    head: "HEAD 53622a82383e952154646a84044c6991dd266589"
    uncommitted_paths_read:   # working-tree, uncommitted; under items/FEAT-001-S3/fix-C18/dispatch/227-architect-stop-18/
      - {path: in/APPROACH.md, sha256: 3ea207497beb7c031bdec3eece16205930814195eeee4de5d85624a1b2765d7c}
      - {path: in/C18-ADJ-5.md, sha256: 55501d1efcfacb114fba6a96a7779cac69525387874f92e628c0c0d058588950}
      - {path: in/C18-INTEGRATED-REVIEW-1.md, sha256: c30e6afa57e6692e635570cc15da680149f7690f9aa328d013851be21daf2183}
      - {path: in/CHANGE.md, sha256: 95fb8a06c4131f2e42094051ca3ed817924902a19d2348c318ddef486c915631}
      - {path: in/CHIPS.md, sha256: abddabf781cc94d3babe6d815584295b4f9b8dd0172b7986ae4bc1aaaa42ee00}
      - {path: in/CONTEXT.md, sha256: 55019af66123295c03fcc0841c542847b59334e0726f5490d2561ad27446d605}
      - {path: in/DESIGN.md, sha256: ab256c1c6b62befbe8f7a3cb9d28d7995b7f3d12bb0fe820d30ec07824310112}
      - {path: in/GATE-225.md, sha256: 68792161503e02ca0fe2fc7271ff826d778f9ff462abbe8fba10bbbc70877033}
      - {path: in/GATE-226.md, sha256: 14ec0a60d7e844e16fc7e8c6ee890eb05952270836d0aea3de298d7698247fed}
      - {path: in/SCOPE.md, sha256: 6e8a6dece2516b4c11f448637c5d5623069ecb3ac15c7e3d7d8036de2bbe720f}
      - {path: in/SOURCE.md, sha256: b72c51155af3ac55310a9734a811cb76941727cd1d397c24b5e2a886d02c2aef}
      - {path: in/TRIAGE.md, sha256: 4d9f917cd8ee54615a7f1211ad6a149e4c34180dabd6bd06b4c37190350506c1}
      - {path: in/research/IMPACT-c13.md, sha256: 4df17d0b031204dafdfd072e343e4511b52d01d3c9cf2bee0d019249dbe908d4}
  - repository: /home/claude/ep-ref   # fixed copies, not a Git repository
    head: "Git unavailable"
    uncommitted_paths_read:
      - {path: D-014.md, sha256: 38d711df74d91b3b7aafc14250c47435afd6ed96db34d84886c5925996733513}
      - {path: D-016.md, sha256: 1cde736ce7e868f03d703a6bcb393f2494478e88cc1812132dfe8b35255a0bc2}
```

The `ep-c12` head and the source digests were rechecked before return and had not moved.

## Triage 22

## Direction

**C12 as now written answers all four gate findings, and I found no new wrong figure in it.** I built the rule from the packet's text, without the designer's patch, and ran it beside 9a63d7d and `f91b06b`. It is ready for one more gate. Stop adding to it: what is still wrong around it is older, and belongs to the tickets below.

13,000 random histories, 6 reading orders each, against the biller's true balance:

| | C12 as written | As built (9a63d7d) | Before the repair (`f91b06b`) |
|---|---|---|---|
| No added charge | all 38,202 runs right | 3,981 too high | wrong in some orders |
| A charge a past-due notice showed, read by date | all 4,347 right | 77 too high | all right (seeds 1 and 7) |
| The same, shuffled | 259 of 21,735 too low | 279 too low, 395 too high | wrong both ways |
| A paid bill made to owe in silence | 0 | 986 | 0 (seeds 1 and 7) |

- In the two seeds I broke down (1 and 7), all 178 low results are the same as built, and none of those histories holds a $0.00 statement. They are X56.
- No history that agreed in every order as built disagrees now.
- A charge no notice showed can still be too low. That is the stated limit.

**One concern drives 231, 234-1, 235-1, 235-2, X55, X56 and X60: which figure the cycle rests on, and as of what date.** C12 answers it for a $0.00 balance only. The rule at its full scope is 03:161's: *the newest dated figure the biller gave is the balance, whichever email is read first.* I tried that form for past-due figures, with or without a $0.00 (seeds 2 and 7). No shown charge was too low, and no history depended on order. Of the built engine, record and store tests, only S-28 fails, as it already does under C12. **Do not fold it into C12.** It changes cycles C12 leaves alone, and in 178 steps an ignored notice lowered what is owed, so it needs an outcome of its own. It is the lead for X56.

**X56 is ranked too low.** Its first form is a false "paid" on an ordinary history (row X56). So is X60, which needs no return and no odd reading order. Both are P1.

**Text to correct before the gate** (yours to word):
1. *Two figures of one date, both newer than the $0.00.* "The newest one" does not say which counts. I took the larger, as C12b does for amounts. State it, in the design and in D-016.
2. *A return dated only by when it was sent.* `balanceAsOf` (`decide.ts:453`) still reads the $0.00's date when a newer figure is the balance. $100 paid Apr 21, $0.00 of May 4, a $130 notice of May 10, $130 paid May 12, a return of the $100 sent May 7. Notice before the $130 receipt: the bill stays paid. After it: BillTap asks. The same as built, and it only asks. Read the newer date, or add it to the limits.
3. *`CHANGE.md`, C12c, "Unchanged".* It still says which notices reopen, alert or are ignored does not change. Its own later sentences change that.
4. *B2 does not list the new alert.* A statement that makes a paid bill owe now raises `payment_reopened`, which 03:250 gives to Reopen only. Add it for the owner, with C12's limits.
5. *The X60 limit, "as before the repair".* True when read by date. In 144 of 360 orders `f91b06b` gave the right $40; C12 gives $0 in all 360.

**Impact research.** Round c15 came before the changes made after gates 234 and 235. In the source, only `rules.ts` reads `contradicts` (`:120`, `:124`, `:143`), and nothing built consumes the effects. I see no need for another round on those grounds.

### The stop

This is a resource stop, so no row here settles it. The recommendation is the owner's to take or leave:

> **FEAT-001-S3, cycle 18 repair**
>
> **Stage: design check of the $0.00 rule — stopped at its limit (16 of 16)**
>
> **Status: Decision needed**
>
> This repair made a paid bill show as owed when one of two payments is returned. Each recent check found a gap in the fix. The last four are now answered, and a separate rebuild of the rule found no new one in 13,000 test histories. The fix still needs a passing check before it can be built.
>
> - **Raise:** allow 2 more design checks (18 in all), one expected and one spare. No new behavior goes in first, only wording.
> - **Remove:** take out the part of the repair that caused this. Bills can then read "paid" after their only payment is returned, which is worse.
> - **Hold:** leave the slice stopped. Nothing after it can start.
>
> **If you do nothing:** the slice stays stopped, with the false "owed" still in the unreleased code.
>
> **Recommended: Raise — the rule now holds on every case the checks raised, and the rest is older and has its own tickets.**
>
> **Raise** · **Remove** · **Hold** · **Review**

- **A line for the next gate, as counsel.** C12 owes three things: the right figure by date wherever a notice showed the charge, no reading-order difference that was not there as built, and no paid bill made to owe in silence. A finding outside those belongs to X55, X56 or X60. A finding inside them blocks.
- **Records to check before asking.** `SOURCE.md` records a re-gate limit of 12 (DC-9) and 220 assignments (DC-10). It holds no owner answer raising re-gates to 16, and no budget record. This folder is numbered 236. Show the owner the other counters too.
- **After C12:** X28, X56 (a) and X60 before cycle 19's reviewer runs. D-008's gate cannot pass with any of them open.
- **Settled without the owner:** none in this triage. No row is `owner`.

| Item | Disposition | Reason and evidence | Follow-up | decided-by |
|---|---|---|---|---|
| 234-1 | `fix-now` | **Right, and answered.** The statement's amount is no longer worked as a balance of its date. $100 statement, $100 paid the day before, on or after its date, $100 paid later, $0.00, the first returned: $0 in all 60 orders each, `fixed` and `varies`. As built, $100. Left out, MN-04 fails on a payment made the day the bill arrives. **Counter-case:** the biller may have netted that day's payment. The engine already reads that payment as paying the statement, so the return is covered by the other one. | Keep the text and row (27). The restated bill it gives up is X60. This row clears no gate. | architect-recommendation |
| 234-2 | `fix-now` | **Right, and answered.** On the gate's history the return says "stays paid", then the late notice is `R6.past_due.reopen` with `payment_reopened`, $20 owed. No paid cycle was made to owe in silence in 78,000 runs, by a notice or a statement. Left out, a user told "paid" is never told otherwise. **Counter-case:** 03:250 gives that event to Reopen only, so a statement raising it is new. It carries out 03:67's purpose with an event that exists, and D-016 records it as a proposed rule. | Keep the text and row (28). List the statement's alert in B2 (Direction, 4). | architect-recommendation |
| 235-1 | `fix-now` | **Right, and answered.** The gate's history: $50 owed, then the late notice is `R6.open.alert` with `payment_failed`, $70 owed. The same notice read twice is ignored the second time. $70 in all 1,260 orders. No ignored notice raised what is owed in the 30,000 runs that counted it. **Counter-case:** the user may get a high alert for an old notice. What they owe has just gone up, and 03:52 prescribes the alert. | Keep the text and row (30). Correct C12c's "Unchanged" line (Direction, 3). | architect-recommendation |
| 235-2 | `fix-now` | **Right, and answered.** $30 in all 360 orders, on both kinds of bill; as built and at `f91b06b`, $0 in 120. **Counter-case:** it is older than the repair, so it could go with X56. But C12 stores this very figure, 03:161 says the newer one replaces, and the clause is small. Without it, 92 shuffled runs of seed 2 are low instead of 81. | Keep the text and row (29). State the same-date tie (Direction, 1) and the sent-dated return (Direction, 2). | architect-recommendation |
| 235, its notes | `fix-now` | **All four are met by text.** The fee paid promptly and the settling mark are now stated limits (row 31). B3 names the figures' treatment on Disconnect and on "Delete email data". X55 and X56 are described. I ran the fee case: $0, against $30 as built and a mix of $0 and $30 at `f91b06b`. I did not run the settling mark. **Counter-case:** the fee limit is a false "paid". No email in that history shows the fee, so no rule here can see it. | No mechanism owed. Carry B3's sentence into `context/CONTRACTS.md` at close, and put the limits in B2. | architect-recommendation |
| C12 | `fix-now` | **Owed: this repair caused the harm.** $100 bill, two $100 payments, $0.00, one returned: $100 as built, $0 with the rule, in all 60 orders. A single returned payment still owes $100 in all 12. No new evidence changes Triage 21's call. **Counter-case:** take C10b out. `f91b06b` then reads $0 in 4 of those 12. | The design owns it. One scoped gate, after the wording above. A bill that varies with no known amount still owes a covered return: a stated limit, never too low. This row clears no gate. | architect-recommendation |
| C12b | `fix-now` | **Owed with C12.** Once a $0.00 cycle reads its amount, reading order must not choose the amount. With the late write taken out, 100 of 4,000 histories depend on order that did not as built, and some runs owe too much. With it, none. **Counter-case:** it adds stored dates for a rare second statement. Rarity is not a reason, and a rule without the date fails at three statements (gate 228). | The design owns it. S6's writer follows `applyChanges` (B3); S6 is not built, so that part is specified only. No stored record is affected: exposure: none held (DF-01, 2026-12-07). | architect-recommendation |
| C12c | `fix-now` | **Owed with C12.** Without it C12 gives a new false "paid" on the spec's own example (07:383), even read by date: 20 of 1,313 date-order runs are low, against 0 as built. With it, $20 in all 2,520 orders. **Counter-case:** a new stored set and a new change kind are a lot for one arm of the arithmetic. A smaller form, turning the rule off after any notice, makes a bill paid late owe a covered payment again. The set is also what X56 needs. | The design owns it, with the wording in Direction. No migration is owed: exposure: none held (DF-01, 2026-12-07). | architect-recommendation |
| X28, as widened | `ticket` | **Real, P1, silent, older.** Rerun: $100 returned May 3, a retry scheduled May 4, a receipt of May 2, 3, 5 or 7 with no number. `R9.same_payment`, $0 owed, no card, on all three trees. No evidence changes Triage 21's call. **Counter-case:** fix it here, since the gate cannot pass with it open. It is receipt matching, which C12 does not touch, and it would hold C12 up. | Ticket, P1. **Scope: S3, before cycle 19's reviewer runs.** Direction and acceptance as in `CHIPS.md` and Triage 21. Moving it past S3 would be the owner's choice. | architect-recommendation |
| X55 | `ticket` | **Real, P2, older.** $60 paid, $0.00 twice, the return dated between them: $60 owed in 3 of 12 orders, $0 in 9; $0 is true. The same on all three trees. It owes too much, never too little, in this form. **Counter-case:** C12 adds a form of it (a notice dated between the two $0.00s). The designer drew that once in 6,106 histories. I drew no new order difference in 13,000. | Ticket, P2. **Scope: S3, cycle 19,** designed with X56: both ask which date the balance is as of. Keep the row that breaks the prototype. S-76 needs its reviewed supplement. | architect-recommendation |
| X56 | `ticket` | **Real, older, and P1 in form (a), not P2.** $100 paid Apr 21, a notice of May 10 showing $35 past due, $35 paid May 12 and returned May 16. When the $35 receipt is read before the notice, and the return after it, BillTap says the bill stays paid with $35 owed: 4 of 12 orders, on all three trees. That is 235-2 without a $0.00. **Counter-case:** C12 now stores the figure, so finish it here. The one-line form worked in my runs, but it changes cycles with no balance and lets an ignored notice lower the debt. That needs its own outcome, research and gate. | Ticket. **Split it. (a): P1, S3, before cycle 19's reviewer runs.** Lead: the newest dated figure is the balance, with or without a $0.00. Its design must say what a notice that lowers the debt is called. Acceptance: $35 in all 12 orders; the bill never "stays paid"; `CHIPS.md`'s own form (a) gives one figure in every order, $20 by 03:161 read literally. **(b) to (d): P2, S3, cycle 19,** with X55 and T-X15. | architect-recommendation |
| X58 | `ticket` | **Real, P2, older.** Two bills of one sender, a $50 past-due notice of May 20: the card offers June 1 for both, and the overdue cycle is May 1. The same on all three trees. 02:201 counts a past due for the previous cycle. **Counter-case:** it only asks, so nothing changes by itself. But the user cannot give the right answer, and any answer acts on the wrong cycle. | Ticket, P2. **Scope: S3, cycle 19.** Direction: the picker uses `pastDueCycle` for each candidate, as one owner does. Acceptance: May 1 for each bill; a bill with no earlier cycle is not offered; one owner unchanged. | architect-recommendation |
| X60 | `ticket` | **Real, P1, older, and the plainest false "paid" here.** $100 statement, $60 paid, a newer statement of $40: $0, paid, nothing shown, in all 6 orders on all three trees. **Counter-case:** C12 loses the one step that recovered it ($40 to $0 when the $40 payment is returned after a $0.00), so it is partly this repair's. But the bill already read paid before that step, and reading the amount as a balance brings 234-1 back. The cure must tell a remainder from a repeated bill. | Ticket, P1. **Scope: S3, before cycle 19's reviewer runs.** A lead, not tested: a newer amount equal to what the older one still left owed on that date is what is left; anything else that lowers it is asked, or errs toward owing (principle 7). It has to hold in every order, so one stored amount may not be enough. Acceptance: `CHIPS.md`'s four rows, and C18-12 (25) then becomes $40. A rule the specs do not state goes on the owner's list. | architect-recommendation |

### Decision records

- **C12 with C12b and C12c.** Keep the rule as written; add no mechanism. Scope: a cycle whose balance is $0.00. Rationale: 05 MN-04, 03:21, 03:161, 07:383. Alternatives rejected: C12 without C12b (new order differences); without C12c (false "paid" by date); without 235-2's clause (low by reading order); the full-scope rule now (changes cycles outside the delta, with no outcome for a lowered debt). decided-by: architect-recommendation. Premises: [S22-P1, S22-P2, S22-P3, S22-P4].
- **X28, X56 (a), X60.** P1 tickets inside S3, before cycle 19's reviewer. Alternatives rejected: `fix-now` (outside C12's required behavior, each with its own mechanism); `unreachable` (ordinary emails produce each). decided-by: architect-recommendation. Premises: [S22-P2, S22-P5].
- **X55, X56 (b) to (d), X58.** P2 tickets, S3, cycle 19. decided-by: architect-recommendation. Premises: [S22-P2, S22-P5].

### Premises

- **S22-P1: verified (observed, run).** My build passes 1,237 of 1,238 engine, record and store tests. The one failure is S-28's change list, as the design says. The other suites and the type check were not run; my fields are optional and loosely typed.
- **S22-P2: verified (observed, run).** The gates' and tickets' named rows in every order, on three trees (`evidence/4-rows.txt`).
- **S22-P3: verified (observed, run).** Three seeds, 13,000 histories (`evidence/5-sweeps.txt`). The pre-repair tree ran on seeds 1 and 7 only. The third seed adds user entries, cancellations and own statements with no amount. A decision was replayed in every tenth history, and none differed.
- **S22-P4: verified (observed, run).** The rule with parts removed and in its full-scope form, on seed 2; the full-scope form also on seed 7.
- **S22-P5: verified (source).** 02:201, 03:52, 03:67, 03:161, 03:250, 07:383, 05:441 read at 9a63d7d.

### Limits

- **Reach.** One monthly bill of $100, one sender, verified mail, payments placed on record rather than read as receipts. Not run: a move to a replacing occurrence, linked pairs, flagged payments, minimum-due targets, probation, the record codec's new fields. The figures count my own grid, not how often a user meets a case.
- **The copy is not proposed code.** `evidence/1-throwaway.diff` has test switches in it.
- **Packet coverage.** Read whole: the dispatch, `TRIAGE.md`, `CONTEXT.md`, `SOURCE.md`, `CHANGE.md`, all four gates, adjudication 5 and D-016. In part: `APPROACH.md` (this delta and the start of the next), `DESIGN.md` (C12, C18-12, Slice 5, B2, B3, residuals), `CHIPS.md` (X28 to X60, not every entry), `SCOPE.md` (Triages 20 and 21), `IMPACT-c15.md` (its last part). `IMPACT-c14.md` was not read. That is short of the full read the preset asks for.
- **Independence.** This run is on Opus. `roles/claude.yaml` pins the architect to another model when the coordinator runs on Opus. The packet does not name the coordinator's model, so independence cannot be stated.

### Provenance

```yaml
status: complete
consult_mode: delegated
model: claude-opus-5-6
requested_model: opus
requested_effort: xhigh
model_note: runtime model as reported to this session; the effort setting cannot be confirmed from inside it
tree:
  - repository: /home/claude/ep-c12
    head: "HEAD 9a63d7dda8f396226254044be333b8acb185de43"
    uncommitted_paths_read: []
    # clean; sha256: src/engine/combine.ts 83f0f173, decide.ts 804c6cfc, state.ts 95f2949c, rules.ts efcc23c6,
    # src/records/records.ts a465532f
    # also run: the src copy of f91b06bc17197723cd85dcfa5470a7666c38262e at /home/claude/ep-f91
  - repository: /home/claude/s3
    head: "HEAD c91b2eed67f4f5bf8ffd8dbe63e88d89b9bdc099"
    uncommitted_paths_read:   # under items/FEAT-001-S3/fix-C18/dispatch/236-architect-stop-19/; working-tree, uncommitted (untracked)
      - {path: in/APPROACH.md, sha256: d46bba267d9f24aaad07d9c19d8d36b35921fc2cda41e8c7350b36cc6d132f97}
      - {path: in/C18-ADJ-5.md, sha256: 55501d1efcfacb114fba6a96a7779cac69525387874f92e628c0c0d058588950}
      - {path: in/CHANGE.md, sha256: dc389a139ccdf16ce3df98750fcb1b06eef9b31f4eed2485a107532202a3f39a}
      - {path: in/CHIPS.md, sha256: 3e603412f3de89a068b435c9f727dc0d059d70989871cc794af283e7e1a9ed6a}
      - {path: in/CONTEXT.md, sha256: 55019af66123295c03fcc0841c542847b59334e0726f5490d2561ad27446d605}
      - {path: in/DESIGN.md, sha256: 3cd889da3118e6bef53672f439ee0108adde1ce83d4746904f79109e4ba710eb}
      - {path: in/GATE-228.md, sha256: b3802e5bfa5ba011bc14a73beaff6d2767067de2c5b6ea56fbc1896df330b475}
      - {path: in/GATE-231.md, sha256: 9b0be9ba25d8b9c48c6852a321963c1cb05d3b41bc35d61176f7192863b98098}
      - {path: in/GATE-234.md, sha256: 8f1bcd6770cd9bad54cdcd46ab9006c2fcece69c1235d4dab1b2fcb948414226}
      - {path: in/GATE-235.md, sha256: c59ab84b8ce58ad8e586493aaeefb0ae57c14d7da40d0683d52235e9db678c86}
      - {path: in/SCOPE.md, sha256: d149bcaee1b790dbdbde7a29c47a6333730b904e2225ad528d94cca48908f35e}
      - {path: in/SOURCE.md, sha256: b72c51155af3ac55310a9734a811cb76941727cd1d397c24b5e2a886d02c2aef}
      - {path: in/TRIAGE.md, sha256: f74610835e191b06ba97ea3850384549d7ee857a18d1fa80d0f9b995807d335c}
      - {path: in/research/IMPACT-c15.md, sha256: 88b5d2a21a44f73ca3b61e44bc10e68fbf0d4ec2fbc98f8adeda658fb6bd9d61}
  - repository: /home/claude/ep-ref   # fixed copies, not a Git repository
    head: "Git unavailable"
    uncommitted_paths_read:
      - {path: D-016.md, sha256: e8ddfe0f977dfa97dc590ef90743d9e86b28895b17e0a0b189e54231b8a364ed}
```

## Triage 23

## Direction

**C12 is the right repair, but its answer to "which payments does a statement already count?" is not the right size.** I built it from the packet's text and ran it beside 9a63d7d. It gives the design's figure on all 38 histories of row C18-12 that I ran. It also gives **two new false "paid" results that no limit names**. Both sit in the clauses that gates 254 to 257 folded. A fifth check would rightly block on them.

**Make it smaller.** A smaller rule closes both and errs toward owing where the records cannot tell. On the same histories it is right slightly more often than the written one.

### The new wrong figures

Every order in which a payment is read before its own return. "Before" is `f91b06b`.

| | History | True | As built | C12 as written |
|---|---|---|---|---|
| **N1** | BillTap has the bill at $50, `fixed` or `unset`. Own statement $100 (Sep 28). $50 paid Oct 2, marked in BillTap Oct 4. Own statement $50 (Oct 3). $50 paid Oct 8. Own $0.00 (Oct 20). The Oct 8 payment is returned Oct 22 | $50 | $50 in all 360 | **$0 in all 360**, "the bill stays paid" |
| **N2** | BillTap $100. Own $130 (Sep 28). $30 paid Oct 2, marked Oct 4. Own $100 (Oct 3). $100 paid Oct 8. Next statement's $0.00 (Nov 5). The $100 is returned | $100 | $100 in all 360 | **$70 in all 360**; also with the first statement unread |
| **N5** | BillTap $100. $100 paid Oct 9. Own $0.00 (Oct 11). A new $100 charge, own $100 (Oct 14). $100 paid Oct 20. Next $0.00 (Nov 5). That payment is returned | $100 | $100 in all 360 | **$0 in 300, $100 in 60** |
| **N6** | N5 with an own $100 of Sep 28 read too | $100 | $100 in all 2,520 | **$0 in 2,100** |

- **N1 and N2** are gate 256's M1 and gate 257's ME-2 together. The five-day clause applies only where BillTap's amount is *not* the statement's. The payments to choose from are only those dated by the statement. A mark two days late falls through both. With the mark dated Oct 2, both histories are right.
- **N5 comes from the fold of 257's ME-1.** The payment that settled the $0.00 is "exactly the statement's amount", so it is taken to have crossed. Without that exception N5 is $100 in all 360.
- **N6** is older in the design: an own $0.00 is dropped from the list unless it is the first.
- **N7, close to a stated limit:** gate 256's own A2 with the $100 statement undated. True $50, as built $50, written $0, in all 360. The limit for an undated statement beside a dated one covers it only loosely.

**One concern drives all four gates and these.** The text asks the amounts to say which payments are inside, then adds a clause each time they cannot. The rule at its right scope: *a payment dated by a statement is inside it, unless the records show that it is not.* That is 03:161 and MN-62, read as they stand.

### The smaller rule

1. **Under a $0.00.** A statement's amount already counts every payment dated by it or in the five days after it. The one exception is a payment of exactly that amount, within five days either side, on a bill not marked as varying, where BillTap's amount *and every amount the cycle's own statements gave up to then* are that same amount. An own $0.00 and an undated amount count among those. Step 5 then works as today. An amount with no readable date, with no dated one beside it, is known only where they all agree.
2. **A later own statement** has taken in the payments that account for it to the cent. Where none do, it has taken in every payment dated by it.
3. **An own $0.00** has taken in every payment dated by it, wherever it stands in the list. Beside another amount of its own date it is left out: the larger stands, as today.
4. **All else in C12 stays:** the smaller of the two figures, the floor that only raises, the notices, the closures, the alerts, one order over amounts.

*It removes:* "nearest", the larger of two sums as near, the exception for a payment that crossed, "not a payment the statements show was taken in", the two five-day branches, and "a $0.00 only as the first".

*It stores* every own $0.00 in `ownStated`, and undated amounts, read only by the agreement test. No migration is owed: exposure: none held (DF-01, 2026-12-07).

*Tests.* 1,362 of 1,364 `src` tests pass, on the written rule and on this one. The two failures are the declared change lists, S-28 and S-75 G.

160,000 histories true to a biller's ledger, four reading orders each:

| Of 640,000 runs | As built | As written | Smaller |
|---|---|---|---|
| Right | 553,577 | 574,747 | **576,353** |
| Reads paid with money owed that an email showed | 11,738 | 5,482 | **4,747** |
| A paid bill reads owed | 14,365 | **7,411** | 7,876 |
| Newly too low, every charge shown | | 261 | 249 |
| Newly makes a paid bill owe | | **244** | 353 |
| Takes a paid bill to owing in silence | | 0 | 0 |

- Of the 249, 240 are BillTap's amount being wrong with no email showing more, a stated limit. The other 9 are N4 below, the same limit with a first statement never read, and one X55 case.
- The counts describe my grid, not how often a user meets a case. Few draws hit N1 or N5: I found N1 in the text and confirmed it by run.

**What it gives up.** Each is too much, never too little, and lasts until a later $0.00. A paid bill gets the high alert.

| History | True | As built | Written | Smaller |
|---|---|---|---|---|
| $100 paid Oct 4, own $110 of Oct 5 with a new charge; the payment had not posted | $10 | $10 | $10 | **$110** ($210 if that payment is then returned, true $110) |
| $100 paid, a new $30 charge paid the day before an own $30 shows it | $0 | $0 | $0 | **$30** ($60 if the $30 is then returned, true $30) |
| $80 paid on $100, then own $80 (a corrected bill) | $0 | $0 | $0 | **$80** |
| Fixed $100, own $100 of Sep 28, $60 paid Oct 1 and $40 Oct 2, $40 again Oct 10, $0.00, the last returned | $0 | $40 | $0 | **$40** |

In the first three the same emails also fit a payment that had posted and a new charge. The written rule guesses paid. It gains the other way: $95 owed after $100, $20 paid and a $15 fee reads $95, where the written rule pins $75.

**Other forms I tried.**
- *Every payment by its date, no sets:* fewer false "paid", but 109 runs in 60,000 make a paid bill owe, against 21. An ordinary crossing, gate 255's $60, is one of them. Rejected.
- *The nearest set, without the exception:* right on N5, still guesses paid near a payment's size.
- *All or nothing under a $0.00:* no safer, and it reopens more covered bills.

### Limits the text must state, with either rule

1. **N4. A second charge of exactly the payment's amount.** Own $100 (Sep 26), $100 paid Oct 7, own $100 (Oct 9) for a new charge, $100 paid Nov 2, $0.00, returned: $0 against a true $100, as built $100. **New, and too little.** The emails are the same as a reminder that crossed its payment, and MN-04 governs that one. The text now calls a near-size charge "as built"; under a $0.00 it is not.
2. **X60 with a late mark.** $100, own $40 of Oct 5, the $60 marked Oct 6: $0 against $40, as built. Older, and not stated. Letting an exact set reach five days past the statement closes it. Yours to decide; I would state it.
3. **A notice that crossed a payment.** The figure is as built only when read by date. In other orders it is newly $40 against $0: too much.
4. **An entry the user adds after the return, for the returned payment itself,** counts as a second payment: $0 against $100. As built $100 with a $0.00, and $0 without one.

### The three questions

1. **Right size?** No. Use the smaller rule above.
2. **Any wrong figure a check would rightly block on?** Yes: N1 and N5 (false "paid"), N6 with N5, and N2 (too low). All are new and unstated. The smaller rule gives the true figure on each in every order. After it, the new ones I found that no limit names are N4 and limit 4. Each needs a sentence.
3. **How much more?** Below, with the margin apart.

### What must still close inside S3, and in what order

1. **C12 in the smaller form, with C13 and X61's one line.** X61 is worse than its ticket says, and partly this repair's (its row).
2. **X55 with what is left of X56,** one design, with T-X15 and T-X16: all ask which date and figure a balance rests on.
3. **X62.** It is T-X2 (a) again. Merge them.
4. **X58.** It is T-X4 (ii) again. Merge them.

All four come before cycle 19's blind reviewer runs. D-008's gate passes only with nothing above P3.

### The stop

This is a resource stop, so no row here settles it. The recommendation is the owner's to take or leave:

> **FEAT-001-S3, cycle 18 repair**
>
> **Stage: design check of the $0.00 rule — stopped at its limit (24 of 24)**
>
> **Status: Decision needed**
>
> This repair made a paid bill show as owed when one of two payments is returned. The last four checks each found a gap in how the fix decides which payments a statement already counts. This review found two more, where a bill reads paid with money owed. A smaller rule closes them. Where the emails cannot tell, it says "owed", so a paid bill can sometimes show as owed, with an alert, until the next $0.00 statement.
>
> - **Raise:** use the smaller rule, and allow 6 more design checks (30 in all), 3 more review rounds (36) and 20 more assignments (285). About half of the checks and reviews is margin.
> - **Accept:** leave this part as built and list the false "owed" as a known limit. Two related gaps, where a bill reads paid with money owed, still need their own fixes.
> - **Hold:** leave the slice stopped. Nothing after it can start.
>
> **If you do nothing:** the slice stays stopped, with the false "owed" still in the unreleased code.
>
> **Recommended: Raise, with the smaller rule. The harm is this repair's own, and the smaller rule closes the gaps the checks found, at the price of the "owed" results above.**
>
> **Raise** · **Accept** · **Hold** · **Review**

**What the numbers rest on.** They are my estimate.

| | Left now | Expected | Margin | Ask |
|---|---|---|---|---|
| Design checks | 0 of 24 | 2 for C12, 1 for X55 and X56 | 3 | 30 |
| Review rounds | 2 of 33 | 2 for C12, 1 for X55 and X56 | 2 | 36 |
| Assignments | 7 of 265 after this one | 11 for C12, C13 and X61; 9 for the rest | 7 | 285 |
| Impact rounds | 3 of 20 | 1 for the changed stored set, 1 for X55 | 1 | no raise |

- **Do not read this as a promise.** Triages 21 and 22 each asked for 2 checks; 4 and 8 were used. Of the last 12 checks 2 cleared C12, and a closing review reopened it both times.
- Patching N1, N2, N5 and N6 into the written text needs the same steps, and keeps the clause that has failed four times.
- I assumed the work on X55 and X56 counts against these same limits. If cycle 19's fix has its own, ask for less.

**A line for the next gate, as counsel.** Under a $0.00, C12 may read lower than as built only where BillTap or the statements show the whole bill, or a stated limit says so. A new figure that is too low and unstated blocks. One that is too high blocks only if no limit names it or it comes in silence.

| Item | Disposition | Reason and evidence | Follow-up | decided-by |
|---|---|---|---|---|
| 254-1, a remainder stated twice | `fix-now` | **Right, and answered.** $50 in all 360 orders, written and smaller. **Counter-case:** a reminder can be the whole bill. Then the figure errs toward owing, as built. | Keep its rows. The smaller rule answers it with sentence 1 alone. This row clears no gate. | architect-recommendation |
| 254-2, when BillTap's amount can vouch | `fix-now` | **Right, and answered only in part.** Equality is needed but is not enough: N1 has equality and is wrong. **Counter-case:** an own $100 already tells BillTap that $50 is not the bill, and the written rule hears that only through payments dated by the statement. | Sentence 1: every own amount must agree too. Add N1 and N2 as rows, each in every order. | architect-recommendation |
| 254-3 to 254-5, which payments, the limits, the rows | `fix-now` | **Right, and met by text.** Two payments before one statement: $0 in all 60. **Counter-case:** none found. | Keep "every payment that fits". Rewrite the limits for the smaller rule. | architect-recommendation |
| 255-1, a send-dated return | `fix-now` | **Right, and answered.** $60 in all 60 orders, decided and not asked. **Counter-case:** none found. | Keep the text and row (40). | architect-recommendation |
| 255-2, a statement that crossed a payment | `fix-now` | **Right.** $0 in all 24 orders with either rule. With a new charge on top, the smaller rule reads $110 against $10. **Counter-case:** that is worse than as built, with a false alert. True, but the same emails also fit $110 owed, and principle 7 ranks the errors. | Sentence 2. State the $110 limit. (44)'s $10 becomes $110, and its $75 becomes $95. | architect-recommendation |
| 255-3, last month's payment | `fix-now` | **Right, and met by a stated limit.** The records are those of a bill paid twice, so MN-04 governs. **Counter-case:** it is a false "paid". Nothing on record can tell it apart. | Keep the limit. | architect-recommendation |
| 256 M1 | `fix-now` | **Right, and not closed.** Its own rows give $50 and $100. The same history with the mark dated two days late gives $0 (N1). An own $0.00 in the list opens N5 and N6. **Counter-case:** a late mark is the user's slip. 03:33 accepts it, and gate 257 called it ordinary. | Sentences 1 and 3. | architect-recommendation |
| 256 M2 | `fix-now` | **Right, and answered for one undated statement.** $30, $200 and $130 as true. With a dated one beside it, N7 remains. **Counter-case:** a stated limit nearly covers N7. But an email BillTap read showed $100, and one stored amount closes it. | Keep the text. Keep undated amounts for the agreement test. | architect-recommendation |
| 256 M3 | `fix-now` | **Right, and answered by a definition that is too large.** "Nearest" needs a tie rule, a floor and an exception. "To the cent, else all" needs only "the earliest first" for equal sums. **Counter-case:** nearest makes fewer paid bills owe (244 runs against 353). It also leaves more bills reading paid with money owed (5,482 against 4,747). | Sentence 2. | architect-recommendation |
| 257 ME-1 | `fix-now` | **The finding is right; its fold is not.** The exception gives $0 as asked and opens N5. **Counter-case:** an ordinary user pays a new charge as soon as they see it, and now reads $30 owed. The gate itself allowed a limit "with its direction (too much)". | Take the exception out. State the $30 limit. (46)'s first figures become $30 and $60. | architect-recommendation |
| 257 ME-2 | `fix-now` | **Right, and closed only where BillTap's amount differs from the statement's.** Its own histories give $40 in every order. N1 and N2 are the other half. **Counter-case:** where the amounts agree, a payment just after the statement usually pays it. The smaller rule still takes off one of exactly the amount. | Sentence 1. | architect-recommendation |
| 257, notes N1 to N4 | `fix-now` | **All right.** The first is answered: $130 in all 12. The other three are wording. **Counter-case:** none; they change no figure. | Keep them. Add the four limits in Direction. | architect-recommendation |
| C12 | `fix-now` | **Owed, in the smaller form.** This repair made the harm: $100 paid twice, $0.00, one returned, reads $100 as built and $0 with either rule, in all 60 orders. **Counter-case for keeping it as written:** it is drafted, tried, and leaves fewer paid bills reading owed. But it has two unstated false "paid" results that the engine as built does not have. **Counter-case for stopping here:** as built errs only toward owing. But MN-04 says "never", X60 stays a false "paid", and D-008's gate cannot pass. | The design owns it: rewrite "What a statement's amount leaves" and "What the newest own statement leaves", D-016's matching lines, C12e, and rows (36), (38), (44) and (46). One impact round for the stored set, then one scoped gate. List the four "owed" results for the owner (B2). This row clears no gate. | architect-recommendation |
| X55 | `ticket` | **Real, P2, older.** Form 1: $60 in 3 of 12 orders against $0, on all three trees. Form 2: right with C12. **Added:** it can read too low. $0.00 of Nov 13, $100 marked Nov 17, $0.00 of Nov 20, returned Nov 27: $0 in 5 of 12 orders, as built. That is wrong if the payment was made by Nov 13 and right if it was made on Nov 17. **Counter-case:** make it P1 for that. The figure rests on a late mark the records cannot show. | Ticket, P2. **Scope: S3, before cycle 19's reviewer, second.** With X56. Carry the row above and the one that breaks the prototype. | architect-recommendation |
| X56, what is left | `ticket` | **Real, P2, older.** (a) BillTap at $150: $20 or $150. (c) $100 or $200. (d) with a payment made the day before: $0 or $100, where $0 is true. All err toward owing. The false "paid" in (a) is closed by C12: $20 in all 12 orders. **Counter-case:** fold it now. It needs MN-01 weighed against 03:161, and would hold C12 up. | Ticket, P2. **Scope: S3, second, with X55,** T-X15 and T-X16. | architect-recommendation |
| X58 | `ticket` | **Real, P2, older, and already filed.** T-X4 (ii) asks for the outcome and the cycle of a past due that several bills could own. Not run again; Triage 22 ran it at this commit. **Counter-case:** it only asks. But every answer offered is the wrong cycle (02:201). | Merge into T-X4 (ii). **Scope: S3, fourth.** Direction as in Triage 22. | architect-recommendation |
| X61 | `fix-now` | **P1, silent, and partly this repair's.** One $100 transfer held by both sides, a next statement's $0.00, the return ($100), then the user deletes the returned entry in BillTap: **$0, paid, nothing said**, in all 3 orders. `f91b06b` gave $100 in the 2 orders that read the statement first. So "same at f91b06b" is wrong for an earlier cycle: C10b spread it there. On the cycle's own $0.00 it is older. **Counter-case:** S6 will end the link (DD-30). S6 is not built, and a planned boundary protects nothing yet. | The design owns it, in the same gate as C12. Direction: the engine ignores a link to an entry the host no longer lists. Tried as one line: $100 in every order, 1,105 of 1,105 engine tests pass. Not run: an accepted payment whose entry is deleted. This row clears no gate. | architect-recommendation |
| X62 | `ticket` | **Real, older, and T-X2 (a) again.** Raise it from P3 to P2: a replaced cycle closed at $0.00 (Oct 5) moves onto one that has read its own $45 (Oct 11), and that one then reads $0, closed. Same on all three trees. **Counter-case:** make it P1, since it is a false "paid". It needs the host's `replaces`, which BillTap does not send today (H-03), and a decision on the new key before the move runs. | Merge into T-X2 (a). **Scope: S3, third.** The cheaper half is S6's order: run displacement before any decision on the same read (B3). It is owed until one of the two exists. exposure: none held (DF-01, 2026-12-07). | architect-recommendation |

### Decision records

- **C12.** The smaller rule. Scope: which payments a cycle's own statements already count, under a $0.00 and for a later own statement. Rationale: 03:161, 05 MN-62, principle 7; MN-04 where the records show the whole bill. Alternatives rejected: as written (N1, N2, N5, N6); as written with those four patched (a fifth patch of one clause); every payment by its date (an ordinary crossing makes a paid bill owe); stop at 9a63d7d (MN-04 and X60 stay wrong). decided-by: architect-recommendation. Premises: [S23-P1, S23-P2, S23-P3, S23-P4].
- **X61.** With C12. Alternatives rejected: `other-layer` alone (S6 is not built); `ticket` (C10b spread it). decided-by: architect-recommendation. Premises: [S23-P5].
- **X55 with X56; X62 as T-X2 (a); X58 as T-X4 (ii).** Tickets in S3, in that order. Alternatives rejected: `fix-now` (outside C12's required behavior); `unreachable` (supported operations produce each). decided-by: architect-recommendation. Premises: [S23-P5, S23-P6].

### Premises

- **S23-P1: verified (observed, run).** My build of the written rule passes 1,362 of 1,364 `src` tests, with the two declared failures. It gives the design's figure on 38 histories of row C18-12, out of a much longer row (`evidence/4-pinned-rows.txt`). The `scripts` tests were not run.
- **S23-P2: verified (observed, run, and read in the text).** N1 to N7 (`evidence/3-new-wrong-figures.txt`). The text: "Where BillTap has that amount too, a payment after the statement comes off it"; "those dated on or before the statement"; "payments that come to exactly the statement's amount are left out".
- **S23-P3: verified (observed, run).** The gates' histories in every order, on four engines (`evidence/2-named-rows.txt`).
- **S23-P4: verified (observed, run).** The comparison and its seeds (`evidence/6-`), other forms (`evidence/7-`). True figures are the ledger's or worked by hand, never an engine's.
- **S23-P5: verified (observed, run).** X55, X56, X61 and X62 (`evidence/5-`), and the one line tried for X61 (`evidence/1b-`).
- **S23-P6: verified (source).** 02:201, 03:33, 03:161, 05 MN-01, MN-04 and MN-62, DD-30 and H-03 in the handoff, `state.ts:184-199`.

### Limits

- **Reach.** One monthly bill, one sender, verified mail, payments placed on record rather than read as receipts, returns matched by number. Not run: linked pairs in the sweep, cards tracked by a minimum or a balance, probation, the record codec's new fields, C13.
- **One flaw, corrected.** In the earlier draws of `evidence/7-`, the true figure was wrong where an unseen payment equaled a known one posted the same day. `evidence/6-` has it right.
- **The copy is not proposed code.** It has test switches in it.
- **Packet coverage.** Read whole: the dispatch, `TRIAGE.md`, `CONTEXT.md`, `STOP-20.md`, gates 254 to 257, the owner's instructions, adjudication 5, D-016, `CHANGE.md` C12 to C13, Triage 22, row C18-12, Slices 5 and 6. In part: `APPROACH.md` (this delta and the second), `DESIGN.md` (C12, residuals), `SOURCE.md`, `CHIPS.md`, Triages 20 and 21. The research reports are not in the packet. That is short of the full read the preset asks for.
- **Also read.** Two files outside `in/`: the top of `/home/claude/s3/roles/claude.yaml` for the independence rule, and DF-01's line in the pinned root's `AUTHORITY.md`.
- **Independence.** This run is on Opus. The roles file pins the architect to another model when the coordinator runs on Opus. The packet does not name the coordinator's model, so independence cannot be stated.

### Provenance

```yaml
status: complete
consult_mode: delegated
model: claude-opus-5-6
requested_model: opus
requested_effort: xhigh
model_note: runtime model as reported to this session; the effort setting cannot be confirmed from inside it
tree:
  - repository: /home/claude/ep-c12
    head: "HEAD 9a63d7dda8f396226254044be333b8acb185de43"
    uncommitted_paths_read: []
    # clean; sha256: src/engine/combine.ts 83f0f173, decide.ts 804c6cfc, state.ts 95f2949c, rules.ts efcc23c6,
    # src/records/records.ts a465532f
    # also run: the src copy of f91b06bc17197723cd85dcfa5470a7666c38262e at /home/claude/ep-f91
  - repository: /home/claude/s3
    head: "HEAD 0ff6dc3423c188623e39c48d072aea8b92882a50"
    uncommitted_paths_read:   # under items/FEAT-001-S3/fix-C18/dispatch/258-architect-stop-20/; working-tree, uncommitted (untracked)
      - {path: in/APPROACH.md, sha256: fabb8929ea001deaf0e999788dd57869865206875fb4c11ec3d8e6e7c8f209aa}
      - {path: in/C18-ADJ-5.md, sha256: 55501d1efcfacb114fba6a96a7779cac69525387874f92e628c0c0d058588950}
      - {path: in/CHANGE.md, sha256: bacc8e58d3d80bf01033c427ceca8bad7f58a2e5dfd60b15673b674238fe4eaa}
      - {path: in/CHIPS.md, sha256: 0aa92efda279c63de9ff6a0ebf5db44c37ef4a30cbe0e1d974a68b04227afda7}
      - {path: in/CONTEXT.md, sha256: 55019af66123295c03fcc0841c542847b59334e0726f5490d2561ad27446d605}
      - {path: in/DESIGN.md, sha256: 989d699085c3b12d9189dcd4ed9f0f7b7e2a16c2c3a4fb0bd64e410d7c3dd2c0}
      - {path: in/GATE-254.md, sha256: 77ff362465f232652a2a8be405d583212b3ca2849cc0083dc2850d4852b356ed}
      - {path: in/GATE-255.md, sha256: a6c3e56ff371e57d7b0975a208806c9961b77dc82e58c94b91d7e78596a7c3e0}
      - {path: in/GATE-256.md, sha256: 77a3d8ce9537470ab59b27f59a5b83f94f817451e068a266a83dba57e5197624}
      - {path: in/GATE-257.md, sha256: 4b6a517d55825e9eafb49e424cab538016d411b0acb64d5ab90a7b814a013d83}
      - {path: in/OWNER-2026-12-24.md, sha256: bba05ea2628091024e0a4add57db82b7d0bebcd9c7108d3fd99979abbe29901e}
      - {path: in/SCOPE.md, sha256: 90e05cea1de0148126725de75f46177865d008ab9bccdd015c3eff3c0508457a}
      - {path: in/SOURCE.md, sha256: b72c51155af3ac55310a9734a811cb76941727cd1d397c24b5e2a886d02c2aef}
      - {path: in/STOP-20.md, sha256: 8bdae36c3283029a5fd29dcb6c63401a17e471433192e238691e001343299955}
      - {path: in/TRIAGE.md, sha256: 767ece76c178d9b20c249cf38114a699bf949a6770eaabc1f72cecabf5780ab4}
  - repository: /home/claude/ep-ref   # fixed copies, not a Git repository
    head: "Git unavailable"
    uncommitted_paths_read:
      - {path: D-014.md, sha256: 38d711df74d91b3b7aafc14250c47435afd6ed96db34d84886c5925996733513}
      - {path: D-016.md, sha256: 2b2cc823062fe6f8a59f4dc08e82c93cf8ae82c8c073941c670089062e133c2d}
      - {path: 08_HANDOFF.md, sha256: 8d879455896dc7c65c4d17e1f9339bfd7473627a3122a8552c21d2d954c168e1}
```

Heads and the digests of `combine.ts`, `decide.ts`, `state.ts`, `APPROACH.md`, `DESIGN.md`, `CHANGE.md`, `TRIAGE.md` and `CHIPS.md` were rechecked before return. None had moved.

## Triage 24

## Direction

**Replace rule 13 with a smaller rule. Do not mend rules 13 and 14 again. Use the coordinator's rule with one exception added and one trigger widened.** The owner decides, because it asks in a case the text has so far promised stays "paid", and because the checks are used up.

- *The one misreading behind gates 265 to 268.* BillTap keeps its books by month. A biller keeps one account and prints what is left of it. October's extra $100 is counted for October, and the biller's next figure may already have it in. Rules 13 and 14 say "still paid" unless they find where the money went, so each check finds one more place. The rule has to run the other way: once there is a later figure for another month, BillTap can't show that the extra is still October's.
- *Why not the coordinator's wording as it stands.* It asks in the two most ordinary month-end cases, where nothing speaks against "paid". One is a failed payment made again before the failure's date, just after a normal next bill (05 SEQ-02). The other is a second payment made within days of a normal next bill (adjudication 5's F1, the case this delta was written for). Rule 1 already says that a first statement at BillTap's own amount counts no payment near it. Applied to the next month's bill, that is one sentence. In my draws it halves the needless questions and adds one false figure: a next bill that rose by exactly the extra, which is already a stated limit.
- *One path neither rule 13 nor the coordinator's rule sees.* The later figure can come from the user and not from a statement. On a bill that varies, October ($100) is paid twice. The biller takes the extra off November, and $30 is paid for November with "That was the whole bill". One October payment comes back. October reads $0, November $0, and $100 is owed. As built the same (run). The wording below covers it.
- *One sentence of rule 14 can be read two ways.* It says a statement "that counts none of this month's payments says that nothing had gone". September is unpaid; $100 is paid Sep 20 and recorded on October; October's statement of Oct 1 says $100, with $0.00 past due. October owes $100. Rule 1 says that statement counts no payment, so one builder gets $0, paid. Rule 2 on refunds lets another get $0 or $100. The edit below settles it. Run this history on the trial build (supported-inference: I read the text and did not have the build).
- *What the card must say (B3, S6).* Under this rule nearly every question comes after the next bill, so the biller's page shows both months together. The card should name the other month's figure: "Not counting November's $100.00 bill, does your biller show anything due?" Otherwise a user who enters the $100 shown makes October owe it beside November's. While the question is open two months are open, so a receipt for November asks which month (05 CYC-05).
- *It is smaller to build.* `otherBills` needs days, not amounts to compare, apart from the one exception.

## Rows

| Item | Disposition | Reason and evidence | Follow-up | decided-by |
|---|---|---|---|---|
| Gate 268, element 1 (another month's own second statement) | `fix-now` | Real, and evidence in hand (OWNER-2026-12-25b, "Financial evidence available but disregarded: Fix or ask"). I worked 1a and 1b by hand: true $60 and $100, the text gives $0, and the new rule 13 asks $0 or $60 and $0 or $100. | New rule 13 answers it under a $0.00. Above a $0.00, rule 14 must read another month's own statements too: edit (a) below. | architect-recommendation |
| Gate 268, element 2 (a first statement above BillTap's amount) | `fix-now` | Real. True $100, the text gives $0, the new rule asks $0 or $100. | No clause of its own: new rule 13 compares no amounts here. | architect-recommendation |
| Gate 268, element 3 (a late fee in a notice, a part payment marked late) | `fix-now` | The gate's one clause is right. As built $10, then $0, against a true $60, then $50 (run). It asks only on a bill already past due. | Wording below. Leave out the exemption the gate offers for payments that together make the notice's amount: its own history ($50 and $10 against $60) is that case and would read paid. | existing-decision(D-017; OWNER-2026-12-25b, "Ambiguous evidence resulting in confident Paid: Ask") |
| C12 as a whole | `owner` | Mending has failed four checks running, and stopping leaves the P1 of adjudication 5 as built. The smaller rule narrows what MN-04 has been read to promise in one case (question 2), and a resource stop is never the architect's to settle. | The card below. | owner-pending |
| Question 1 (right size, exact wording) | `owner`, with the C12 row | Right direction. One exception and one trigger to add. | "The rule" and "What it gives up" below. | owner-pending |
| Question 2 (does it narrow MN-04 or a ruling) | `owner` | Yes, in one case only. See "Question 2". | The same card. | owner-pending |
| Question 3 (element 3) | `settled` | Right, and no owner needed: D-017 already says to ask where the emails fit two balances. | As the element 3 row. | existing-decision(D-017) |
| Question 4 (how many more) | `owner`, for one limit | Only the scoped re-gates need raising: 32 to 36, two planned and two margin. | "Question 4" below. | owner-pending |

## Decision card

**FEAT-001-S3, the $0.00 rule (C12)**

**Stage: design check. Status: Decision needed**

You pay October twice. The next bill comes. Then one of the two payments bounces. Is October still paid? BillTap can't tell from the emails, because the biller may have used your extra payment for the next bill, or for an older one. The last four checks each found another way for BillTap to say "paid" with money owed.

- **Ask:** once a later bill is in, BillTap says what it knows and asks what your biller shows, with October's reminder back on until you answer or a later statement settles it. It stays silent, and October stays paid, if you made the extra payment within five days of a next bill for the usual amount, or paid again after the bounce, or if the bounce came before the next bill. The cost: sometimes it asks about a bill that is covered.
- **Keep paid:** the same rule, but a next bill for the usual amount always means October is still paid. Fewer questions. If the biller had sent the extra back without an email, or the next bill had gone up by that much, October reads paid with $100 owed.
- **Stop:** no more design checks. This piece isn't built, and today's code stays: it tells some people that a bill they covered is owed, which the review ranked as must-fix, so this slice can't finish.

**Recommended: Ask.** A usual bill that comes well after an extra payment doesn't show that payment, so BillTap already has a reason to doubt it. A question costs a tap; a false "paid" can cost a late fee.

"Ask" and "Keep paid" each need the design-check limit raised from 32 to 36: two planned, two spare. No other limit moves.

If you do nothing, the work stays parked. Nobody is using this code yet (DF-01, 2026-12-07).

## The rule

**Rule 13, whole, in place of the present one.**

> 13. *What was paid beyond this month's bill may be gone once there is a later word on another month.* The biller keeps one account. It sets such money against the next bill or an older one and prints only what is left, so from then on BillTap can't show that it is still this month's.
>    - *A later word* is a figure for another month of the bill, dated no earlier than five days before the extra was paid. For a later month: an amount its own statement gives, $0.00 included; an amount shown as past due for it; the user's word on it (a payment was the whole bill, the month is settled or skipped, an answer to its question); or a payment BillTap took for its whole bill. What the figure says does not matter. For an older month: a figure that came down by more than that month's own payments explain (rule 14), dated on or after the day the extra was paid.
>    - *One such word counts less.* Where it is the first statement of a later month, for exactly the amount BillTap has for that month, and no older month has come down so by its date, only payments dated more than five days before it can have been used. It counts no payment near it (rule 1).
>    - *What there was beyond the bill* on the day of a word is what was paid on this month by then and stood, less the refunds dated by then, less the bill. A payment within five days of that day, either way, may have been there. One that follows a return was not. A return dated by that day is in it (03:161). Where the reading rests on a later $0.00 of this month, or on "Nothing due", it is the credit that figure leaves.
>    - The higher figure is what a reading leaves with all of that gone, the lower with none of it gone. Amounts are not compared, nothing is capped, and nothing is put back.
>
>    While every payment stands nothing is asked. Nothing is asked either where the return came before any later word, or where a payment dated on or after the day of the return makes it good.
>    - October, $100, paid Oct 5 and Oct 12. November's statement of Nov 8 gives $0.00, $10, $80, $100 or $120. One payment returned Nov 12: October $0 or $100. Returned Oct 16 instead: $0. Paid again on Nov 12 or later: $0.
>    - Paid Oct 5 and Oct 30, November's first statement of Nov 1 for its usual $100, one returned Nov 5: $0. With a second November statement of Nov 10, and the return on Nov 12: $0 or $100.
>    - Paid Oct 28 and again Oct 31, November's first statement of Nov 1 for its usual $100, the first payment's failure dated Nov 5: $0 (SEQ-02).
>    - Paid once with $130 on Oct 12, any November statement of Nov 8, returned Nov 12: $100 or $130.
>    - September not paid, October paid twice, November's $100 with $0.00 past due, one returned: $0 or $100. One payment of $200 for both months, returned: $100 or $200.
>    - A bill that varies, October $100 paid twice, no November statement read, $30 paid for November and "That was the whole bill", one of October's returned: $0 or $100.

**Rule 14: what stays, with two edits.** Its opening and the definition of a fall stay. "Into this month" stays word for word. "Out of this month" stays only for a month that rests on its own statement above $0.00; under a $0.00, rule 13 replaces it. In "Out of this month":

> (a) in place of its first sentence: "Another month's own statement, a past-due notice about it, or the $0.00 a later statement gave it shows such a fall."
>
> (b) in place of its last two sentences: "But what left had been paid by then. So a statement of this month, dated that day or later, says that nothing paid after that statement had gone."

These keep: a statement that repeats its amount while an older month's past due fell (November's $100 of Nov 4 and Nov 10, October's past due gone, $100 paid Nov 9: $0 or $100), and money carried into this month.

**Rule 12** stays as it is. A refund dated by a later word is taken off before the extra is worked out, so it is not counted twice. One told after it adds to it.

**Element 3**, in place of the third point on what a notice counts:

> Only where nothing accounts for it: any later payment dated in the five days after it that is not exactly its amount may be in it already, whether or not it would clear it, and several may be together. A notice of Oct 22 for $5, $100 with a date of Oct 23: $0 or $5. $100 stated, a notice of Oct 22 for $60, $50 with a date of Oct 23: $10 or $60; with $10 more paid Oct 26: $0 or $60.

**Limits to change.**
- "An overpayment that left without a trace" becomes: a refund no email told of, where there is no later word; or a next bill that rose by exactly the extra, where the extra was paid within five days of it. Both can read paid.
- "A payment recorded after a statement that already counts it, and exactly that statement's amount": add "or notice".
- Drop "none of the false 'paid' that are left depends on the order", or say that it speaks of the drawn histories (gate 268, note 1). Show X55 to the owner as a repair put off, not as an accepted limit.
- Alternative (i), "ask after every return of a bill paid twice", stays rejected: with no later word, BillTap still says paid.

**Records.** After an answer, D-017's "an overpayment the next bill used" becomes "what was paid beyond a bill, once there is a later figure for another month". Some rows of the expected list change and need a reviewed supplement. I could not count them.

## Tested by hand

Each worked from the biller's ledger: one account, oldest month first, a statement prints what is left. $100 a month, BillTap has it right, unless said. "Coordinator's" is STOP-21's wording read with the five-day allowance the other rules use. I checked the arithmetic with a small model of my own.

| History | True | Coordinator's | Mine |
|---|---:|---|---|
| 265 A: $130 paid once, next bill $70, returned | $130 | asks $100 or $130 | the same |
| 265 B: paid twice, next bill $0.00, one returned | $100 | asks $0 or $100 | the same |
| 266 (6): extra posts after the bill, second statement $0.00 | $100 | asks | asks |
| 267 M1: next bill cost $110, shows $10 | $100 | asks | asks |
| 267 M2: September unpaid, October paid twice | $100 | asks | asks |
| 267 M2: one $200 payment for both months | $200 | asks $100 or $200 | the same |
| 268 1a ($60 bill) and 1b | $60, $100 | asks | asks |
| 268 (2): next bill cost $220, shows $120 | $100 | asks | asks |
| Paid twice, one bounces before the next bill | $0 | $0 | $0 |
| Paid Oct 5 and Oct 30, usual bill Nov 1, one bounces Nov 5 | $0 | **asks, needless** | $0 |
| Paid Oct 5 and Oct 12, usual bill Nov 8, one bounces Nov 12 | $100, or $0 if the biller prints the month's charge alone | asks | asks |
| Paid again after the bounce | $0 | $0 | $0 |
| Paid once Oct 28, paid again Nov 3, failure dated Nov 5, usual bill Nov 1 | $0 | **asks, needless** | $0 |
| November's payment recorded on October by mistake (Nov 3), then it bounces, usual bill Nov 1 | $0 | **asks, needless** | $0 |
| October's payment recorded on November, November paid as well, one bounces after December's bill | $100 | asks | asks |
| Bill that varies, October known at $80, paid twice, next bill $80, one returned | $0 or $80 | asks | asks |
| $40 of the extra refunded, next bill $40, one returned | $100 | asks $0 or $100 | the same |
| Next bill $0.00, then $40 refunded, one returned | $140 | asks $0 or $140 | the same |
| A refund alone, nothing returned (DC-15) | $40 | $0, no question | the same |
| BillTap has a $100 bill at $50, two halves paid, one returned | $50 | asks $0 or $50 | the same (better than the limit accepted in DC-14) |
| "The whole bill" on November, as in Direction | $100 | **$0, reads paid** | asks $0 or $100 |

*Drawn histories.* 60,000 from my own model, each with an October payment returned and about half paid twice, on a fixed bill. There were no refunds and no second October statement in the draw. They show what can go wrong, not how often it would.

| Of 60,000 | As built | Coordinator's | Mine |
|---|---:|---:|---:|
| Asks, and the bill was covered | 0 | 5,507 | 2,768 |
| Reads paid with money owed | 284 | 18 | 18 |
| Too low, still owed | 0 | 0 | 22 |
| Too high, stated as a fact | 2,480 | 0 | 0 |

- In a separate 60,000 I classified every false figure left under my wording. Each was one of two limits already stated: a payment made before a return but marked on or after it (the 18 are of this kind), or a next bill that rose by exactly the extra (the 22 are of this kind).
- That second limit can also read paid: a bill paid twice whose next price is exactly double. The draw had no such price.
- The coordinator's own counts are unverified. My model points the same way on false "paid". It differs on one claim: under the wording in STOP-21, a payment made again before the failure's date does ask.

## What it gives up

- October paid twice well before the next bill, which then comes for its usual $100, one returned after it: $0 or $100. The text now says $0.
- $105 paid once on a $100 bill, returned after the next bill: $100 or $105. The text now says $100 where the next bill is the usual amount. The bill is owed either way.
- November restated at $100 after the return: the question stays until a statement shows October's past due or the user answers. The text now says $0.
- Three payments, one returned, with the next bill at $0.00: $0 or $100, and often $0 is true.

*How often a real user meets it.* No usage data exists, so this is a guess. If 1 month in 50 is overpaid, 1 payment in 100 bounces, and 1 bounce in 4 lands after the next bill, it is about 1 bill-month in 20,000. Among 10,000 people with ten bills each, that is about five questions a month.

## Question 2: what governs

- 05 MN-04: "A late failure notice for one payment never reopens a bill that another payment covers." 05 SEQ-02: "B still covers the cycle, so the bill stays paid." 03:68 says the same in the Correct row.
- D-017 (owner): "When a cycle's emails fit two balances (D-016), BillTap states neither as fact."
- DC-15 (owner): "We should never confidently tell the user that the bill stays paid when we have evidence that contradicts that conclusion." And: "Avoid introducing additional questions for ordinary payments where the refund cannot affect coverage."
- How DC-15 was applied: "ask where the next statement shows it, a limit where nothing does."

*Where the next figure is not the usual one, or an older month came down,* those rulings already say to ask. No new decision is needed.

*Where the next bill is exactly the usual one and the extra was paid well before it,* it is a step past what the owner was told. The design has promised $0 there, and rejected asking because of MN-04. The reminder comes back on a bill that may be covered. That narrows a "must not" row, so it is the owner's.

The coordinator's wording narrows more. It would also ask in SEQ-02 when the failure is dated after a usual next bill. I advise against that part whatever the owner answers.

If the owner chooses "Keep paid", change one phrase of rule 13. In "One such word counts less", "only payments dated more than five days before it can have been used" becomes "it says nothing was used".

## Question 4: how many more

| Counter | Used and limit | Planned | Margin | Raise |
|---|---|---:|---:|---|
| Scoped re-gates | 32 of 32 | 2 | 2 | **to 36** |
| Impact rounds | 18 of 20 | 1 (c19) | 1 | no |
| Deep review cycles | 31 of 36 | 2 (C32 and one after its fold) | 3 | no |
| Review returns | 31 of 40 | 2 | 7 | no |
| Assignments, this one counted | 269 of 285 | 7 (2 re-gates, about 3 for c19, 2 reviews) | 9 | no |
| Repair 4 code review, for the build of C12 and C13 | 3 of 14 | 4 to 6 | 5 to 7 | no |
| Integrated review | 1 of 15 | 2 | 12 | no |
| Outer S3 review | 18 of 31 | 2 to 4 | 9 to 11 | no |

- The planned numbers are my judgment, not a record. Eight checks in a row found something, so expect the first of the two to return wording at least.
- *A stopping rule for the margin.* If a check finds one more place the extra went that rule 13 does not ask about, take out "One such word counts less" and ask there too. Do not add a clause. If it finds a needless question, state it as a cost.
- Give the next check this list of histories with its expected results, and the owner's answer on MN-04, so it does not return the usual next bill as a gap.

## Provenance

```yaml
status: blocked   # triage complete; C12 waits on the owner's answer
verdict: triaged
consult_mode: delegated
model: claude-opus-5-6
tree:
  - repository: /home/claude/ep-c12
    head: "HEAD 9a63d7dda8f396226254044be333b8acb185de43"
    uncommitted_paths_read: []
  - repository: /home/claude/s3
    head: "HEAD bea7492132a0ccc5c2ff87deb91e0839dc564388"
    uncommitted_paths_read:   # this dispatch's in/ is untracked; the load-bearing files
      - {path: in/APPROACH.md, sha256: bbe57ae5e4b922ae7cb694187434d42ead45195afd5de27394dc1c074955a26b}
      - {path: in/GATE-268.md, sha256: db039e13374b5b3c69581afb7310408464cbfad154fe7ea8591a8a1b0d21b303}
      - {path: in/STOP-21.md, sha256: f274546b38a603b31c8001afd6fc721d515a56ea6db7aac99e388f1598d67dc8}
      - {path: in/DIAGNOSIS-107.md, sha256: 880db1daec652b05919e05a9eee06a2752918d5f8f07bc88ac164476cf710b86}
      - {path: in/OWNER-2026-12-25b.md, sha256: 456b4719f9a1e86b559ccd96a0e91c4b647ea79d2aa134d5423e12eb31fe8610}
      - {path: in/C18-ADJ-5.md, sha256: 55501d1efcfacb114fba6a96a7779cac69525387874f92e628c0c0d058588950}
  - repository: /home/claude/ep-ref   # not a Git root; read-only copies
    uncommitted_paths_read:
      - {path: D-016.md, sha256: f98086935670ff91358caf855bd7001487f8bb533f4cf873f931cc923d03976d}
```

- *Run:* the built `combineFacts` on a disposable copy, for the as-built figures of F1, SEQ-02, 268 1a and 1b, element 3 and the "whole bill" history. The rules' own figures come from reading the text and from my model, not from the trial build, which I did not look for.
- *RESULT.md is not written:* the dispatch allows this file only. Its verdict is the `verdict` line above.

## Triage 25

## Direction

**Go on to the narrow impact round and the closing review, without another scoped re-gate, once four wording edits are in. Only the owner can waive the clean check, so the card asks him.**

- *The smallest coherent repair* is C12 as it stands. Four gates in a row changed nothing in its direction. Add no rule.
- *What drives the late findings.* Each is a condition or a phrase narrower than the rule beside it. The fold of gate 273 did it once more: it took the gate's advice on a skipped month and added a condition the gate had not asked for ("counts from the day this month had been paid as much"). That condition lets one kind of history read paid (below, H1). The answer is to take it out.
- *The rule at its right scope:* where BillTap keeps no day for something, any day counts. Rule 13 already says so. Rule 14 should say it in the same words.
- *Before the closing review,* replace the old counts in the first section. The table there still says 131 false "paid", and STOP-22 says 117. The section itself says that its counts are being taken again. The owner's condition 6 needs the new ones, and a cold reader would return the gap.

**The four edits** (all wording; none is the owner's):

1. Rule 14, the list of figures. For "it counts from the day this month had been paid as much", write: "**it may be of the day of any payment of this month**".
2. Rule 13, first bullet. For "Where such a payment comes before every one of these days", write: "**Where no statement, notice or due date of it is dated by the day of such a payment**". As written, a payment and the user's "That was the whole bill" on one day fall through (H2). The rule's last example shows that asking is meant.
3. The limit "Money recorded on this month is taken for this month's bill first". For "until a statement of October's own gives its amount", write "until a statement of October's own, **dated after the payment**, gives its amount", and the same in its last bracket. Otherwise it promises a question in the most ordinary case, where the bill comes first and the payment after.
4. The limit "A bill that is covered can be asked about". Add: "**and, once the user has skipped a month, any later month whose own statement comes after its payment**". A skip keeps no day and the text sets no end to it. Someone whose autopay runs just before each statement could be asked every month (supported-inference: from the text, not run). It is a cost and not a gap. Let the impact round look at how far back a skip reaches. The designer may end it once a later month has been shown clear, since the biller takes the oldest month first. That is the designer's to decide.

## Rows

| Item | Disposition | Reason and evidence | Follow-up | decided-by |
|---|---|---|---|---|
| Gate 273, element 1 (the user's answer and a skip, rule 14) | `fix-now` | Real. Both of the gate's histories now ask, with the truth in the question. The added condition leaves out H1. | Edit 1. | existing-decision(DC-16: ask there too, no new clause) |
| Gate 273, element 2 (the mark "paid", DD-45) | `fix-now` | Real, and answered in full by one sentence. The three clashes the gate named (rules 10, 12, 13) all ask now. DD-45 keeps its purpose. | Nothing more. | existing-decision(DC-15; DC-16, conditions 1 and 3) |
| Note 1 (a payment before every dated word) | `fix-now` | The note's history asks now, $0 or $80. The same-day case falls through (H2). | Edit 2. | architect-recommendation |
| Note 2 (an older month's bill was out all along) | `fix-now` | Answered: $0 or $100, true $100. The same with a skip in place of the $0.00. | Nothing more. | architect-recommendation |
| Notes 3 and 4 (two limits) | `other-layer` (a documented limit) | Both now say what the gate asked. | Nothing more. | architect-recommendation |
| Note 5 (the first statement and a near payment) | `owner`, at design approval | It rests on day and amount. It must be named to the owner. | Question 4, line 8. | owner-pending |
| C12 as a whole | `owner` | Ready for the impact round and the closing review after the four edits. The method wants a gate that cleared it, and there is none. A resource stop is never the architect's to settle. | The card. | owner-pending |

## Decision card

**The rule for when BillTap may say "paid"**

**Status: your decision is needed**

You chose the rule: when BillTap can't tell, it asks. The rule is written and tried out. All 36 design checks are used.

The last four checks found nothing wrong with the rule itself. Each still found a few cases that its wording missed. One example: you skip September in BillTap and pay October's $100. The biller uses that $100 for September, and October's bill still asks for $100. BillTap said October was paid. Now it asks.

Those cases are fixed. No new reviewer has read the last fixes.

- **Go on.** The text goes to the final review. A new reviewer reads the whole plan and must call it good exactly as written. If anything changes, another new reviewer reads it again. No limit goes up. What you give up: this piece never had a check of its own that found nothing. A rare case could turn up later, in the final review or in testing.
- **One more check first.** A new reviewer reads only this piece, and then the final review follows. The limit goes from 36 to 38: one planned, one spare. After those we go on. It takes longer and will probably find one more small thing. The last twelve checks each found something.
- **Stop.** This piece isn't built and today's code stays. In 20,000 test histories where a payment came back, today's code said "paid" with money owed 411 times. The new rule did 3 times. This part of the project can't be finished that way.

**Recommended: Go on.** The final review reads the same words anyway, and it can't pass them while a fix is unread.

**If you do nothing:** the work waits, and the known mistakes stay in today's code. As of December 7 that code had not been used on real payments.

*Not part of this choice:* before you approve the design, you get the new test results and the list of cases where BillTap can still say "paid" with money owed. Three smaller repairs come after this piece. They need a limit of their own, and you'll get that number before they start.

## Question 1: are the two elements answered

Yes for every history the gate gave. A bill is $100 a month and BillTap has it right.

| History | True | The folded text | Result |
|---|---:|---|---|
| Element 1, A: $100 paid Sep 30 for October, October's $100 of Oct 1, September skipped | October $100 | September falls by $100, counted on Sep 30. The statement of Oct 1 may hold it, beside a payment dated before it | $0 or $100 |
| Element 1, B: $100 paid Nov 9 for November, October answered "Nothing due" Nov 10, November's $100 again Nov 12 | November $100 | October falls by $100 on Nov 10. The statement of Nov 12 may hold it, so it is no mere reminder | $0 or $100 |
| Element 2, main: $100 marked paid Oct 5, $100 by autopay Oct 12, November's $0.00 of Nov 8, the second returned Nov 12 | October $100 | $100 beyond the bill on Nov 8. The mark says only what the bill was | $0 or $100 |
| Element 2 with rule 12: the second payment refunded, then returned | $100 | The refund adds to the higher figure | $0 or $100 |
| Element 2 with rule 10: a receipt returned Oct 14, the same payment entered for Oct 9 | $100 | The higher figure leaves the entry out | $0 or $100 |
| Note 1: $100 and $80, the $80 returned Nov 10, a $20 receipt Nov 12, "the whole bill" Nov 13 | October $80 | November's bill may have been out from Oct 28 | $0 or $80 |
| Note 2: September unpaid, October paid Oct 5 and 12, one returned Oct 20, September's $0.00 of Oct 22 | October $100 | September may have taken it on Oct 12 | $0 or $100 |

Each fold is the smallest change but the first, which added a condition. Nothing in them is the owner's to decide.

**Histories that read paid with money owed and that no limit covers**

**H1. A skipped month that needed more than this month had paid by then.** The limit says that a skip counts here, so it doesn't cover this.

| Day | Event | Biller: September | Biller: October |
|---|---|---:|---:|
| Sep 28 | September due, not paid | $100 | |
| Oct 3 | Past-due notice: $110, with a $10 late fee | $110 | |
| Oct 6 | $100 paid, recorded for October | $10 | |
| Oct 10 | October's own bill: $100. The $10 carried over is in a line BillTap can't read | $10 | $100 |
| Oct 12 | The user skips September | $10 | **$100** |

- *The text:* rule 1 takes the $100 of Oct 6 as paying the bill of Oct 10. September's fall is $110. October "had been paid as much" on no day, so the skip never counts. **October $0, paid.**
- *Without a fee:* $60 paid Oct 6, $40 paid Oct 20, all else the same. October reaches $100 only on Oct 20, ten days after the bill. $0, paid, against $100.
- *With edit 1:* it asks. The first gives $0 or $100. The second gives $0 or $60: the truth is above it, as that limit already says can happen.

**H2. The user's word on the same day as the payment.** Read to the letter only; the rule's last example says ask.

| Day | Event | Account owes |
|---|---|---:|
| Oct 5, Oct 12 | $100 and $80 paid for October | -$80 |
| Nov 1 | November's $100 bill uses the $80. BillTap never reads it | $20 |
| Nov 10 | The $80 is returned | $100 |
| Nov 12 | A $20 receipt for November. The user taps "That was the whole bill" the same day | **$80** |

- *The text:* the payment is not "before" the user's word of the same day. So the first word is Nov 12, after the return, and nothing is asked. **October $0 and November $0.**
- *With edit 2:* $0 or $80.

## Question 2: another scoped re-gate, or the closing review

**The closing review.** Reasons:

- A gate is there to catch a wrong direction before the plan is worked out. Four in a row found the direction right.
- A gate that finds one phrase sends the text to another gate. Twelve in a row found something, so a 37th would most likely ask for a 38th.
- The closing review reads this section cold with the rest. The plan can't be frozen without a "Good as is" on the exact final text, and every edit needs a new reader.
- The risk is real but small: H1 came from an unread fold. This triage has read that fold, and the closing review reads it next.

*What the owner would be waiving:* the method's rule that this piece must come back from its own design check with nothing found before the final review reads it.

*What then catches what a gate would have caught:* the closing review; the hand-worked histories of gates 261 to 273, run against the built code in every reading order; the code review, the integrated review and the outer review.

*Three conditions.* Put H1 and H2 in the list of expected results. Treat C12's present direction as the cleared one: a phrase found later is folded under the owner's stopping rule and read by the next closing reviewer. If a finding needs a new rule, stop and go to the owner.

## Question 3: the counters

If the owner chooses one more check: **38**, one planned and one margin. After the margin, go on whatever wording it returns.

| Counter | Now (this one counted) | To finish C12 | Then left | Raise for C12 |
|---|---|---:|---:|---|
| Scoped re-gates | 36 of 36 | 0 | 0 | no, or 38 |
| Assignments | 274 of 285 | 6 (about 3 for c19, up to 3 reviews) | 5 | no |
| Impact rounds | 18 of 20 | 1 | 1 | no |
| Deep review cycles | 31 of 36 | 2 to 3 | 2 to 3 | no |
| Review returns | 31 of 40 | 2 to 3 | 6 to 7 | no |
| Repair 4 code review, for C12 and C13 | 3 of 14 | 4 to 6 | 5 to 7 | no |
| Integrated review | 1 of 15 | 2 | 12 | no |
| Outer S3 review | 18 of 31 | 2 to 4 | 9 to 11 | no |

*What follows* (X55 with X56's rest, X62, X58) doesn't fit in what is left, if it uses the same counters. Designed as one piece it may need 8 to 12 assignments, 1 or 2 checks and 1 spare, 1 or 2 impact rounds, and 2 or 3 review cycles. That is my judgment: nothing has been researched yet. Don't ask for it now. The method wants that work triaged first. Bring one number for all three.

## Question 4: the limits the owner must see by name

Each can say "paid" with money owed. Show this list with the new test results, before he approves the design. The bill is $100 unless said.

**BillTap can't know. These fit his words.**

1. *Money that moved with no email BillTap can use.* October is paid twice. The extra is refunded, or a paper bill for November uses it. Then one payment bounces. Paid; $100 owed. The same where the refund's email fails the signature check: the specs have BillTap ignore it.
2. *A charge no email shows.* A $10 fee is added in silence, and the bill was otherwise covered. Paid; $10 owed.
3. *A payment entered under a later day than it was made.* A $60 payment is made on the 4th and entered for the 6th. The bill of the 5th asks for $60 that already counts it. Paid; $60 owed.
4. *The user's own figure or mark.* BillTap has $50 for a $100 bill (he accepted this on December 25). Or $60 is marked as paying the $100 bill. Paid; $40 to $50 owed.

**Decided already, by him or by the specs.**

5. *A refund alone* (his decision). $100 paid, $40 refunded: stays paid; $40 owed. *New to him:* it also stays paid when the same $100 bill comes again as a reminder.
6. *A payment that bounces the day before a $0.00 bill.* The specs say that the $0.00 already has the bounce in it. If the biller was a day behind: paid; $100 owed.

**These need his yes by name. BillTap holds a sign that speaks against "paid", and his words of December 25 and 26, read strictly, say to ask.**

7. *The same bill again.* $100 billed, $100 paid the next day, $100 billed again six days later. BillTap takes it for a reminder: paid. If the payment never arrived, $100 is owed. I advise yes. There is a payment for the whole bill, and asking would trouble most people whose biller sends reminders (9,795 of 60,000 test months, against 1,406).
8. *A payment just before the first bill BillTap reads,* for exactly its amount, on a bill that varies. $50 paid on the 1st, $50 billed on the 3rd. Paid; $50 owed if the biller had already counted it. It rests on the day and the amount, the kind of evidence he refused for the next month's bill. I advise yes. Asking would ask everyone whose autopay runs just before the bill, every month.
9. *An older month that was never paid.* The user skips September and pays October's $100, and the biller uses it for September. October reads paid; the biller shows $100 due. The same where October's bill says that September is clear, gives no amount BillTap can read, and BillTap knows no payment for September. I advise yes for both.

**These don't fit his words. Show them as repairs put off, never as accepted limits.**

10. *A fee named in the bounce's own email.* "Your payment was returned, and a $29 fee has been charged." BillTap reads that email and drops the $29. If another payment covers the bill: paid; $29 owed. The evidence is in hand. It belongs to the email reader, since the specs list no fee among the amounts it reads (02:215, 02:237), so it is not C12's to build. *Ticket:* read a charged fee as an amount of its own on a failed or returned payment, and add it to what is owed, or ask. Proposed P2. Until then the message about the bounce should say that the biller may have added a fee.
11. *Two bills for one month read newest first* (X55). Paid; $10 owed in the example on record. It is the next repair in this slice.

*For information:* sometimes the wrong month of two shows as owing. The total is right and a reminder is on.

## Provenance

```yaml
status: blocked   # triage complete; C12 waits on the owner's answer
verdict: triaged
consult_mode: delegated
model: claude-opus-5-6
tree:
  - repository: /home/claude/ep-c12
    head: "HEAD 9a63d7dda8f396226254044be333b8acb185de43"
    uncommitted_paths_read: []
  - repository: /home/claude/s3
    head: "HEAD 6c4d41ff5d4c9c536f8513022a5410a85b60164b"
    uncommitted_paths_read:   # this dispatch's in/ is untracked; the load-bearing files
      - {path: in/APPROACH.md, sha256: 9b272f452aae79845fc18a6382e4f471b33d0c7ff45db653847bf444e6c0bfb0}
      - {path: in/GATE-273.md, sha256: 0cba3dae30f50f09a98aa844ea6e2246286a84b9b42ff1bd3695388ac5e9ba15}
      - {path: in/STOP-22.md, sha256: e336eea9dcef325ee2326a451d557e6ad90b6b938c950d9a7fc42d37501f4c0f}
      - {path: in/DIAGNOSIS-110-113.md, sha256: c709448e1678caa6a0b76c2dc41d7f3a07f0ffb8c222f77fa29e4b389ae84419}
      - {path: in/OWNER-2026-12-25b.md, sha256: 456b4719f9a1e86b559ccd96a0e91c4b647ea79d2aa134d5423e12eb31fe8610}
      - {path: in/OWNER-2026-12-26.md, sha256: 1f0216cc36e082210c996fc53c461e17ca6e9ccf31f268b99132cd22bb8c2a91}
  - repository: /home/claude/ep-ref   # not a Git root; read-only copies
    uncommitted_paths_read:
      - {path: D-016.md, sha256: 24453620eab5a4cc828237e58e1aed761def2ac34c91f5fd18ca0d14ab88a91f}
```

- *How it was worked:* every history by hand, from the biller's ledger and then the text. Nothing was run, and the trial build was not opened. So H1 and H2 are findings about the text; whether the trial build shares them is unverified. Run both on it.
- *Taken from the record, not checked by me:* the test counts (411, 3, 9,795, 1,406, 117, 131).
- *"Twelve in a row"* is Triage 24's eight and gates 270 to 273.
- *RESULT.md is not written:* the dispatch names this file only. Its verdict is the `verdict` line above.
