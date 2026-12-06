RESULT (would-be out/RESULT.md)
verdict: partial
Partial missions: M33 (user's own closure writer, trail cold), M36 (final consumer of holds/reminders, trail cold), M39 (final consumer of expected/minimumDue/statementDate), M37 (deployment fact: which stored shapes exist outside the repo). M31, M32, M34, M35, M38 resolved.

FILES NOT WRITTEN: the harness rejected my Write to out/REPORT.md ("Subagents should return findings as text, not write report files"), and the system rules say not to write report .md files. So out/REPORT.md, out/FOLLOWUP.md and out/RESULT.md do NOT exist. The content is below for the caller to place if wanted. Nothing was written to either root. The source repo is clean (git status empty).

Revision: /home/claude/billtap---emailpayments-src/src at f91b06bc17197723cd85dcfa5470a7666c38262e. Paths are relative to src/. Reproduction was done only in a disposable copy at /tmp/ep-copy (no .git, npm ci). Probes are src/engine/__tests__/zzprobe1..11.test.ts there, with outputs in /tmp/probe-out/ (m31.txt, m31b.txt, m34.txt, m35.txt, m37.txt, p6-p11.txt). Run with `npx jest <file>`. Reach words: observed = probe, enumerated = read in full or grep, derived = from invariant.

BOUNDARY FACT: src holds the engine, records, store, ports and one declarations-only file, app/types.ts ("Declarations only", lines 3-4). There is no application layer: no reminder, notification or card consumer, and no caller mapping Change to record writes (act, reminderPlans, attention, cycleViews are declared only). Every "final consumer" step ends at declarations. That is the end of the in-repo trail, not proof that no consumer will exist.

M31 statementChanges (reach: enumerated; probe grid observed)
- Entered by rule R7.statement (rules.ts:151): verified_accepted, owner not several/none. Code at decide.ts:867-932. statementDateOf = effectiveDate only when dateMeaning is statement or sent, else undefined (relate.ts:151). `sent` behaves as `statement`.
- sets = amount qualifying or qualifying_zero, and agrees, and not uncertain, and (no template binding or stamp fresh) (decide.ts:870). Chosen amount by cardTarget (decide.ts:280-286).
- Gate olderThanBalance (decide.ts:392): date < balanceRestsOn, string compare. restsOn = later of own statementDate and balanceAsOf (assertion date; closedAsOf only for nothing_due and settled_per_statement). Equal dates pass. Undefined date counts as older if restsOn exists. expected, minimumDue, skipped closure and HostBill.debt.balanceAsOf (never read in src) are not compared. A second test, olderStatement (decide.ts:882), uses own statementDate only.
- Emission rows: (a) apply_statement{statementDate?, expected?, minimumDueCents?} unless olderStatement; (b) expected written iff sets and not stale, basis minimum_due only if cardTarget is minimum_due; (c) minimumDue in the same change; (d) clear_closure iff expected>0 and closedBy is nothing_due (not settled_per_statement or skipped); (e) update_binding statementSeen; (f) $0 and not stale: set_closure nothing_due with asOf = S (no asOf if undated), then end_hold iff a hold is stored; (g) earlier open cycles when the claim has a template past_due amount of 0 and stamp fresh: statement_balance target or undated gives an earlier_open card (reason earlier_open_date_unknown when undated, else earlier_open_minimum_only); minimum_due or unset target gives set_closure settled_per_statement plus end_hold. Never emits set_balance_assertion or effects.
- Observed grid: stale and own undefined writes apply_statement{statementDate} only (so statementDate can end up older than an assertion). A $0 statement overwrites skipped and settled_per_statement with nothing_due. A $>0 statement writes expected and leaves skipped and settled_per_statement closed. A $0 statement with minimum above zero closes as nothing_due and stores the minimum.
- Tests: decideStatements.test.ts S-12/14/15/36, reviewCycle5/6/10/11/12/14/16. No test asserts end_hold with a statement closure; no test asserts the two earlier_open reason codes.
- Surprise: the dated statement_balance card carries the code earlier_open_minimum_only.

M32 change kinds (reach: enumerated; applied-twice observed or derived)
- Applied in state.ts:49-225. apply_statement (142-151): overwrites statementDate unguarded; writing expected deletes settledAmount; absent fields do not clear. set_balance_assertion (152): replaces the whole object, no date guard. set_closure (157-163): closedAsOf set or deleted if no asOf. clear_closure (164): deletes closedBy and closedAsOf, leaves closedRedacted. end_hold (173): deletes holdEndsAt and backupReminderAt only if stored. set_hold is a no-op (170). None touch cycleRevision; the store raises it (store/effects.ts:124, kernel.ts:493). All are idempotent.
- Emitters: apply_statement only at decide.ts:874-893; set_balance_assertion at 939 (past due alert/reopen) and 642 (unclose); set_closure at 903 and 926; clear_closure at 898, 940, 638; end_hold via endHold() (decide.ts:477) and displace.ts:81,101.
- Surprise: set_closure without asOf deletes closedAsOf; clear_closure keeps closedRedacted.

M33 writers of balance and closure (reach: engine writers enumerated; user closure writer UNRESOLVED)
- Writers: statement unit (M31); past_due unit (pastDueChanges, decide.ts:933: assertion only if alert or reopen and dated; reopen clears any closedBy including skipped); failed/returned/cancelled via correctionOutcome (decide.ts:953: reopen = unclose = clear_closure plus $0 assertion at closedAsOf iff statement-made, has closedAsOf, and stored assertion absent or strictly older; end_hold always); received/scheduled set_settled_amount; displace (end_hold, move_cycle_state).
- skipped has a schema literal (records.ts:195), a combined mapping (combine.ts:362) and an earlier_open card action 'skip' (decide.ts:921), but no writer in src. Overwritten by a $0 statement; cleared by past-due reopen; not touched by returns (correct) (reviewCycle3.test.ts:92 pins a cancel keeping skipped).
- Order: within a decision, apply_statement, clear_closure, update_binding, set_closure, end_hold, then earlier cycles. Across a call, units sorted by KIND_RANK (owner.ts:68) then event index; each decided on prior proposals applied.
- Cold trail: searched identifiers skipped/'skip', closedBy writers, CardAction consumers. Would settle: S6 act() or the host.
- Surprise: closedRedacted has no writer except move_cycle_state; holdEndsAt/backupReminderAt have no writers at all.

M34 combineFacts balance branch (reach: formula enumerated; 88-case probe observed)
- combine.ts:138-180 precedence: closed (remaining 0, settled, basis closed; assertion and expected not read) > balanceAsOf > expected > BillTap side. closedAsOf is not passed (EmailCycleFacts.closed has no date).
- Assertion branch: remaining = max(0, amount + addBack - sum of counted payments with paidOn > asOf). addBack = failed rows with paidOn <= asOf and failedOn strictly > asOf (BillTap rows, and unlinked email rows by endedOn). Unknown failure date is never added back. Flagged rows are not counted and block settled. owedCents follows expected even in the assertion branch.
- Closure vs return date logic lives in decide (unclose, statementClosureAsBalance), not in combineFacts. Observed: return dated on or before closure date gives correct (stays closed); after gives reopen (clear_closure plus 0@closedAsOf); sent-dated or no closedAsOf gives reconcile (R6.date_unknown).
- Tests: combined.test.ts S-40, 41, 42, 51; reviewCycle10:46, 15:69, 16.
- Surprise: after a past-due reopen the cycle can read owed 0 with remaining 5000; a $70 statement newer than an assertion reads remaining 10000, basis balance, owed 7000.

M35 hypothetical state (reach: observed plus code read)
- correctionFacts (decide.ts:419-442) applies [linked correction changes + statementClosureAsBalance] at index -1 and reads only combinedOf(...).settled. applyChanges copies arrays and records (copy-on-write). Observed on a deep-frozen state: decide and applyChanges do not throw, input serialization byte-identical, stored DecisionContext still shows the closure. Needs state.host to contain the occurrence (else cycleStateOrNew throws, state.ts:45). The only clock use is reverse_allocation at: env.now.device (decide.ts:325), which can affect which cycle shows an ended row via reversedAt ranking (combine.ts:293).
- No test asserts input immutability directly; replay.ts re-runs the hypothetical and is checked after every test.

M36 holds and reminders (reach: engine path enumerated; consumer UNRESOLVED)
- Fields records.ts:200-201. Writers in src: none (set_hold is emitted at decide.ts:848,861 and no-op at state.ts:170). Deleters: end_hold. Readers: existence checks (decide.ts:477, state.ts:174), displace.holdsEmailState, MOVED_FIELDS. Ended hold = both fields absent, indistinguishable from never held.
- end_hold is emitted with $0 statement, settled earlier cycle, past-due alert/reopen, every correction outcome (including correct), receipts, reschedules, displacement. Not by a $>0 statement or by assertion/closure changes themselves.
- Cases: $0 assertion with hold not ended is excluded for decide's own sequences (unclose and correctionOutcome end the hold in the same decision); closure cleared with assertion held, no hold remains unless written later; closed with ended hold reads basis closed, remaining 0.
- Tests pinning end_hold: reviewCycle5:26,35, reviewCycle12:71, decideCorrections.test.ts:66-74, displace.test.ts:77,103-129. None for statement closure or past-due.
- Cold trail: searched hold identifiers, ReminderPlan/reminderPlans/attention, EmailPaymentsCore implementers. Would settle: S4/S6 code.

M37 stored shapes and arrival order (reach: producibility enumerated; deployment data UNRESOLVED)
- Producible by decide: assertion plus closure together (earlier cycle past due then NOV $0 statement; or own-cycle assertion then equal-or-newer $0 statement; reviewCycle3.test.ts:52-56 builds it by hand); closure without assertion; assertion older than statementDate (return then $70 statement); assertion newer than statementDate; nothing_due with closedAsOf; nothing_due without closedAsOf (undated $0 statement when restsOn is undefined); settled_per_statement always with closedAsOf. Not producible by decide: skipped, closedRedacted.
- Git eras: set_closure without asOf at d5667a3; clear_closure 27c5482; closedAsOf 7f8cd93; olderThanBalance d6fd4fc; closure-as-balance 98aa454. Earlier eras can leave undated closures.
- Order dependence: statement ($0, 10-28) then return 11-02 gives reopen, remaining 10000 (SEQ1); return then statement gives closed, remaining 0 (SEQ2). Same statement re-read after reopen re-closes (SEQ1b). Return on or before the closure date gives correct.
- Equal-date tie: assertion date equal to closedAsOf; unclose keeps the assertion (strict <): remaining 15000 versus 10000 when the assertion is older (probes Q1, T1 vs T1b).
- Same date, different amount: the later read replaces expected, no tie-break.
- Surprise: comments at decide.ts:374-379 and reviewCycle13.test.ts state order should not decide; SEQ1 vs SEQ2 differ.

M38 other deciders (reach: enumerated by grep; disagreements observed)
- Date tests: olderThanBalance (decide.ts:392, used 456/887/918), olderStatement (882), unclose strict < (640), correctionFacts.dateKnown (433-436), pastDueFacts paidOn > statementDate (464-467), combineFacts (assertion date only), owner/refineUnit use effectiveDate for every dateMeaning (owner.ts:182, decide.ts:490), earlier-cycle filter (916), windowOpens uses own statementDate only (relate.ts:74), matchAmount/variableSettlement use presence only.
- Settled tests: combineFacts closed branch, isOpen (relate.ts:67), isClosed (decide.ts:413), statementClosure (357), unclose (637), past-due reopen clears any closedBy, row d clears only nothing_due, displace.holdsEmailState, kernel.ts:481.
- Disagreements: (1) olderStatement vs olderThanBalance differ when own statementDate is undefined or older than the assertion/closure date; (2) equal dates pass the gate but unclose keeps the assertion; (3) combined view ignores closure date while decide reads it, and after clear_closure an older assertion outranks a newer expected; (4) closedRedacted is closed to combineFacts and isClosed but open to kernel.ts:481 and survives clear_closure; (5) isOpen false for canceled while isClosed is not; (6) skipped is closed to combine but not a statementClosure.
- No test pins disagreements 1, 2, 3 or 4.

M39 readers of expected, minimumDue, statementDate (reach: enumerated; consumer outside src UNRESOLVED)
- expected: cycleFacts (settledAmount first) feeding combineFacts remaining and owedCents; matchAmount (relate.ts:171); variableSettlement (decide.ts:701); displace and MOVED_FIELDS; declared EmailCycleView.expected.
- minimumDue: only askCard (decide.ts:807), choosing card_below_balance vs partial; displace/MOVED_FIELDS. Not read by combine, not in EmailCycleView.
- statementDate: windowOpens (relate.ts:75) and its users in owner.ts; balanceRestsOn and olderStatement; displace.
- apply_statement alone (no expected or minimumDue): sets statementDate only; combined view unchanged (probe P9: remaining 10000, owed 10000 before and after), window opens at the new date, older minimumDue remains. With no S and no fields it is an empty change that still creates a cycle record if absent.

CROSS-MISSION DISCOVERIES
1. statementChanges never writes or clears balanceAssertion; combine ranks closed > assertion > expected, so a newer statement's expected can be shadowed for remaining.
2. Equal-date assertion and closure tie (strict < in unclose).
3. Reading-order dependence (SEQ1 vs SEQ2).
4. Closure dates exist only in decide, not in the combined view.
5. No consumer layer in src.
6. skipped has no writer; $0 statements overwrite it and past-due reopen clears it.
7. statementDate can be written below the stored assertion date.

COVERAGE (all missions): engine/{decide,state,types,combine,relate,owner,displace,replay,rules}.ts, records/records.ts, app/types.ts, ports/host.ts, store/{kernel,effects,port}.ts, the named test files, git log -S for the writer eras, and greps for each identifier. Probes in /tmp/ep-copy; the full engine suite passed there before probes were added.

FOLLOWUP (would-be out/FOLLOWUP.md): None. The unresolved items (user closure writer, hold and reminder consumers, deployed stored shapes) need code or data outside src (S4/S6 or the host); they are not neutral source questions answerable from this revision.

MEMORY: nothing to save.
