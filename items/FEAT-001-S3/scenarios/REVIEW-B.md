# REVIEW-B: comparing review of S-40 to S-68 (FEAT-001-S3, group B)

Scenario-reviewer, second (comparing) dispatch. Branch `item/FEAT-001-S3`. Dispatched at commit 0e4f038; the checkout's
HEAD is a147695, which differs from 0e4f038 only in `REVIEW-BLIND-A.md` (a group A file, not opened), so every file read
here is as it stood at 0e4f038. No figure below comes from code; nothing under `src/` or `scripts/` was opened.

## What I read

- `CLAUDE.md`.
- `items/FEAT-001-S3/scenarios/`: `S-40` to `S-68` (`.inputs.md` and `.md`), `FIXTURES-B.md`, `INDEX-B.md`, `INDEX.md`,
  `REVIEW-BLIND-B.md` (the blind reviewer's working).
- `items/FEAT-001-S3/build/S3-DESIGN-NOTES.md`, all sections including section 11 (A1 to A9).
- `items/FEAT-001-S3/REQUEST.md`.
- `items/FEAT-001/design/08_HANDOFF.md`: Conventions, C2, C4, C4a, C5, C7, slice S3 (and the C6 lines that sit between C5
  and C7 in the file).
- `context/specs/BillTap-Email-Payment-Detection/`: 07 in full; 03 in full; 05's cycle, sequence and must-not tables; 04's
  "Delete email data" passage, data model and "What each control keeps"; 01's lines on Delete email data. 00's design
  principles as `CLAUDE.md` quotes them. 02, 06 and the README were not needed: no group B outcome turns on them.
- `decisions/IN-FORCE.md`; `context/CONTRACTS.md`.

Not opened: anything under `src/` or `scripts/`, any group A file (S-01 to S-39, FIXTURES-A, INDEX-A, REVIEW-BLIND-A), any
other item's folder (DD-xx rulings are cited only as the handoff and notes quote them), any BillTap code.

## How outcomes are classified

- **Settled (a):** a cited passage of the specs or the handoff fixes the outcome. Where the fixing passage is reached by an
  argument rather than read off one sentence, the entry says "by inference" and gives the argument (one case: S-49 D, E).
- **Reading stated (b):** the passages leave it open; a stated choice in `S3-DESIGN-NOTES.md` (cited by section and item,
  or A1 to A9) fixes it, and I found the choice consistent with the passages. Marked in the scenario file as "reading
  stated: <reference>".
- **Pin removed (c):** neither settles it. The scenario no longer asserts it and carries a one-line note.

FIXTURES-B's standing assumptions (SA-n) and open points (OP-n) are the writer's, not stated design choices, so they never
make an outcome (b) on their own.

Three readings apply to almost every scenario and are not repeated below:

- `basis` labels (`billtap`, `balance`, `expected`, `closed`): C4a names the field and gives no values. Reading stated:
  notes section 5 item 11. Consistent (a branch tag contradicts nothing).
- `owed` reported: the expected amount when there is one, else BillTap's `owedCents` (a): 07 step 4 ("What's owed. The
  expected amount when there is one ... Otherwise BillTap's amount"), with C5 removing `adjustmentCents`. `owed` 0 for a
  closed cycle is reading stated: notes section 5 item 14, consistent with 07 step 3 ("A closed state owes $0").
- `notYet` floored at 0 and several scheduled attempts summed: reading stated, notes section 5 items 13 and 12; 07 step 7
  gives neither, and both are consistent with it.

Every scenario's `S-nn.md` now ends with a "Comparing review (REVIEW-B)" paragraph naming the passage behind each settled
outcome and the notes reference behind each stated one.

## Summary

No figure the writer asserted was wrong. In no case did the writer and the blind reviewer give two different definite
figures; every difference was an open point on one side. The three "corrected" scenarios are cases the writer had left
open that a passage or a stated choice settles; the five "pins removed" drop an assertion that nothing settles.

| Scenario | Status | Difference with the blind working | Resolution |
| --- | --- | --- | --- |
| S-40 | agrees | none (NS-1 basis) | item 11 |
| S-41 | agrees | none | (a) |
| S-42 | agrees | B: NS-2, on-date payment | (b) item 13 |
| S-43 | agrees | none | (a) |
| S-44 | agrees | none; control's state wording fixed | (a) |
| S-45 | agrees | D: NS-3, how "It didn't go through" is stored | figure (a); input date fixed |
| S-46 | agrees | none; input wording fixed | (a) |
| S-47 | agrees | none | (a) |
| S-48 | agrees | C: NS-4 floor; D: NS-5 sum | (b) items 13, 12 |
| S-49 | agrees | D, E: NS-6, reduced add-back | (a) by inference |
| S-50 | agrees | none | (a) |
| S-51 | agrees | E: NS-7, owed when closed | (b) item 14; input rem fixed |
| S-52 | agrees | none; input wording fixed | (a) |
| S-53 | corrected | C: writer open, blind 4000; D: NS-8 | C (a) table row 4; D (b) item 13 |
| S-54 | agrees | none | (a) |
| S-55 | corrected | C2: writer open, blind 0 | (a) C4a floor; B input date fixed |
| S-56 | agrees | none | (a) |
| S-57 | agrees | none | (a) |
| S-58 | pins removed | E: NS-9; G, H: NS-10 | E (c); G, H (b) A7 |
| S-59 | agrees | none | (a) |
| S-60 | agrees | 5, 6: NS-11; 9, 12: NS-12; 13 pre-fill | (b) section 4, section 6; case 13 input fixed |
| S-61 | agrees | A2: NS-13; Part C relations and cards | (b) section 4, section 6 |
| S-62 | pins removed | NS-14, NS-15, NS-16; writer's orders | (b) section 7, A6, section 6; orders (c); inputs fixed |
| S-63 | pins removed | NS-17 | (b) section 7, 9; `displacedAt` unset (c); input fixed |
| S-64 | agrees | e: NS-18; g: NS-19; i: NS-20 | (b) section 7, A6 |
| S-65 | pins removed | NS-22, NS-23, NS-4, NS-5, NS-15 | att-3 row (c); rest (b) items 12, 13; input fixed |
| S-66 | corrected | 3, 4: NS-7; 11: writer open, blind NS-25 | (b) item 14, A7; inputs fixed |
| S-67 | pins removed | A, C-A: NS-26 | (b) A4; B's "replaced" overlay (c) |
| S-68 | agrees | C: NS-29; B: NS-28 (unasserted) | (b) section 4; input fixed (A2) |

Counts: **agrees 21, corrected 3, pins removed 5** (29 scenarios).

## Per scenario

### S-40 (agrees)
All five steps settled (a): 07 steps 2, 5, 6, 8; 07's worked paragraph; CYC-41 ($0.00, $20.00, $10.00, $10.00, $0.00);
exercise 29; 03 "Balance as of the statement" (the same statement again changes nothing). Writer and blind agree on every
figure. Test data: the fixture choice (the $50 payments before the statement, the $10 ones after, all email-side) fits
the catalog row, which gives no dates; the step-4 re-applied assertion is a no-change write as 03 says.

### S-41 (agrees)
Both bases agree with the blind working. C1, C2 (a): 07's paragraph ("returned Nov 4, $60 is due; returned Oct 28 ...
$10 stays due", base X), exercise 29 and CYC-41 ("one dated Nov 4 adds $50", base Y). C3, a return dated on the statement
date (a): 03 "Balance as of the statement", "one dated on or before it is already in the balance". C4 (a): 03 "Balance as
of the statement" sends a return sent after the statement to Reconcile, and 03's Reconcile row says "nothing changes until
answered", so the records are the base state. Test data: the two bases are FIXTURES-B OP-1, worked rather than chosen.

### S-42 (agrees)
A, C, D, E, F agree (a): 07 step 5; 03 "Balance as of the statement" (never subtracted again; same statement changes
nothing; "A newer statement replaces the assertion"); MN-62. **B** (payment dated on the statement date): writer 2000;
blind NS-2, 2000 or 1000. 07 step 5 and 03's balance arithmetic subtract only payments that "took effect after" the
statement date; 03 "Statements" says a past-due amount "counts only against payments that took effect before the
statement's date", which points the other way for the contradiction test. The passages are in tension, so not (a).
Reading stated: notes section 5 item 13 ("counted payments dated after it"), consistent with both arithmetic passages.
Writer's 2000 stands.

### S-43 (agrees)
$70 before and after Disconnect (a): exercise 33; 03 "Balance as of the statement" ("The failed payment keeps the
return's date, so this still holds after Disconnect"); 07 step 5. The failed row's shape: (b) item 12. Test data: the
after-Disconnect records strip `evidenceIds` and the assertion's `decisionId` exactly as C2 and 04's control table say.

### S-44 (agrees)
rem 5000 (a): exercise 34; table row "P failed or was returned (an overlay, or its linked pair, DD-30)"; C7 (a linked
email payment counts for nothing). Control rem 0 (a): table row 2. att-1's failed row with `linkedTo`: (b) item 12.
Edit: the control said "`al-1` live and merged"; C2 defines live as none of `reversedAt`, `suspendedAt`, `mergedAt`, so it
now reads "merged (not reversed)". Test data: the intents (pay-1 `partial`, pay-2 `settled`) are OP-2, an input choice the
exercise needs (with both `settled`, pay-1 would still settle and rem would be 0); notes A7 makes intents the host's, named
by the scenario, so the choice is admissible. Host `rem` 0 matches C5 (a settled-intent payment).

### S-45 (agrees)
A $50, B $100, C $0, D $50: all (a), stated by exercise 34 and 04 "Delete email data" ("counts for nothing, so the cycle
owes BillTap's estimate less the user's other payments"; "'I did pay' clears a flag; 'It didn't go through' marks that
payment failed as the user's decision"). Blind NS-3 (how and with which date the answer is stored): the writer's failed
overlay is an assumed shape, unasserted except through the figure, which every shape gives. **Input fixed:** D's
`failedOn` was 2026-11-04, the deleted return's own date, which the store no longer holds (exercise 34: "The email store
keeps no email amount or date"; 04 `openRedacted`: "no email amount or date"); it is now 2026-11-10, the answer's date.

### S-46 (agrees)
Main $10 due with one $90 payment (a): exercise 37; C4a required test; table row 3; 07 step 1; C7. K1 (a) row 2; K2 (a)
row 1. **Input fixed:** `al-1` was "live 9000 with `mergedAt`"; now "merged, so not live" (C2).

### S-47 (agrees)
rem 0 (a): C4a ("$0 if at least one BillTap payment with intent `settled` still settles"), row 1, and its required test.

### S-48 (agrees)
rem 6000 and totals 4000 in every case (a): C4a (no P); 03 "The reminder-hold rule" ("The $10 counts toward the balance
only when a receipt or the user confirms it"); 07 step 2. A, B notYet (a): 07 step 7. **C** floor: writer 0; blind NS-4
(0 or -1000): (b) item 13. **D** two scheduled attempts: writer 2500 (summed); blind NS-5 (summed, earliest or latest):
(b) item 12. Test data: host `rem` 6000 matches C5 (owed less partial progress).

### S-49 (agrees)
A, B, C, F (a): C4a reconciled branch ("`remainingCents` plus the amounts of BillTap payments that no longer count or were
reduced, capped at `owedCents`"; the settle table is read only "otherwise"). **D, E**: writer 5000 and 7000 (the add-back
is the reduction); blind NS-6 (5000 or 8000; 7000 or 10000), because the handoff's phrase "the amounts of ... payments
that ... were reduced" can name the payments' whole amounts. Settled (a) by inference: C4a says `combineCycle` implements
07 steps 1 to 8 and re-derives only the no-expected branch of steps 4 and 5, so 07 step 1 stands ("A payment with an
overlay takes the overlay's amount") with step 4's "an overlay's amount replaces the user's entered amount without
counting either twice". BillTap's reconciled remaining counted pay-1 at its entered 5000; adding back 5000 would count it
at $0, adding back 2000 counts it at its overlay's 3000, as the `counted` and `totals` columns already show. Confidence:
high on the arithmetic; the handoff's phrase alone does not decide it. Writer's figures stand.

### S-50 (agrees)
A, B (a): table row 4. C (a): 07 step 2 and 04 "Delete email data". Blind recorded the table's missing flagged row as a
handoff gap; for C the figure is settled by 04 regardless.

### S-51 (agrees)
A to D (a): C4a ("verified evidence of what was owed outranks BillTap's settle-by-date default"); 07 steps 4 to 6; C, 03
"Matching rules" ("A settled amount replaces all of these"). **E** owed: writer 0; blind NS-7 (0 or 10000): (b) item 14.
E's rem, settled, counted and totals (a): 07 steps 3, 8. **Input fixed:** E dropped pay-1 but kept host `rem` 0; with no
payment and `reconciled` false, C5's remaining is 10000.

### S-52 (agrees)
R1a, R1b, R2a, R2b (a): rows 1 and 2, the C4a floor, C7. **Input fixed:** R2b's `al-1` was "live with `mergedAt`".

### S-53 (corrected)
Control, A, B (a): rows 1 and 4. **C** (linked att-2 failed, no overlay yet): writer left it open ("whether the combined
view must fail pay-1 from the link alone is not stated"); blind 4000 by row 4. The table row reads "P failed or was
returned (an overlay, or its linked pair, DD-30): no: P counts for nothing", which names the link alone as a way P fails.
Settled (a); C now asserts rem 4000, counted att-1, totals 6000. **D** (flagged P with an email payment present): writer
4000; blind NS-8 (4000, or 0 if the table is read alone). (b) item 13 ("`toCheck` makes one count nothing"; P still
settles only if "it counts at its own amount"), consistent with 07 step 2 and 04's "counts for nothing"; the table has no
flagged row, so the passages alone do not decide it with an email payment present.

### S-54 (agrees)
Control, A, B, B2, D (a): row 5 ("dated on or before P" includes P's own date) and the required test "(both leave $60
due)". Test data: "default intent" is written as `settled` (SA-1). The $60 holds under `partial` too (10000 - 4000), so
SA-1's stated reason is wrong (see Standing assumptions); `settled` is still the right input, because only it exercises
row 5.

### S-55 (corrected)
A, B, C (a): row 5 ("cancelled", "displaced to another cycle (`needsPlacing`)", "reduced by an Update"); C counts pay-0 at
its overlaid 4000 (C4a: "at their overlaid amounts"). On B: an occurrence present in the read has `needsPlacing` rows only
as C7 attaches them ("each open occurrence of the bill that the displaced payment's picker offers"), so row 5's clause can
only mean rows on P's own occurrence. **C2** (an earlier payment raised by an overlay): writer left it open (OP-4); blind 0
under both readings. Settled (a): if P settles, BillTap's side is 0; if not, 10000 - 7000 - 4000 = -1000; C4a floors what
is still owed at $0 either way. C2 now asserts rem 0, settled, counted pay-0 at 7000 and pay-1, totals 11000; OP-4 itself
stays unasserted. **Input fixed:** B's `suspendedAt` was 2026-10-20 on a key due 2026-10-08; C4a displaces only an
occurrence due on or after the run's date, so it is now 2026-10-06.

### S-56 (agrees)
A to E (a): row 6 ("a payment of either side dated after P changed in any way: yes"); E row 1 and the floor.

### S-57 (agrees)
A (a): C4a's closing paragraph, with row 5 giving the same answer, so the input's "entered on 2026-10-12" (a fact no C5
field carries) is not needed. B (a): row 6.

### S-58 (pins removed)
A, B, C, D, F agree (a): C7 (linked counts nothing); 07 step 1 and C4a DD-30 (an unlinked pair "count once ... whether or
not the link is recorded yet"); 03 "How emails relate" (equal amount, within 5 days); DD-34 exclusion (C4a, C7). B's
choice of the counted row (the BillTap one): (b) item 13, consistent with C7's linked case. **E** (exactly 5 days): writer
pairs (inclusive); blind NS-9. 03 says "within 5 days"; notes section 4 says "within 5 calendar days"; only SA-5 says
"inclusive". **Pin removed (c).** **G, H** (two email payments pass against one BillTap payment): writer pairs the
earliest (date, ID); blind NS-10 (one pairs, or none). (b) A7 ("pairing takes email payments in (date, ID) order, each
paired with the earliest (date, ID) eligible BillTap payment"), consistent with 07 step 1 (one user payment is one
transfer). **Input fixed:** case A's `al-1` was "live" beside `mergedAt`.

### S-59 (agrees)
Every figure (a): CYC-21; 03 "Matching rules" (settled amount replaces expected; "BillTap's refreshes of its own estimate
never change it"); 07 step 4. The `whole_bill` label for basis `user`: (b) item 12. Test data: host `rem` before and after
the refresh (route B 1000, 1500; route E 10000, 10500) match C5.

### S-60 (agrees)
Cases 1 to 4 (a): CYC-02. In range with the setting on, Auto closing at the paid amount (a): 03 Auto row and "Variable
bills", 07 step 4; the write's shape (b) A3. In range with the setting off, Ask with "Whole bill" pre-filled (a): 03,
CYC-02, MN-61. Out of range and no basis, Ask (a): 03 rule 9. **5, 6** inclusive edges: blind NS-11. (b) notes section 4
"Matching" ("bounds inclusive in integer cents"), consistent with "within +-15%". **9, 12** fractional bounds: blind NS-12.
(b) section 4 (exact integer comparison), consistent (no passage rounds the bounds). **13**'s `whole_bill_prefilled`
reason, rule IDs, card kind and actions: (b) section 6 item 18 and section 3. **Input fixed:** case 13 had `lastPaid` null
while the setup's previous cycle was paid in BillTap (C5's `lastPaid` is BillTap's latest paid tuple "at any age") and
`autoLevel auto` needs a recorded payment; case 13 is now a bill never paid on either side, `autoLevel ask`, window opening
at D - 21 as before. Auto fails on the missing basis whatever the history, so the case still isolates `no_basis`.

### S-61 (agrees)
A1, A3 (a): "within the user's range if set" gives the same answer under both readings. **A2**: blind NS-13 (replace or
union). (b) notes section 4 (the range replaces +-15% when set), consistent with 03's wording and the narrower test
(principle 7). Part B outcomes (a): 03 Auto row (equal to a statement-backed remaining; never above), "Partial payments",
"Overpayment". Part C outcomes, Ask (a): 03 "How emails relate" (a receipt for a cycle with an accepted payment it does not
attach to "always goes to Ask"). Part C's `match` against the combined remaining, its relations (`other_accepted`,
`user_payment_differs`) and cards: (b) section 4 "Matching" and "Relations", section 6; consistent with 03 "The
reminder-hold rule" ("expected amount minus payments already allocated") and 07 (every surface reads the combined view).
Part D (a): 03 "Credit cards"; D6, exercise 39. Card kinds and actions: (b) section 6 item 18. Test data: C3's pay-1 (09-25)
and att-1 (10-02) are 7 days apart, so no pair under any reading of "within 5 days".

### S-62 (pins removed)
Settled (a): CS2 displaced and CS1 not (C4a "Displacement"); one picker per suspended payment with C2's subject;
suspension, not reversal; the expected amount kept and counting nowhere; holds ended; payments counting nowhere (rem 10000,
totals 0); case B (due on `today`). Blind NS-14 (instant): A6 gives `displace` a `now`; still unasserted. NS-15 (offered
occurrences): (b) section 7 item 19 ("offering the bill's open occurrences"), consistent with C4a (the answer re-allocates
"under the chosen cycle's matching rules"). NS-16 (actions, priority): (b) section 6 item 18. The writer asserted the union
of `end_hold` and `displacedAt` over the proposals; A6 states that the first picker carries both, so the file now asserts
that exactly one proposal carries them (b). **Pins removed (c):** the order of the two proposals ("by attempt ID") and the
order of the offered occurrences ("by due date"): no passage or notes item gives either. **Inputs fixed:** CS2's hold had
its backup (11-10 17:00Z) before its end (11-11 17:00Z); 03 "The reminder-hold rule" ends a hold at the end of a banking day
with the backup at noon the next day (04: "noon the day after holdEndsAt"), so it is now 11-11T05:00Z and 11-11T17:00Z.
`now` added (A6).

### S-63 (pins removed)
Settled (a): CS2 and CS4 are displaced occurrences; the lineage move instead of suspension and pickers (C4a "with
`replaces` lineage it proposes the move instead"; "suspension ends ... by lineage"); no card; O3's rem 2000 and totals 8000
(10000 - 8000 whether or not the expected amount moves, as the blind working notes). Blind NS-17 (what the move writes):
(b) section 7 item 19 ("re-keys its allocations and moves its CycleState fields to the new key"; not a decision, so
`proposals` empty) and section 9 (`displace` returns `moves`). **Pin removed (c):** "`displacedAt` stays unset": neither
the handoff nor the notes say whether either key is marked. Holds stay unasserted (OP-6). **Input fixed:** CS2's hold
instants as S-62.

### S-64 (agrees)
a, b, c, d, h, j (a): C4a "Displacement". f (a): a due date alone is no email state under any reading. **e** (reversed
allocation only): blind NS-18. (b) section 7 item 19's list of email state. **g** (bill absent from the read): blind NS-19.
(b) A6 ("a bill absent from the read is never displaced"), consistent with C4a's protection of deleted and cancelled bills
and principle 7. **i** (repeat read): writer zero proposals, OP-8 open; blind NS-20. (b) A6 ("an occurrence already marked
displaced is not displaced again"); without that clause A6's move-to-itself would apply here. **Input:** `now` added (A6).
Plausibility, no edit: case b allocates a 2026-10-18 payment to a cycle due 2027-01-10, which 03's cycle assignment would
not do; the case needs only "outside the window with email state", which its expected amount alone gives.

### S-65 (pins removed)
O1 rem 3000, counted pay-9 and att-1 at 3000, totals 7000; O2 rem 8000 (a): C4a; 03 "Allocation"; C7; 07 steps 1, 2.
att-4 in `withdrawnPayments` only (a): C2, C7. Row amounts per allocation (blind NS-22), `needsPlacing` on O1 and O2
(NS-15), `scheduled` 3500 dated 10-25 (NS-5), notYet 0 (NS-4): (b) items 12, 13. **Pin removed (c): att-3 as an
`emailPayments` row** (blind NS-23). Item 12 says "scheduled attempts are not rows" without saying lifecycle or source. The
writer read it as lifecycle, which makes att-3 (source `scheduled`, cancelled before acceptance) a `cancelled` row; but
07's `emailPayments[].source` is 'reported' | 'recorded' | 'assumed', C7 adds only 'manual', and C7 says its table lists
every change to 07's types in one place. That reading cannot be represented in the handoff's type, so it is inconsistent
with the passages (see the closing list). att-3 counts nothing either way. **Input fixed:** att-5's `suspendedAt` was
2026-10-20 on a key due 2026-10-08; now 2026-10-06 (as S-55). Test data: att-7 and att-8 are not labelled verified, but an
allocated scheduled attempt exists only from a verified Pending or single-owner Notice (notes section 4 "Allocation"), so
they are verified by construction.

### S-66 (corrected)
1, 2, 5 to 10 agree (a): 03 "Matching rules" (1, 10); 07 steps 2, 4, 5 (2, 5, 6); C7 DD-34 (7); 07 step 1 (8); C7 DD-46 and
C4a "including DD-46's manual payments", table row 3 (9). Case 1's `whole_bill` label: (b) item 12. 3, 4 owed 0 (blind
NS-7): (b) item 14. 10's label (OP-7): (b) A7. **11** (`closedBy skipped` with `closedRedacted`): writer open (OP-7);
blind NS-25 for the reason, with figures. rem 0, settled, no counted payment, totals 0 are (a) under either precedence
(07 steps 3, 8); owed 0 (b) item 14; reason `details_removed` (b) A7, consistent with 04 and 07's data controls, which mark
every closed cycle `details_removed` on Delete email data. Case 11 now asserts them. **Inputs fixed:** cases 5 and 7 added
a partial BillTap payment but kept host `rem` 10000; C5 makes it 5000 and 7000. Test data: case 7's pending payment has
intent `partial` because it counted att-1 (C7); case 9's $10 manual payment equals the combined remaining (C7 DD-46: "at
most the combined remaining").

### S-67 (pins removed)
Every outcome (a): 03 rule 6 (Reopen when no longer covered, Correct when still covered); C4a DD-30 (the coverage test
counts the pair once "whether or not the link is recorded yet (never a pair DD-34 excludes)"; a return resolved to the
email side fails both). Changes to att-1 and effects (a): 03 Reopen and Correct rows; 03 "Monitoring events". A and C-A's
failed overlay on pay-1 (blind NS-26): (b) A4, which writes the failed overlay for a pair found by the same-payment pairing
too; without it the view after A would show the cycle covered, against the Reopen. Rule IDs, `applied`, no card: (b)
section 3, section 6 items 15, 18. **Pin removed (c):** "in B the confirming overlay is replaced": the passages say a failed
overlay is written, not whether `ov-1` is rewritten or another record added; the file now asserts only that pay-1's
overlay reads failed on 2026-10-20. **Input fixed:** the setup's "`al-1` live" does not hold in B and C-B, where it carries
`mergedAt`.

### S-68 (agrees)
A Pending, B one Notice with nothing scheduled, rem 6000 throughout, A's notYet 0 (a): 03 rule 8 and "The reminder-hold
rule" (the user's own payment is an attempt too, 03 "Payments, claims and allocations"); 03 "Several candidates" and the
Notice row; 07 step 7; C4 DD-47; CYC-07, CYC-35. **C** (scheduled 7000 against 6000): blind NS-29 (Pending or Notice). (b)
section 4 "The hold's amount" (above is Notice), consistent with the hold rule's "matches ... under the matching rules",
which for a fixed bill means equal and never above. C's allocation and shown `scheduled`: (b) section 4 "Allocation",
consistent with SEQ-03. A's `set_hold` date only: (b) section 0 item 2. Blind NS-27 (hold end) and NS-28 (B's event) are
unasserted by the writer. **Input fixed:** case B named both bindings as candidates without an interpretation for bnd-B;
under A2 a binding is a candidate only through its own interpretation, so the event now carries one per binding.

## Test-data checks

Every input was checked against the record shape (C2, C5, C7, notes section 1) and the rule it stands for. Inputs edited
(each with a one-line note in the file):

| File | What contradicted what | Edit |
| --- | --- | --- |
| S-45 inputs, D | an email date kept after Delete email data (exercise 34; 04 `openRedacted`) | `failedOn` to the answer's date |
| S-46, S-52 (R2b), S-58 (A), S-67 (B, C-B) inputs | an allocation called live while it carries `mergedAt` (C2) | wording: merged, not live |
| S-51 inputs, E | host `rem` 0 with no payment, not reconciled (C5) | `rem` 10000 |
| S-55 inputs, B; S-65 inputs, att-5 | `suspendedAt` after the displaced key's due date (C4a: displaced only when due on or after the run's date) | `suspendedAt` 2026-10-06 |
| S-60 inputs, 13 | `lastPaid` null beside a previous cycle paid in BillTap (C5), and `autoLevel auto` with no recorded payment | a never-paid bill, `autoLevel ask` |
| S-62, S-63 inputs | backup before the hold's end (03 hold rule; 04 "noon the day after holdEndsAt") | hold ends 11-11T05:00Z, backup 11-11T17:00Z |
| S-62, S-63, S-64 inputs | `displace` called without `now` (A6) | `now` 2026-10-20T16:00:00.000Z |
| S-66 inputs, 5 and 7 | host `rem` not lowered by a partial payment (C5) | `rem` 5000 and 7000 |
| S-68 inputs, B | a twin candidate without its own interpretation (A2) | one interpretation per binding |

No edited input changes an asserted figure. Checked and left as they are: the fixture literals (O1's window opening
2026-09-24 = max(09-11, 10-15 minus 21); the decide clock; ID conventions); every host `rem` not listed above against C5;
S-40 to S-43's dates against the catalog rows; S-44's and S-54's intents (above); S-62's window (today - 35 = 09-15, today +
30 = 11-19); S-62's allocations to CS2 (reachable through a picked cycle once CS2's statement opened its window); S-64 b
(plausibility note above).

## Standing assumptions (FIXTURES-B) checked

| SA | Check | Edit |
| --- | --- | --- |
| SA-1 default intent `settled` | The conclusion fits C5 ("0 after any dated payment not classed partial") and A7 (intent as the host reports it). The stated reason is wrong: the $60/$40/$60 example leaves $60 under `partial` too. | reason corrected in FIXTURES-B |
| SA-2 owed | as notes item 14; 07 step 4 | none |
| SA-3 balance branch | as notes item 13 and 07 step 5; the on-date edge is S-42 B, (b) | none |
| SA-4 no-expected branch | as C4a and notes item 13 | none |
| SA-5 pairing | "inclusive" is unsupported (S-58 E removed); calendar days as notes section 4; order as A7 | note added in FIXTURES-B |
| SA-6 flagged | 07 step 2; notes item 13 | none |
| SA-7 totals | 07 step 8 | none |
| SA-8 notYet | notes items 12, 13 | none |
| SA-9 who returned what | C4a DD-30 for a linked pair; A4 for a paired one | none |

FIXTURES-B's open points: A6 and A7 now state OP-3, OP-5, OP-7 and OP-8; OP-1 is worked on both bases; OP-2 is an input
choice; OP-4 and OP-6 stay open and unasserted. A status line was added to FIXTURES-B.

The blind reviewer's handoff-wording note (C4a's "(unlinked, never excluded by DD-34, ...)" must mean "neither linked nor
paired") is consistent with notes item 13, which states the pairing explicitly; no scenario depends on the literal reading.

## Stated choices relied on

All found consistent with the passages:

- Section 0 item 2 (S3's `set_hold` carries the scheduled date only): S-68.
- Section 3 (rule IDs): S-60, S-61, S-67, S-68.
- Section 4 "Matching" (+-15% bounds inclusive, exact integer comparison; the user's range replaces +-15% when set; `match`
  against the combined remaining): S-60, S-61. "Relations": S-61. "The hold's amount" (above is Notice): S-68. "Allocation"
  (Pending and a verified single-owner Notice allocate the scheduled amount): S-65, S-68.
- Section 5 item 11 (`basis` labels): every scenario. Item 12 (record mapping: row amounts per allocation, `needsPlacing`
  on every other open occurrence, `scheduled` summed and dated at the latest, the settled amount's `user` basis read as
  `whole_bill`, `manualPayments` from recorded pending payments): S-43, S-44, S-48, S-59, S-62, S-65, S-66. Item 13 (the
  balance branch's on-date edge, the floor on not yet scheduled, the pairing, a flagged P not settling): S-42, S-48, S-53,
  S-58, S-65, S-68. Item 14 (owed 0 when closed): S-51, S-66.
- Section 6 item 15 (results) and item 18 (card kinds, actions, priorities, `whole_bill_prefilled`, no card for Correct and
  Reopen): S-60, S-61, S-62, S-67, S-68.
- Section 7 item 19 (what email state is; the picker offers the bill's open occurrences; a lineage move re-keys allocations
  and moves CycleState fields and is not a decision): S-62, S-63, S-64.
- Section 9 (`displace` returns `{ proposals, moves }`): S-62, S-63. A recorded change to C4a's `DecisionProposal[]`
  signature, to be ruled at the slice's close; consistent with C4a's behavior, since a lineage move asks nothing and is none
  of 03's twelve outcomes.
- A2 (candidates come from interpretations only): S-68's input.
- A3 (Auto on a variable bill writes `set_settled_amount`, basis `assumed_from_range`): S-60.
- A4 (a pair found by the same-payment pairing gets the failed overlay too): S-67.
- A6 (`now`; the first picker carries `end_hold` and `set_displaced`; already displaced is not displaced again; a bill
  absent from the read is never displaced): S-62, S-63, S-64.
- A7 (pairing order; `closedRedacted` wins; an `assumed_from_range` settled amount keeps that basis; intents as the host
  reports them): S-44, S-54, S-58, S-66.

## Stated choices found inconsistent with the passages

- **Notes section 5 item 12, as the writer applied it to S-65's att-3.** Item 12's "scheduled attempts are not rows" does not
  say whether it means lifecycle or source. Read by lifecycle, as the writer did, it makes a cancelled attempt whose source
  is `scheduled` an `emailPayments` row with status `cancelled`. 07's `EmailCycleView.emailPayments[].source` allows only
  'reported', 'recorded' and 'assumed', C7 adds only 'manual', and C7 says its table lists every change to 07's types in one
  place, so the row cannot be represented. The pin is removed (c). Read by source, the item excludes att-3 and agrees with
  07. The item should say which, or C7's table should add a source value.

No other stated choice relied on was found inconsistent.
