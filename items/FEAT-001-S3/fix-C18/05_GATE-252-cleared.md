---
phase: vet2
status: cleared
verdict: fits-as-is
gate_round: 2
map_source: inline-unreviewed
date: 2026-12-25
---

# Gate Verdict: FEAT-001-S3 cycle-18 repair, C12 and C13 deltas (scoped re-gate)

Scope: the sections "Delta for this gate" (C12) and "Second delta for this gate" (C13), each judged whole, against
`/home/claude/ep-c12` at 9a63d7d. The rest of APPROACH.md was read as context and not re-judged.

## Proposal (verbatim summary)

C12 changes how `combineFacts` works out what a cycle owes. A $0.00 balance gives the smaller of 07 step 5 and the
cycle's known amount less the counted payments, never below what a figure the biller showed still leaves. On any other
cycle, shown figures only raise. One order over a cycle's own statements fixes its amount, two sets keep the figures
(`shownOwed`, `ownStated`), and a closure whose reflected payment has since ended becomes its $0.00 balance.

C13 changes `resolveReceived`. A receipt tied by amount alone to a scheduled or assumed payment asks when a failed
payment fits it too. A number shared with a reported failure is read before any amount tie.

## Inline Map

Inline, unreviewed, self-grounded. Lines are at 9a63d7d.

- **One computation of what is owed.** `combineFacts` (`src/engine/combine.ts:97`): closed owes 0 (:140), else balance by
  step 5 (:151), else expected amount (:163), else BillTap's side (:237). The engine reaches it through `cycleFacts`, and
  BillTap's reader through `combineCycle` (:269). DD-06 requires the two to stay one computation.
- **Statement writes.** `statementChanges` (`decide.ts:1032`) proposes and `applyChanges` (`state.ts:144`) applies.
  `zeroStatementChanges` (:1016) decides between a closure and a $0.00 balance. `statementClosureAsBalance` (:486) and
  `unclose` (:761) already turn a closure into the balance it stood for.
- **Past due.** `pastDueFacts` (:532) and `pastDueChanges` (:1117). `balanceRestsOn` (:468) is the date test.
- **Cycle record.** The schema refuses unknown fields; `MOVED_FIELDS` (`state.ts:28`) drives moves; `canonicalCycles`
  (`canonical.ts:22`) is the one canonical form.
- **Receipts.** `resolveReceived` (`owner.ts`): number (:511), amount tie (:528-532), then stored and reported failures
  (:546), then the user's entries. `R9.ask` (`rules.ts:200`) is the fall-through for `failed_after`.

## Assumption Ledger

"Trial" means a throwaway build I wrote from the text of the delta. The designer's patch and evidence are under
`items/`, withheld from this gate, and were not opened.

| # | Assumption | Status | Evidence |
| --- | --- | --- | --- |
| 1 | As built, a $0.00 balance ignores the cycle's amount, so a return another payment covers reopens the bill | verified | `combine.ts:149-161`. $100 paid twice, $0.00, one returned: built $100 in 12 of 12 orders, trial $0 in 12 of 12 |
| 2 | The cycle's amount depends on which own statement is read first | verified | `decide.ts:1048, 1052-1058` |
| 3 | `combineFacts` is the one place to change, and no reader outside `src/engine` works out the figures | verified | Search of non-test `src/` for `combineFacts`, `cycleFacts`, `combineCycle`, `balanceAssertion` |
| 4 | Two required fields on the facts and view make an unfilled view fail to compile | verified | In the trial, exactly three test files and one helper stopped compiling |
| 5 | With no added charge, the rule gives the true figure in every order | verified | Trial, own ledger simulator: 144,000 further runs, 0 wrong (built: 9,047 wrong). Every reading order of 700 short histories: no order difference |
| 6 | With a charge some email showed, nothing is newly too low | verified | No run was right as built and low in the trial. All low results with a shown charge had a statement repeating the first amount, the stated limit |
| 7 | A charge no email showed can read lower than as built | verified, stated limit | A few runs in each 10,000; "A charge the biller never showed as past due" |
| 8 | No new order difference but the two stated limits | verified within the tested histories | All orders of 2,100 short histories, one third with an unseen credit: none newly order-dependent. The gate-251 row reproduces: $0 or $20 by order, built $0 |
| 9 | An ignored notice lowers nothing | verified | 0 cases in the simulator. The MN-01 row gives $0 and $40, the same in both builds |
| 10 | No statement or notice takes a paid cycle to owing in silence, but the cycle's ordinary opening | verified | 0 other cases across all runs |
| 11 | A closure's reflected payment ending leaves a $0.00 balance, so a later undo of the covering payment owes | verified | Paid twice, own $0.00, one returned, the other undone: $100 in 12 of 12 orders |
| 12 | A move can join the sets and keep an undated moved figure undated | verified | `state.ts:28, 186`; trial run of `move_cycle_state` |
| 13 | Specs 05 MN-01, MN-04, MN-62, 03:161 and 07 steps 4-5 support the rule; D-016 records the steps past them | verified | Spec text and `/home/claude/ep-ref/D-016.md`, which matches the delta's rule |
| 14 | A late receipt confirms the scheduled retry as built | verified | `owner.ts:528-532`; run: `R9.same_payment`, $0 owed |
| 15 | C13 needs no new rule, relation, card kind or stored shape | verified | `failed_after` reaches `R9.ask` with card `receipt_after_return`; 1432 of 1432 built tests pass in the trial |
| 16 | In the six orders of schedule, return and receipt, $0 remains only where the receipt was read before the return | verified | 24 runs over four number patterns. 3 end at $0, all in the order schedule, receipt, return, each with a Reconcile card, as built |
| 17 | The delta's own run counts and its "two lists of changes" result | unverified, not load-bearing | Evidence is withheld. My trial fails more change-list checks because it always writes the statements' set, which the text does not ask for; no money, card or outcome check failed |

## Verdict & Reasoning

**(a) fits-as-is.**

**C12.** The rule sits in the function that already owns the question, uses 07 steps 4 and 5 without new arithmetic, and
reuses the change a return already makes to a closure. Engine and BillTap's reader stay one computation, and the view
cannot leave the inputs out. Where MN-01 and 03:21 pull apart it follows the must-not case and errs toward owing, and
D-016 records that. What is new in this form was tested directly:
- the "only raises" sentence lowers nothing;
- the newest later own statement restores K's $45 in all 360 orders;
- the closure clause holds after an undo.

I found no silent false "paid" beyond the stated limits.

**C13.** It places a question where 03 "Possible match" asks for one, and puts the shared number ahead of the amount as
03 "Payment attempt" does. The stated cost, one tap on a genuine retry's receipt without a number, is the right side of
principle 7.

### Notes for the builder (none changes the verdict)

1. **C13 rule 2 means all of stage 3, moved ahead of the amount tie.** It must still weigh failed attempts that fit by
   amount together with the numbered report. Reading only the numbered report breaks S-73 F3/F4 (two built tests);
   reading the whole stage passes all 1432.
2. **Delete email data.** `shownOwed` and `ownStated` are per-cycle email figures, so 04's table applies to them: kept on
   Disconnect, removed by Delete email data with the balance. The delta does not say so. It is worth one line in B3,
   since a surviving set would raise what a cycle owes.
3. **An older notice read after a newer answered one** no longer lowers the bill. $100, notices of $75 on May 19 and
   May 24, $100 paid May 31 and returned: $75 or $100 by order in both builds, with $100 in 15 orders instead of 10. It
   is the first stated limit, but "each as built" is true of the two results, not of every single order.

## Resolution Record

EMPTY until the mounting core records its routing.
