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
