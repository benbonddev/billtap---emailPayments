# FEAT-001-S3 next

## Where work stopped

NOT READY. C12-1, re-entry 3. Three of four C18 repairs are cleared. Repair 4 is built on this branch in full: C10a without its floor, C10d and C10e. Its design is frozen (C26). Its code review 3 cleared.

## Next action

DC-10 and DC-11 are answered (OWNER-2026-12-24.md). Repairs 1 to 4 are built and cleared. Integrated review 1/15 and adjudication 5 reopened the design for one contract, C12 in a new Slice 5 (DIAGNOSIS 70, D-016): a $0.00 balance on a cycle paid beyond its amount. Impact round c13 is folded (DIAGNOSIS 71). Gate 225 returned three gaps, folded (DIAGNOSIS 72). Gate 226 (12/12, the last re-gate) returned two gaps, folded (DIAGNOSIS 73). Resource stop, STOP-18: re-gates 12/12. The one stop triage (227, SCOPE.md Triage 21) took two changes to one clause, folded and run (DIAGNOSIS 74). DC-12 is answered (OWNER-2026-12-24.md, third instruction). Gate 228 (13/16) found that a statement with no amount bars an older one's; folded as one order over statements with a stored date for the amount (DIAGNOSIS 75). Impact round c14 on CHANGE.md's C12b is folded (DIAGNOSIS 76). Gate 231 (14/16) found that a late charge is forgotten after a $0.00 (07's own example); folded: what a verified past-due notice showed is kept on the cycle (DIAGNOSIS 77). Impact round c15 is folded (DIAGNOSIS 78). Gate 234 (15/16) returned two gaps, folded: the statement's amount is not a figure shown, and a paid bill never starts to owe in silence (DIAGNOSIS 79; X60 new, a P1 candidate to triage). Gate 235 (16/16, the last) found the money rule sound and two narrow gaps, folded (DIAGNOSIS 80). Resource stop, STOP-19: re-gates 16/16. The stop triage (236, SCOPE.md Triage 22) found no new wrong figure and adds nothing; wording folded (DIAGNOSIS 81). DC-13 is answered (OWNER-2026-12-24.md, fourth instruction). **The approach is cleared (gate 237).** Its notes are folded (DIAGNOSIS 82). C27: one Medium finding, folded (DIAGNOSIS 83). C28: good as is, but on a copy rendered before the C27 fold was complete, so it clears nothing. C29: one High finding (a closure left standing after a covered return hides the debt once the covering payment is undone or deleted). Researched (v19) and folded (DIAGNOSIS 84). C30 returned one High: C12 forgets a later own statement of what is left once a $0.00 follows it. Researched (v20) and folded with X60 and X56 (a) as one rule: the newest figure the biller showed is the balance (DIAGNOSIS 85). Impact round c16 folded (DIAGNOSIS 86). Gate 248 returned one element, folded: a shown figure only raises what is owed (DIAGNOSIS 87). X28 is designed with it as C13, Slice 6. Impact round c17 folded (DIAGNOSIS 88). Gate 251 returned two elements of text, folded (DIAGNOSIS 89). Gate 252 cleared both (DIAGNOSIS 90). C31 returned one High, folded: under a $0.00 a statement's amount is worked from its own date (DIAGNOSIS 91). Gate 254 returned an exception that was too wide, folded (DIAGNOSIS 92). Gate 255 folded: which payments a later statement has taken in is worked from the amounts (DIAGNOSIS 93). Gate 256 folded: one definition of what a statement has taken in, for both parts of the rule; an undated amount counts only where BillTap has it too (DIAGNOSIS 94). Gate 257 (24/24, the last) returned two gaps, folded (DIAGNOSIS 95). Resource stop, STOP-20: re-gates 24/24. The stop triage (258, Triage 23) found new false "paid" results in C12's text and gives a smaller rule; an outside review the owner supplied found one of them too and proposes asking the user where the records fit two balances (DIAGNOSIS 96). **Do not build C12 as written.** DC-14 is answered (OWNER-2026-12-25.md): the smaller rule with that question; limits 30 re-gates, 36 review cycles, 285 assignments. C12 is rewritten (DIAGNOSIS 97; D-016 rewritten, D-017 new, X61 with it): readings in place of the nearest set, one optional field `atLeastCents`, and the card `balance_check`. Impact round c18 is folded (DIAGNOSIS 98). Gate 261 (25/30) found the direction right and six gaps, folded (DIAGNOSIS 99): among them, the user's answer is now kept as itself (`answered`). Gate 262 (26/30) found the direction right and five gaps, folded (DIAGNOSIS 100). Gate 263 (27/30) found the direction right and six gaps; one was wording, four are folded, one is a limit put to the owner, DC-15 (DIAGNOSIS 101). Gate 264 (28/30) found the direction right and three gaps, folded (DIAGNOSIS 102); a statement with only a due date is now placed by its email's sent day. Gate 265 (29/30) found the direction right and one gap, an overpayment that the next bill used. DC-15 is answered (OWNER-2026-12-25b.md): BillTap asks, for a refund and by the same standard for the next bill; 32 re-gates. Folded with the owner's breakdown of the false "paid" (fix-C18/FALSE-PAID-2026-12-25.md; DIAGNOSIS 103), which changed four more things. Gate 266 (30/32) found the direction right and seven gaps, five of them in how far rule 12 reaches (fix-C18/05_GATE-30.md). Folded (DIAGNOSIS 104): a refund is money that moves on its own day (rule 12), a later bill may have used an overpayment (rule 13), an entry like a returned payment always asks. Gate 267 (31/32) found the form right and four gaps: a next bill that used the credit and came to more, an earlier unpaid bill the same $0.00 settled, the sentence on what a notice counts, and a refund two bills could own (fix-C18/05_GATE-31.md). Folded (DIAGNOSIS 105), and one more form of the same found by my own draw before the last gate (rule 14; DIAGNOSIS 106). Gate 268 (32/32, the last allowed) found the form right and three gaps, not folded (fix-C18/05_GATE-32.md, DIAGNOSIS 107). **Resource stop, STOP-21: re-gates 32/32.** The one stop triage (269, SCOPE.md Triage 24) advises a smaller rule in place of rule 13 (DIAGNOSIS 108). **DC-16 answered: Ask, with no five-day exception** (OWNER-2026-12-26.md, D-018), folded (DIAGNOSIS 109) with gate 268's three elements. Next: gate 270 on the changed rule (33/36), a narrow impact round c19 on that stored field, closing review C32; when good as is, freeze, scenario S-83 for C18-12 (1) to (62) and the supplements to the 47 credit rows, S-28, S-75 G, S-76 P-after and strict earlier due, S-78-T K-missing, S-81 (7) and S-82 (16) (writer, blind reviewer), build, code review, integrated review 2/15. Then, before outer cycle 19's reviewer: X28 as widened, X56 (a) and X60 (all P1). In cycle 19: X56 (b) to (d), X58 and X55 (P2), both older and both to be fixed inside S3, with X56 (P2) ranked beside X55. Then outer cycle 19 and verification. Source root for this round: /home/claude/ep-c12 at 9a63d7d; the trial build is /tmp/v58 (evidence/v12/candidate-c12.patch).

## In flight

**The build of Slices 5 and 6, since 2026-12-30.** The owner approved the design and authorized the build (DC-22, D-022, `OWNER-2026-12-30b.md`); it is frozen in `fix-C18/08_HANDOFF.md`, digest `sha256:56d6d66c…`. No limit is raised. No further design review unless the build finds a fundamental problem.

| Step | State | Where |
| --- | --- | --- |
| 1. Expected results by hand, two writers | done (S-83, S-84, S-85, the supplement: 878 cases) | `scenarios/C18-S5/` |
| 2. Worked again blind, two checkers; then compared and settled | done; `RULING-C18-S5.md` governs | `scenarios/C18-S5/` |
| 3. Slice 5, one developer, who sees neither `evidence/` nor a trial | built, 3,619 tests pass; the coordinator's rulings in `build/C18-S5-RULING-1.md` | `build/C18-S5-REPORT.md` |
| 4. Independent code review of Slice 5, of verification 288's five amendments together, and of the release gate (X73, X74) | **cleared** at 120338d by the third review (code reviews 4, 5 and 6 of 14). BUG-007 and BUG-008 closed | `build/C18-S5-REVIEW-1.md`, `-2.md`, `C18-S5-S6-REVIEW-3.md`; rulings `C18-S5-RULING-1.md` to `-3.md` |
| 5. The measurements of DC-22 point 5 against the built code, by the coordinator | **done.** 38 of 318,243 (approved 32, before 8,524); ordinary months the same as approved. One defect found (M1, bills that print no date), repaired at 6c930c3 and cleared (code review 8 of 14). Two more forms of X68, (i) and (j) | `build/C18-S5-MEASURES.md`, `C18-S5-RULING-4.md`, `C18-S5-REPORT-5.md` |
| 6. Slice 6 and its review | **cleared** by the same review, no finding to fix | `build/C18-S6-REPORT.md`, `C18-S5-S6-REVIEW-3.md` |
| 7. Integrated review 2/15 | **done.** No P0 or P1; four of its five findings repaired at 1eb6dc3 and cleared (code review 7 of 14); the fifth is S6's | `build/C18-INTEGRATED-REVIEW-2.md`, `C18-S5-REPORT-4.md`, last part of `C18-S5-S6-REVIEW-3.md` |
| 8. X55 with X68 | **approved by the owner, DC-23 (D-023).** The change to the design is written, `fix-X55-X68/CHANGE.md`, and tried out on a throwaway copy (the developer must not see it). Checked twice (`REVIEW-289.md`, three serious findings, all corrected; `REVIEW-290.md`, nothing serious, all amendments in): **`CHANGE.md` is final.** Expected results worked by hand by two people apart, compared and ruled (`scenarios/C18-S5/S-86.md`, `RULING-S-86.md`). **Built and cleared at 0ab153d** by code review 10 of 14 (`build/C18-X55-REPORT.md`, `-REVIEW-9.md`, `-REVIEW-10.md`, `-RULING-5.md`); both gates are recorded and `npm run release-gate -- FEAT-001-S3` finds nothing open. Under way: the measurements of DC-22 point 5 once more, on this code | `X55-X68-PLAN.md`, `OWNER-2026-12-31.md` |
| 9. Outer cycle 19 (closing code review of the whole engine) | **not clear:** three P1, three P2, all about which payment or month an email is about; the balance rules held. Five repaired now (A32 to A36), the sixth with X71 | `cycle19/REVIEW-19.md`, `DISPOSITIONS.md`, `S-87*.md`, `RULING-S-87.md` |
| 9a. That repair | **built:** 44 suites, 4,484 tests pass; the developer's points ruled | `cycle19/REPORT.md`, `RULING-REPORT.md` |
| 9b. Outer cycle 20, a fresh blind reviewer of the whole engine | **not cleared, but no P0 or P1:** four P2, two P3. Four small repairs (A37 to A40), one ticket (X79) | `cycle20/REVIEW-20.md`, `DISPOSITIONS.md` |
| 9c. Its repair (A37 to A40) | **built:** 45 suites, 4,604 tests pass; the developer's points ruled; `FEAT-006` opened | `cycle20/REPORT.md`, `RULING-S-88.md`, `RULING-REPORT.md` |
| 9d. Outer cycle 21, a fresh blind reviewer of the whole engine | **not clear:** two P2, three P3. Two small repairs (A41, A42) and a line of A39 | `cycle21/REVIEW-21.md`, `DISPOSITIONS.md` |
| 9e. That repair | **built:** 46 suites, 4,668 tests pass | `cycle21/REPORT.md` |
| 9f. Outer cycle 22: the reviewer of cycle 21 on the repair and what it touches | the repair is right; **not clear,** one P1 beside it, older (a biller that renumbers a payment when it posts). One small rule, A43 | `cycle22/REVIEW-22.md`, `DISPOSITIONS.md` |
| 9g. A43 | **built:** 46 suites, 4,701 tests pass | `cycle22/REPORT.md`, `RULING-REPORT.md` |
| 9h. Outer cycle 23: the same reviewer on A43 alone | **CLEAR.** The closing code review of S3 is passed, at d732126. 23 of 31 used | `cycle23/REVIEW-23.md` |
| 10. Measurements of DC-22 point 5 | done on `0ab153d`, and again on A32 to A36: no difference. A last short run on the final code | `build/C18-X55-MEASURES.md` |
| 9i. The last deep search found 15 of 60,000 drawn histories with no named limit | one small defect, repaired; **outer cycle 24 CLEAR** at 8cc8727. 24 of 31 used. One line of the test is being made truer | `cycle24/` |
| 11. Final verification, then the page for the owner with the reclassification | **verification passed** at cfaa2e0 (`build/VERIFICATION.md`). **Waiting for the owner:** may X65, X76 and X77 move to later? Nothing else is under way. The merge, the release and the host integration are his separate decisions | `OWNER-PAGE-2027-01-03.md` |

A session that takes over: finish the step that is under way, from its files; repeat nothing that is marked done.

**With the owner, two proposals that hold nothing up:** `RECLASSIFICATION-2026-12-30.md` (keep 13 of the 18 release blockers, close X73 and X74 with this code review, move X65, X76 and X77 to later tickets) and `X55-X68-PLAN.md` (assignments 288 to 290, cycles and returns 42 to 44). Nothing leaves `context/release-blockers.json` before he approves.

**For the product, before the release** (DC-21, point 6): how often undated reminders make BillTap ask, `items/FEAT-003-undated-reminder-questions.md`.

**The stop at 38 of 38 cycles (`fix-C18/STOP-24.md`) is lifted.** Closing review C38 (dispatch 283) returned good with targeted amendments: one High, new with C12 (a reminder drops a past-due notice), and three Medium. All four are folded (DIAGNOSIS 123), with a wider test of my own that draws everything at once and compares after every day (`accounts-all-in`). The built tests: the same 56 expected changes of 1,432. **The owner raised the cycles to 40** (DC-19, `OWNER-2026-12-28b.md`), for C39 and, if needed, C40. No other limit moves. **Closing review C39 returned good with targeted amendments:** one High (rule 2, a later payment taken into an earlier bill), two Medium. All folded, with two more forms that a new search over every small history found (`every-small-history`; DIAGNOSIS 124). Every count was taken again on this form (trial backup `keep-trial/engine-c39b`, outside Git; the patch in evidence is that form): 32 of 318,243 in the big test, none new. **STOP: `fix-C18/STOP-25.md`.** Closing review C40 (dispatch 285) returned good with targeted amendments: two High, two Medium. 40/40 cycles and 285/285 assignments are used. **Lifted by DC-20** (`OWNER-2026-12-29.md`): 42 cycles, 287 assignments. In work, in this order: (1) the release gate's X73 and X74: corrected, 33 tests, open until an independent code review; (2) C40's four findings and the undated emails by D-020 (trial backup `keep-trial/engine-c40a`, outside Git); (3) the short-history searches as permanent tests of Slice 5; (4) every count again; (5) C41 (286). C42 (287) only for amendments. If C42 still asks for corrections: stop, with a recommendation that sorts what is left into fundamental design problems, implementation-level corrections and independently repairable defects.

**Closing review C37** (dispatch 282) returned good with targeted amendments: no High, three Medium, no rule changed (DIAGNOSIS 122). It found X71 and X72, and that X67 to X70 were stated too narrowly. A program now makes the list of every verified email that leaves a paid month paid (`every-kind-of-email`), and C12 gives it as one table.

**DC-18 is answered** (OWNER-2026-12-28.md): option A, five conditions, done (DIAGNOSIS 121). C36 (dispatch 281) had found the rule sound, and X66, X67 and X68. A check of every email that the engine drops then found X69 and X70. Limits: assignments 285/285, cycles 40/40, returns 40/40, impact rounds 19/20, re-gates 36/36 (closed; waived for C12 once, DC-17), repair 4 review 3/14, integrated 1/15, outer 18/31.

**Needed from the owner with the final approval, each by name:** limits 8, 9 and 10 of his page; X64, X65 and X69 to X72 as defects put off and blocking the release.

The counts on the form of C38: 36 of 318,243 runs read paid with money owed, all among the 499 of check 29; 88 too high; 20,813 ask. No rule has changed since they were taken.

## Existing closing obligations

- For the owner's list, beside B2: one email with a payment, its return and its retry can show the bill paid with nothing said, as before this repair, until X43 is built (adjudication 4).

- D-016 to D-021 are recorded in decisions/DECISIONS.md on this branch only. Carry them to main and render at the merge.
- **At the merge, on main (D-019):** queue BUG-001 (X66), BUG-002 (X67), BUG-003 (X69), BUG-004 (X70), BUG-005 (X71), BUG-006 (X72), BUG-009 (X75), BUG-010 (X76) and BUG-011 (X77), with BUG-007 and BUG-008 (the release gate itself), and make FEAT-002, which carries the acceptance for host integration, depend on all eleven. Queue FEAT-003 with them. File X42, X39, X43, X64 and X65 the same way, and give each its `item` in `context/release-blockers.json`.
- **Before S3 closes:** X55's repair with X68 in it; its own gate `repair-X68`; `npm run release-gate -- FEAT-001-S3` must exit 0.
- **Standing, DC-18 condition 4:** if work on X66 or X67 shows that it undermines C12, or would mean significant rework later, stop and bring it forward. First look, 2026-12-28: neither does (each defect's last section). X66 is to be designed with X64.
- `scripts/release-gate.mjs` and its tests are new code, not yet reviewed by anyone else. They go into the next blind code review.
- At the merge, change the fable pins in `roles/claude.yaml` to opus (owner, 2026-12-23).

- **X42 is the next piece of work after repair 4 and is required before release** (owner, 2026-12-23). S3 may close with it open only as a queued P1 that blocks release; nobody may put it aside. File its bug item at the merge, with SCOPE.md Triage 17's drafted ticket and both questions; the owner has answered the second in principle. Its acceptance is the table in CHIPS.md X42, results and not the recheck. X43's fourth form (a late copy of a recorded payment's receipt silences that payment's late return) is a P1 of the same family: design it with X42.

- C18 repair 3 cleared on baa5d7c after its third review. Recheck any obligations affected by the C10a correction. The separate S6 answer check in build/C18-S3-DISPOSITION-1.md remains due, including off-allocation paired entries and old question tokens. With one accepted payment split across O and N, issue and reload the refund question, change only N, and execute each answer. Verify write scope, revision guards, re-decision, money and reminders for exact-number and watch-based matching. Never allow an answer to mutate an unguarded cycle.

- X27 is owed in this fix under D-014 (Triage 4): both reading orders of a qualified zero past-due statement and later return must preserve the earlier cycle's correct balance. Preserve the dated zero evidence and the single-return correction while amending C10a for C12-1. See the independent X27 and S-14 evidence in build/C18-S4-REPORT.md.
- Obligations for S3's close, gathered so far:
  - S6 injects record instants that are canonical (`now.device`, `displace`'s `now`, `observation.sentAt` as stored,
    a future `mergedAt`), and each decision a store commits carries a `now.device` later than every `reversedAt`,
    `suspendedAt` and `mergedAt` already stored (C2; `sentAt` is compared only as canonical text); the host adapter
    hands the engine canonical civil dates. The reported failures S6 supplies are verified failures tied to no known
    payment, within 35 days of their effective date, in any order (C5).
  - The state a displacement plan is applied to holds the watch read's occurrences (C1).
  - S6's `put_overlay` write mirrors `applyChanges`, and a payment's persisted overlays stay at most one non-failed and
    one failed, agreeing on amount and date (a user's edit of either included).
  - S6 stamps a question card's `cycleRevisions` for every occurrence it lists and `hostFingerprints` for those in
    the host read; the displacement picker by its attempt's revision and the offered occurrences' fingerprints
    (HANDOFF's per-kind table); S6 persists or recovers a card's attempts, payments and options after commit (C7).
  - Stored contexts keep the ids their decision read (T-X6). What the seam answers for a repeated event index (C8).
  - The tickets' obligations on S6 and the parser, recorded in `context/CONTRACTS.md` and S6's item: T-X10, T-X11,
    T-X13 (i), T-X14, T-X17, T-X20; the rest of `CHIPS.md`'s tickets with their owners.
  - Listed for the owner as proposed rules: D-012 as amended by D-013, D-014, and C3's choices no spec states (the
    earlier-dated of a failure and a return decided first; the statement balance ahead of the amount due for a
    minimum-due target; the paid amount on a receipt's card), C10's lifting of an older `nothing_due` closure under a
    newer $0.00 balance; a receipt that an undone payment and a failed payment both fit by amount names both (C4);
    and, kept as built because the texts are silent, one email's units of one kind rank decided
    in event-index order.
  - The host contract states whether one payment id can be listed under two occurrences, or an occurrence key or bill
    id repeated, in one read; and what a successor occurrence lists after a schedule change (H-03; C18-1b's fixture
    encodes one reading).
  - T-X2 (b) gains one fact from the build (adjudication `build/C18-S1-ADJ-1.md`, the design holds): fix-C18's C1
    lets a replaced key holding only non-live allocations reach `move_cycle_state`, whose `closedRedacted: false`
    overwrites a successor's `true`. T-X2's acceptance includes both cases (two keys replaced by one; a successor
    already holding state) and their dependence on key order. Cautious direction; no writer of `true` is built yet.
  - Chips X21 to X26 from research v1, X28 from closer C5, and new T-X29/T-X30 under Triage 10 (`fix-C18/CHIPS.md`) go through the queue pass at the merge that files their bug items. No ticket disposition excuses a later confirmed higher-severity obligation.
  - Triage 10 X17: S6 must issue and dispatch actual format/rules/calendar versions, preserve decision IDs/values, prove same-version writer/codec replay and unavailable-version handling before issuance. These and C6's malformed-evidence/event-index diagnostics remain unbuilt S6 obligations.

## Decision cards

### DC-16: Paid twice, and one payment bounces after the next bill

**Answered 2026-12-26: Ask, without the five-day exception, and re-gates 32 to 36** (OWNER-2026-12-26.md, with six conditions). The card as shown: scoped re-gates are spent, 32 of 32 (fix-C18/STOP-21.md). Assignments 269/285, impact rounds 18/20, deep review cycles 31/36.

You pay October twice, $100 each. The next bill comes. Then one of the two payments bounces. The biller may have put the extra $100 on the next bill or an older one, and the emails seldom show it. The last four checks each found another way for BillTap to say "paid" with $100 owed.

- **Ask (recommended).** Once the next bill is in, BillTap asks what the biller shows, with October's reminder on until it is settled. No question where the extra payment was made within five days of a normal next bill, where the user paid again after the bounce, or where the bounce came before the next bill. Cost: it sometimes asks about a bill that is covered.
- **Keep paid where the next bill is the usual amount.** The same rule otherwise. Fewer questions. Where the biller sent the extra back with no email, or the next bill rose by just that much, October reads paid with $100 owed.
- **Stop.** This piece is not built. Today's code tells some people that a covered bill is owed, a must-fix, so the slice can't close.

The first two need scoped re-gates raised from 32 to 36: two planned, two spare. No other limit moves.

### DC-15: A refund, then the other payment bounces

**Answered 2026-12-25: do not accept it, ask.** OWNER-2026-12-25b.md, with two more scoped re-gates (30 to 32), a breakdown of the remaining false "paid" before the final design approval, and the owner's table of what may stay a limit. The card as shown: you pay $100 twice by mistake. The biller refunds one, and BillTap asks "Is October still paid?" as the spec says. The next bill shows $0.00 past due. Then the other payment bounces. $100 is owed, and the rule said paid.

### DC-13: Limits to finish the $0.00 rule and the three must-fix older bugs

**Answered 2026-12-24: yes** (OWNER-2026-12-24.md, fourth instruction). The card as shown:

Scoped re-gates are spent, 16 of 16 (fix-C18/STOP-19.md). Assignments 236/245, impact rounds 15/16, deep review cycles 26/33.

- **Raise (recommended).** Scoped re-gates 16 to 24, impact rounds 16 to 20, assignments 245 to 265. Deep review cycles stay at 33. Planned use: for C12, one gate and one closing review. For X28, X56 (a) and X60, designed together, one or two impact rounds, one or two gates and a closing review. The rest is margin: C12 took six gates.
- **Raise for C12 only.** Re-gates to 18. The question comes back for the three P1s.
- **Hold.** The slice stays stopped.

### DC-12: Limits to finish the $0.00 rule and the two older bugs

**Answered 2026-12-24: yes** (OWNER-2026-12-24.md, third instruction). The card as shown:

Scoped re-gates are spent, 12 of 12 (fix-C18/STOP-18.md). Assignments 227/231, impact rounds 13/14, deep review cycles 26/29.

- **Raise (recommended).** Scoped re-gates 12 to 16, impact rounds 14 to 16, assignments 231 to 245, deep review cycles 29 to 33. Planned use: one gate and one closing review for C12 (2 assignments); for X28, X55 and X56 together, an impact round, a gate and a closing review (4 to 6); the rest is margin for corrections.
- **Raise for C12 only.** Re-gates to 14. X28 is a P1 that must close inside S3, so the question comes back then.
- **Hold.** The slice stays stopped. The branch's code shows $100 owed on a paid bill when one of two payments is returned.

### DC-11: Limits to finish repair 4, second raise

**Answered 2026-12-24: yes** (OWNER-2026-12-24.md, second instruction). Assignments 220 to 231, deep review cycles 26 to 29. The design had no clean closing review after C19 to C25; Triage 20 (fix-C18/STOP-17.md) took out the condition the last three returned on.

### DC-10: Limits to finish repair 4, and two more fixes required before release

**Answered 2026-12-24: yes to both** (OWNER-2026-12-24.md). The design assignments are spent, 208 of 208. The method allows one assessment after that (209), and it says the design now answers every open point.

- **Raise the limits (recommended).** Assignments 208 to 220, deep review cycles 22 to 26. Planned use is one closing review. The rest covers another correction if that review finds one: each has cost three assignments. No other limit changes.
- **Keep the limits.** Repair 4 stays on the branch, unfinished. As built, one email with a second copy of a receipt just outside the window can show a returned payment as paid with no alert (C15-1), so it cannot close.

With it: X39 and X43 are P1, older than this repair, and the same kind of defect as X42. DC-8 made only X42 a condition of release. Recommended: put all three under it.

What the owner should know about X42: two equal payments, one of them returned, in separate emails, with the next statement stored. October owes $200, paid Oct 1 and Oct 8, returned Oct 18 to 22, true figure $100. Before this repair, $100 in all six reading orders. After it, $100 in two, $200 in two, and $0 in two until a "which payment" question is answered.


### DC-9: More design reviews for repair 4, and what the late-return fix involves

**Answered 2026-12-23: raise the limits.** OWNER-2026-12-23.md. The card as shown:

The re-gates are spent, 8 of 8, and 192 of 196 assignments. Repair 4's design is folded and its mechanism has no known defect: gate 191 found none, and the stop assessment asks for nothing to be added or dropped. Gate 191 returned it for one sentence about what the storage layer (S6) must supply. That sentence is corrected. The method needs one more gate before the closing review.

- **Raise the limits (recommended).** Re-gates 8 to 12, assignments 196 to 208. Planned use is one gate and one closing review; the rest is margin, so that another small correction does not stop the run again. No other limit changes.
- **Skip the extra gate.** Go straight to the closing review, with assignments raised the same way. Faster, and the closing review reads the whole design. The last three gates each found a real mistake.

**Correction for the owner about X42.** The recheck was described as the way to the right balance in every reading order. Tried on a throwaway build, it fixes two of the five late cases. The example with $200 owed is not one of them. X42 also has to change how the watch window reads other payments, and add back a payment known only as evidence. It is still the next piece and still required before release, and is accepted on results. It is a larger piece of work than the owner was told.

X43's worst form is a P1 of the same family (a late copy of a recorded payment's receipt can silence that payment's late return). The design proposes it with X42, before release. DC-8 named only X42.

### DC-8: The payment floor in a return's matching window, and the gate limit

**Answered 2026-12-23: Drop, with X42 next and required before release, and the allowance granted.** OWNER-2026-12-23.md. The card as shown:

When a return notice has no confirmation number, BillTap ties it to a payment by amount, inside a window after that payment. Repair 4 made two changes to that window. A statement can no longer shorten it, which D-014 needs. It was also stretched to the day after the latest payment on the same bill cycle: the payment floor.

Example: October owes $200. $100 paid Oct 10, $50 paid Nov 1. The $100 is returned Nov 2, the $50 on Nov 3. Truly owed: $200.

- **Drop the floor (recommended).** October shows $100 owed in all 24 reading orders, with a payment-failed alert, as before this repair. Always the same answer, and wrong for a return this late. A return by Oct 25 is handled correctly in every order. One order difference that repair 4 had closed comes back, as it was before: when the $50 payment settles October (owed $150) and only the $100 is returned Nov 2, October shows $100 owed if the return is read before November's statement and $0 if after. The late cases move to X42.
- **Keep the floor.** $200 in 10 orders and $100 in 14. Right more often and never worse than dropping it, but the answer depends on which email is read first. The owner would be accepting an exception to "Arrival order never decides what happened to the money" (03:21) that this repair introduces.

Either way the re-gate limit has to rise to finish: from 6 to 8, and total assignments from 191 to 196. 186 are used. The remaining design work is one gate and one closing review; the rest is margin. No other limit changes.

X42 is a separate P1, older than this repair: other late corrections can also leave a returned payment counted, by reading order. It is ticketed for the queue. Its design will need the owner's answer to whether an alert already raised may be decided again when a payment arrives later. It blocks nothing here.

### DC-7: Allow a bounded design correction for the two-return P1

Answered: 2026-12-22: "i'm for larger extension, would you be able to resume design and dev work? which process did it follow?"

Applied in OWNER-2026-12-22.md. The larger extension: total 191 including 167, impact 14. Other limits unchanged.

The design reached the agreed 166 assignments and all 10 impact rounds. Assignment 167 is the single required stop assessment and counts toward the total. No further design assignment is authorized. The existing rule can leave $100 owing on a synthetic $200 cycle after both payments were returned. See fix-C18/STOP-13.md for the assessment.

- **Recommended.** Raise the total design assignment ceiling from 166 to 191, including 167 already used, and impact rounds from 10 to 14. Up to 24 new assignments and four impact rounds allow targeted research on both payment sources, impact and premise checks, any required approach review and a fresh independent closer. Stop as soon as the work clears. This is a ceiling, not an estimate of mandatory usage.
- **Smaller extension.** Raise total assignments to 179 and impact rounds to 12. This permits 12 new assignments and two impact rounds with a higher chance of another stop before clearance.
- **Keep the current limits.** Leave repair 4 and S3 parked on the item branch. Keep the three individually cleared repairs and the reproduction as a narrower engineering handoff. It cannot clear S3 or authorize a release with this P1 open.

No other counter would change. No reset, change in product requirements, access to real data, edits to BillTap or merge to main is requested. The matching rule is a technical design responsibility.

### DC-6: Design work allowance for the split-payment correction

Answered: 2026-12-21: Yes, make sure resume checkpoint is saved to git before you resume, if already done so, go ahead

Applied in OWNER-2026-12-21.md. Total limit 166, including 155. Other limits unchanged.

The owner increased the total to 154. The final two normal assignments covered question creation and consumers. The single stop assessment, number 155, confirmed that the correction belongs in this repair. All 35 items remain obligations, including preserving work already implemented. This is not a list of 35 new defects. See fix-C18/STOP-12.md.

- Recommended: raise only the total dispatch limit from 154 to 166. Count the assessment, leaving up to 11 more assignments. Complete the third evidence group, required follow-up and independent checks. Stop as soon as the design clears. No reset of review, impact, scope or implementation limits.
- Smaller extension: raise only the total to 158, leaving three assignments. This may require another stop before clearance.
- Keep the existing limit: park the design with its current evidence. A narrower handoff can document the unresolved case, but cannot claim the engine is approved or remove the requirement.

No product decision or access to the earlier BillTap implementation is needed.

### DC-4: Additional impact/resource allowance

The previous session stopped after c6 with the C10/X32 mechanism still open.
Answered: 2026-12-20: “1. Yes: take the seventh targeted impact round, i increase all  limits by 4.”
Applied in `OWNER-2026-12-20.md` and `fix-C18/BUDGET.md`. No budget counter resets.

### DC-5: Publication of S3 checkpoints

Answered: 2026-12-20: “2. Yes: publish the saved repair records and S3's normal checkpoints to item/FEAT-001-S3, provided they contain no real emails, payment data, secrets or code copied from BillTap. Leave out anything that does and tell me what it was.”
Applied in `OWNER-2026-12-20.md`; content checks and exclusions are recorded with each publication.

C8 retention is answered by DF-01 (2026-12-07), now merged from main. Earlier DC-2
(D-008) and DC-3 (D-010) remain answered. D-009 remains the eventual S3 closing ruling.
