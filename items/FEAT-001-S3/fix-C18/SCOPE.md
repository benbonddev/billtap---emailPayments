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
