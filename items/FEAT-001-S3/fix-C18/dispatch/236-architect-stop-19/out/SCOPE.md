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
