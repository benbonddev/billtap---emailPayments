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
