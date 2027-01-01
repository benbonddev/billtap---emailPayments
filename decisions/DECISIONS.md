# Decisions

Append-only rulings. `IN-FORCE.md` is generated from this file.

## D-001: Split the module work into a foundation stage and a per-slice stage
- Decider: owner
- Authority: the owner's answer in the coordinator session of 2026-12-05 ("yes"), accepting the coordinator's proposal quoted below
- Advice: the coordinator's proposal; `module-coordinator-feature` (one design method per feature item, recorded on the parent and each slice); `agent-os.lock.yaml` (methods change only between items)
- Disposition: adopt
- Reach: module
- Item: FEAT-001, FEAT-002
- Supersedes: none

FEAT-001 becomes the foundation stage, designed once with `design-plan-next` as the lock
already selects. Its design covers the architecture of the whole module and every contract
between its components, reviewed up front, but its slices build only the foundation: the
record model and evidence ledger, the pure decision engine, the email-store commit, and the
fake host, fake mailbox and testbed, proving the module portions of integration exercises 20,
21 and 22 as `context/SCOPE.md` requires. It ends with its own stage terminal review.

FEAT-002 is the rest of the v2.13 module (detection and trust, mail and scheduling, Auto and
the rollout switches, data controls, the executable scenario catalog), cut into slices whose
each design runs `design-module-evolution` against the module FEAT-001 built. FEAT-002 may be
split into further feature items when its slice list is ruled.

The acceptance claim "module accepted for host integration", which `context/SCOPE.md` and the
FEAT-001 item mandate attach to FEAT-001, moves to the last stage of the module work (FEAT-002,
or the last item it is split into). Nothing else changes: the product behavior is still the
v2.13 design, BillTap remains a read-only reference, and BillTap modifications remain the
owner's later Phase 2.

The coordinator's proposal, as the owner answered it:

> FEAT-001: foundation — `design-plan-next` (the locked method). The whole module's
> architecture and every contract between its components, designed and reviewed up front. It
> builds only the first slices: the record model and evidence ledger, the pure decision engine,
> the email-store commit, and the fake host, mailbox and testbed. It proves exercises 20, 21 and
> 22, then gets a terminal review. Between items, you approve one lock change: add
> `design-module-evolution` to the lock's feature methods. I write the module binding it needs.
> FEAT-002 and later — `design-module-evolution`, slice by slice: the remaining work. Each slice
> gets its own blind research against the code that exists by then, a draft, the architect's
> advice and review cycles before it's built. FEAT-001 currently claims "module accepted for
> host integration", meaning the whole module. Under this split it would become the foundation
> stage, and that acceptance claim would move to the final stage.

## D-002: Add design-module-evolution to the lock's feature methods
- Decider: owner
- Authority: the owner's approval of D-001 in the coordinator session of 2026-12-05, which included this lock change
- Advice: the lock's own comment, which names `design-module-evolution` with `plan-review-ultimate` and `project-architect` as the form it takes when a module moves to it
- Disposition: adopt
- Reach: module
- Item: none
- Supersedes: none

`agent-os.lock.yaml` lists `design-module-evolution` as a second feature option, with
`plan-review-ultimate` as its review and `project-architect` as its architect. `design-plan-next`
stays first, so it remains the default; FEAT-001 records `design-plan-next`. The change is made
now, while no item is active, which is the "between items" the lock requires. The agent-os commit
does not change. FEAT-002 also needs a module binding (`MODULE-BINDING.yaml` and a module context
page) before its first slice design runs; that is FEAT-002's own setup work, not part of this
ruling.

## D-003: The module is an independent implementation; the prior BillTap code is neither inspected nor copied
- Decider: owner
- Authority: the owner's instruction in the coordinator session of 2026-12-05, verbatim: "also inspection of  prior implementation  and copying of it is out of scope, you are doing your own implementation , not copying someone else work, which may not be even correct"
- Advice: none
- Disposition: adopt
- Reach: module
- Item: FEAT-001, FEAT-002
- Supersedes: none

BillTap contains earlier, unwired code in the same problem space: `src/services/email-payments/`
with its tests under `__tests__/services/email-payments/`, and orphaned tests under
`__tests__/services/email-payment-detection/`. No agent working on this module reads, inspects,
reuses or copies any of it, in design, research, review or build. The module is designed from the
v2.13 specs and built as this repository's own implementation.

What the module may still rely on is the bare fact that these paths exist and are occupied in
BillTap at the pinned commit, so the design must not assume `src/services/email-payments/` is free
when it chooses the module's handback location. What becomes of that code in BillTap is the
owner's Phase 2.

Applied at once in FEAT-001: the four research missions that inspected it (M-8, M-9, M-10, M-15)
were stopped before writing any report and withdrawn; no finding from them exists. The mission
drafter's notes, which described that code from a light browse, are not used. Any other research
report that happens to mention that code is folded without those parts. BillTap's shared tooling
(compiler, Jest, lint, type-check scripts) remains a permitted toolchain reference, except files
that belong to that code (`tsconfig.email-payments.json`, `scripts/check-email-payments-boundaries.js`
and the npm scripts that run it), which are not used.

## D-004: The owner raises every review-cycle ceiling by eight
- Decider: owner
- Authority: the owner's answer in the coordinator session of 2026-12-05 to the FEAT-001 decision card DC-1 (the design had used all ten review cycles of its lineage with two verified High findings open), verbatim: "I raise all review cycles by 8 more"
- Advice: the coordinator's DC-1 recommended a re-cut on the host-contract premise within the remaining three of fifteen total cycles; the owner chose instead to raise the ceilings
- Disposition: adopt
- Reach: module
- Item: FEAT-001
- Supersedes: none

Every review-cycle ceiling that applies to this module's work is eight cycles higher than the method's
default. For `design-plan-next`: ten cycles per lineage becomes eighteen, and the fifteen-cycle total
across lineages becomes twenty-three. FEAT-001's design continues on lineage L1 (10 of 18 used, 12 of 23
in total), so no re-cut is needed to go on. The ruling raises the brake only: every cycle still runs
as the method requires (blind reviewer, disposition, fold, closing confirmation), the fuel gauge still
freezes a design that stops changing, and exhaustion at the new ceiling still parks for the owner. The
coordinator reads "all review cycles" as also covering any capped review loop in later stages of this
module (for example the build's per-slice review rounds), each raised by eight; an owner ruling can
narrow that.

## D-005: The FEAT-001 design's departures from the v2.13 specs
- Decider: coordinator, under the owner's mandate
- Authority: `AUTHORITY.md` (resolve gaps by design and record justified decisions; deviations allowed for the better, not shortcuts), and the owner's words in the coordinator session of 2026-12-05: "deviations are allowed for the better, not shortcuts"
- Advice: fifteen blind review cycles of the FEAT-001 design (`items/FEAT-001/design/07_CYCLES/`) and the class sweep M-17 of BillTap's code at `e7a512b`
- Disposition: adopt
- Reach: module
- Item: FEAT-001
- Supersedes: none

The frozen FEAT-001 design (`items/FEAT-001/design/DESIGN.md` revision 17) departs from the v2.13 specs
where the specs' assumptions about BillTap, or their own seams, would give wrong answers. Each departure
is a design decision with its rationale in `items/FEAT-001/design/04_DECISIONS.md`; every change to 07's
types is listed in one table in DESIGN.md C7. In short:

- **The host contract is re-derived from BillTap's code** (DD-38): BillTap settles an occurrence on any
  dated payment not classed partial and has no adjustment field, so 07's `remainingCents` formula,
  `adjustmentCents` and `pendingPayment` are replaced; the combined view keeps 07's arithmetic when an
  expected amount exists and otherwise follows BillTap's law under one settle-premise table (DD-45).
- **"Yes, I paid" is recorded through a one-transaction adapter procedure** with BillTap's
  `reconciliation` source (DD-39), within BillTap's ceiling and with an explicit settlement intent
  (DD-35); a refusal becomes a fresh "Couldn't save this payment" card (DD-43); when BillTap already
  shows the cycle settled, the user's payment is kept on the email side as `manual` (DD-46), departing
  from 04's "manual marks stay in synced history".
- **Monitoring reads by store sequence** with a store identity (DD-41, DD-48), not by device time.
- **BillTap's uncertainty is honored** (DD-42): an unreadable bill gets no money decision and a note; an
  occurrence BillTap has a question about follows 03's own degraded-trust rule.

Every new or changed host field remains `proposed — new` and is a Phase 2 host obligation (DESIGN.md
"Required Downstream Updates"); nothing here changes BillTap, which stays a read-only reference.

## D-006: FEAT-001-S1's build choices and its one departure from DD-03's command text
- Decider: coordinator, under the owner's mandate
- Authority: `AUTHORITY.md` (resolve gaps by design and record justified decisions; deviations allowed for the better, not shortcuts)
- Advice: seven blind `review-with-risk` cycles of the slice (`items/FEAT-001-S1/build/S1-REVIEW.md`); the scenario review (`items/FEAT-001-S1/scenarios/REVIEW.md`)
- Disposition: adopt
- Reach: module
- Item: FEAT-001-S1
- Supersedes: none

Slice S1 settled what the frozen design left open, and changed one detail of it; each passes the Upgrade
Test (goals intact, strictly better, fits the code, fully built) and none weakens an acceptance condition.
The full list, with what later slices must honor, is in `items/FEAT-001-S1/build/S1-REPORT.md` and
`context/CONTRACTS.md`. In short:

- **`npm run typecheck` runs two projects** (departure from DD-03's literal `tsc --noEmit -p tsconfig.json`):
  `tsconfig.json` now checks production `src/` with no ambient types, and `tsconfig.test.json` checks the
  test kit and every test with Jest and Node types. The single project could not type-check the Node
  built-ins and `better-sqlite3` the Conventions give `src/testing/` (review cycle 3), and the split also
  stops production code from using a Node API even by type. The command name and its claim are unchanged.
- **Dev dependencies DD-02's toolchain needs to run:** `@babel/core`, `@types/jest`, `@types/node`,
  `@types/better-sqlite3`, all pinned; Babel presets pinned to 7, which babel-jest 29 requires. Still no
  runtime dependency of any kind.
- **Instants are written in one canonical form** (`YYYY-MM-DDTHH:MM:SS.sssZ`), so module-written instants
  compare lexically as the Conventions assume.
- **`addBankingDays(d, n)` equals `endOfNthBankingDayAfter(d, n)`** for whole n ≥ 1 (the scenario reading
  of S-07); the calendar `version` digests the sorted, de-duplicated closure lists; a date both added and
  removed is refused.
- **The Clock implementation** (`src/core/systemClock.ts`) is the module's own and is importable only by the
  public entry point; every component takes time as the injected `Clock`.
- **The guard's scope** (R1 to R7) as `context/CONTRACTS.md` records it, including the type-checker
  resolution of R6 and R7 and the deterministic-only `crypto` allow-list.

## D-007: FEAT-001-S2's store choices and its additions to the C2 record shapes
- Decider: coordinator, under the owner's mandate
- Authority: `AUTHORITY.md` (resolve gaps by design and record justified decisions; deviations allowed for the better, not shortcuts)
- Advice: the scenario review (`items/FEAT-001-S2/scenarios/REVIEW.md`); six blind `review-with-risk` cycles (`items/FEAT-001-S2/build/S2-REVIEW.md`)
- Disposition: adopt
- Reach: module
- Item: FEAT-001-S2
- Supersedes: none

Slice S2 settled what C2, C3 and C3a leave open (`items/FEAT-001-S2/build/S2-DESIGN-NOTES.md`, choices 1 to 16,
two amended after the scenario review) and hardened the store through six review cycles. The rules later
slices build on, and their obligations, are in `context/CONTRACTS.md`. In short:

- **Additions to C2's shapes** (C3 requires every bill-scoped record to name its bill): `Decision.billId` and
  `Decision.occurrence`, both nullable; `offers.usualRange` takes the same three values as
  `offers.assumeAutopay`; `StoreMeta.cycleFloors` keeps a removed cycle's last revisions so a cycle created
  again under its key starts above them; `DecisionInputs` is plain JSON until S3 defines its fields.
- **One store kernel**: the C3 transaction rule is written once (`src/store/kernel.ts`) over a small storage
  backend; S7's SQLite store is a backend of it, not a second implementation.
- **Strictness beyond the handoff's letter, each found necessary in review**: store-managed revisions are never
  lowered; a cycle cannot be removed while records name it; the finalizer may only stamp cards written in the
  commit, mark open cards stale and set plan fields; unawaited writer calls fail the transaction; instants and
  maps have one stored encoding.
- **C3a readings**: a decision changes money, a hold or a closure when its result is `applied`, `held` or
  `resolved_by_user`; any sender field (not only the binding's revision) guards open cycles; only stripping
  evidence is bookkeeping; an `Overlay` raises its bill only until S6 links overlays to occurrences.
- **Process departure, recorded**: the store suite and codec tests were written by a delegated Opus worker from
  the settled scenarios (figures from the scenarios only), not by the build session itself as the implement
  skill prescribes; the implementation and every disposition are the build session's.

## D-008: The owner allows FEAT-001-S3 up to seventeen more code-review cycles
- Decider: owner
- Authority: the owner's answer in the coordinator session of 2026-12-05 to the FEAT-001-S3 decision card DC-2 (the slice's code review had used the ten cycles D-004 allows without a passing cycle), verbatim: "Allowing up to  17 more cycles"
- Advice: the coordinator's DC-2 recommended four more cycles with the gate unchanged (option A), against closing on "no P0 or P1" (B) or landing unreviewed (C)
- Disposition: adopt
- Reach: item
- Item: FEAT-001-S3
- Supersedes: none

FEAT-001-S3's `code-review-S3` loop may run up to seventeen cycles beyond the ten D-004 allowed: twenty-seven in all.
The gate is unchanged: it passes when a cycle finds nothing above P3, and that cycle's P3s are recorded as residuals
with obligations in `context/CONTRACTS.md`. Every cycle still runs as before (a blind reviewer, dispositions, a fold
with regression tests), and a defect class that recurs is re-grounded, not re-patched. Exhaustion at the new ceiling
parks the slice for the owner again. Other slices keep D-004's ceilings. S3's closing ruling, drafted as "D-008" in
`items/FEAT-001-S3/build/S3-CLOSE-DRAFT.md`, takes the next free number when it is written.


## D-010: The coordinator saves deep's worker reports verbatim from their returned text
- Decider: owner
- Authority: the owner's answer in the coordinator session of 2026-12-06 to the FEAT-001-S3 decision card DC-3 (the runtime refuses report files from subagents, so deep's workers could not write their `out/` files), choosing the option "I save them (Recommended)"
- Advice: the coordinator recommended this option, against the owner allowing workers to write their own files, or folding cycle 18 without deep
- Disposition: adopt
- Reach: module
- Item: FEAT-001-S3
- Supersedes: none

When a deep worker cannot write its `out/` files, the coordinator writes each one verbatim from the worker's returned
text, to the place deep's orchestration gives it, and records in the run's `00_ORIENT.md` and `CHANGELOG.md` that the
file was transcribed. Nothing is summarized or edited in transit. Deep's flow, roles and dispatches are otherwise
unchanged; the cost is the coordinator's context, so the run takes planned handoffs as its context requires. D-009
stays reserved for S3's closing ruling, as D-008 recorded.

## D-011: FEAT-001-S3's cycle 18 fix also carries the newer-statement rule (T-X1)
- Decider: coordinator, under the owner's mandate (AUTHORITY.md: process and coordination choices are the coordinator's to decide and record; the coordinator may choose and record justified solutions within the explicit scope)
- Authority: AUTHORITY.md, default mandate and the owner's wording of 2026-12-05; D-008 (S3's gate passes only when a review cycle finds nothing above P3)
- Advice: the architect's scope triage 1 of the cycle 18 fix (`items/FEAT-001-S3/fix-C18/SCOPE.md`) placed X1 as ticket T-X1 outside that repair's required behavior, adding that it is a money-path defect in S3's own code that one `decide` call reaches and that "S3's gate cannot honestly pass with it open. When it is worked is the coordinator's call."
- Disposition: adopt
- Reach: item
- Item: FEAT-001-S3
- Supersedes: none

The cycle 18 fix design (`items/FEAT-001-S3/fix-C18/`) carries T-X1 as part of its required behavior: a newer verified
statement replaces a cycle's balance assertion (spec 03 "Balance as of the statement", last sentence), so what the cycle
owes then follows 07 "The combined view" step 5 without a statement balance. The reason is order and cost: S3 cannot
close with a known false "settled" in its own engine, and the fix's impact round is already running over the same
files, where a separate run later would repeat research, gate and review. The other tickets of that triage (T-X2,
T-X3, T-X4, T-X6, T-X7) stay outside the repair; each is recorded with its owner at S3's close.

## D-012: A newer verified statement's amount stands as the cycle's balance as of its date (amends D-011's clause)
- Decider: coordinator, under the owner's mandate (AUTHORITY.md: deviations for the better are recorded as rulings with their reason; specs govern behavior ahead of a ruling)
- Authority: spec 03 "Balance as of the statement" ("A newer statement replaces the assertion"; earlier payments "are never subtracted again"); spec 05 MN-62 ("A statement's balance is never reduced again by payments it already reflects"); principle 7 (asking beats being wrong); the architect's scope triage 2 of the cycle 18 fix (`items/FEAT-001-S3/fix-C18/SCOPE.md`, Triage 2), which showed that reading D-011's clause literally turns a correct reading into a false "settled" (its case D) and leaves another $100 short (case E)
- Advice: the architect recommended this reading as counsel and said no owner question arises
- Disposition: adopt
- Reach: item
- Item: FEAT-001-S3
- Supersedes: D-011's clause "so what the cycle owes then follows 07 "The combined view" step 5 without a statement balance"; D-011's ordering stands

When a verified statement sets a cycle's expected amount and the cycle's balance already rests on an earlier statement
figure (a balance assertion dated before this statement, or a "nothing due" closure the statement lifts), the newer
statement's amount becomes the cycle's balance as of the newer statement's date, replacing the older figure. The
combined view's balance rule then applies to it unchanged: payments that took effect on or before its date are already
in it and are never subtracted again, a payment that took effect on or before it and failed after it adds back, and
counted payments after it reduce it. A figure of the same date as the stored one leaves the stored one in force (a
proposed tie-break, so processing the same statement again changes nothing). This is a proposed rule, listed for the
owner at S3's close, because specs 03 (glossary), 07:205 and 07:378 describe a statement balance as set by a past-due
statement only. A plain second statement on a cycle with no earlier statement figure is not covered here (chipped in
the fix's `CHIPS.md`): the engine cannot tell a net amount due from a restated one there.

## D-013: A same-date statement leaves the stored figure in force only when it is the same figure (amends D-012's same-date clause)
- Decider: coordinator, under the owner's mandate (AUTHORITY.md: deviations for the better are recorded as rulings with their reason; specs govern behavior ahead of a ruling)
- Authority: principle 7 (asking beats being wrong; a false "paid" can cost a late fee); spec 03 "Balance as of the statement" ("processing the same statement again changes nothing"); the architect's approach triage of the cycle 18 fix (`items/FEAT-001-S3/fix-C18/SCOPE.md`, Triage 3, C9's row and Direction (2)), which showed that D-012's same-date clause, read as written, keeps a $0.00 "nothing due" closure of date D in force against a verified statement of D that states an amount due, so the cycle reads settled where today it reads open
- Advice: the architect recommended this wording as counsel and said no owner question arises
- Disposition: adopt
- Reach: item
- Item: FEAT-001-S3
- Supersedes: D-012's sentence "A figure of the same date as the stored one leaves the stored one in force (a proposed tie-break, so processing the same statement again changes nothing)"; the rest of D-012 stands

The same figure read again (a statement of the stored figure's date and amount) changes nothing. A statement of the
stored figure's date that states an amount due, where the stored figure is a $0.00 "nothing due" closure, is treated as
a statement lifting that closure (D-012): its amount becomes the cycle's balance as of its date. Other conflicts between
two figures of one date stay as the engine decides them today; one tie rule for every place a figure is stored is the
fix's ticket T-X15, which waits on the owner's answer to this rule. This remains a proposed rule, listed for the owner
at S3's close.

## D-014: A dated $0.00 statement closes a cycle only when the cycle owes nothing as of its date (proposed rule)
- Decider: coordinator, under the owner's mandate (AUTHORITY.md: deviations for the better are recorded as rulings with their reason; specs govern behavior ahead of a ruling)
- Authority: spec 03 "Balance as of the statement" (03:161, a payment that took effect on or before the statement and failed after it adds back); 03:21 ("Arrival order never decides what happened to the money"); principle 7; D-012 (a newer statement's figure is the balance as of its date, and a payment that failed after it adds back); NOTES A30 (1); the architect's approach triage of the cycle 18 fix (`items/FEAT-001-S3/fix-C18/SCOPE.md`, Triage 3, C10's row), which observed at f91b06b that a $0.00 statement read after a later-dated return closes the cycle as settled while the other reading order owes the payment, and asked for this ruling
- Advice: the architect recommended recording the entry as a proposed rule against the letter of 03's Statement row
- Disposition: adopt
- Reach: item
- Item: FEAT-001-S3
- Supersedes: none

A verified statement with a statement date and an explicit $0.00 amount closes its cycle as "nothing due" (and the
earlier cycles a $0.00 past due would close, as "settled per statement") only when the cycle owes nothing as of that
date: read as a $0.00 balance of that date would read it, its remaining amount is zero. Otherwise the statement records
$0.00 as the cycle's balance as of its date and closes nothing, so a payment that took effect on or before the date and
failed after it is owed whichever order the statement and the failure are read in. A flagged payment alone does not
stop a closure. 03's Statement row closes on an explicit $0.00 without that condition; in the statement-first order the
cycle already ends owing the payment today, so the rule makes the other order agree with it. This is a proposed rule,
listed for the owner at S3's close.

## D-015: The cycle 18 fix may take up to two more impact rounds
- Decider: coordinator, under the owner's mandate (AUTHORITY.md: process and coordination choices are the coordinator's to decide and record; the owner's standing instruction that the coordinator makes and records budget and process choices itself, without asking)
- Authority: the deep flow's resource policy (`_shared/fix-deep-orchestration.md`, *Resource policy and stops*: a count only stops work and never chooses a route; a ceiling is raised only after the open work is triaged); the approach triage of the cycle 18 fix (`items/FEAT-001-S3/fix-C18/SCOPE.md`, Triage 3), run after the impact-round counter reached 4 of 4, which triaged every change entry and chip and returned six entries to revise before the gate, one of them (C1) explicitly to take impact research
- Advice: none beyond the triage
- Disposition: adopt
- Reach: item
- Item: FEAT-001-S3
- Supersedes: none

The cycle 18 fix (`items/FEAT-001-S3/fix-C18/`) raises its impact rounds per candidate from 4 to 6. Triage 3 stands
as the triage of the open work the policy requires before a ceiling is raised. The other counters are unchanged
(re-gates 2; dispatches 150, 51 used). The two rounds are a ceiling, not a plan: the revised entries take one round, and
the second is held for what that round's settle finds. If both are spent with a mechanism still changing, the run
stops as the policy says and the stop goes to the owner.

## D-016: What a cycle owes is worked under every reading its own statements allow (completes D-014; proposed rule)
- Decider: coordinator, under the owner's mandate (AUTHORITY.md: deviations for the better are recorded as rulings with their reason; specs govern behavior ahead of a ruling)
- Authority: spec 05 MN-04 ("A late failure notice for one payment never reopens a bill that another payment covers") and MN-62; 03's Correct row and outcome rule 6 (03:48, 03:68); 07 "The combined view", steps 4 and 5; 03:21; 03:161; 00 principles 5 and 7; adjudication 5 of the cycle 18 fix's integrated review (`items/FEAT-001-S3/build/C18-ADJ-5.md`, F1), which ruled the fix's design wrong without it
- Advice: the adjudicator ruled that MN-04 governs over 03:161 read literally; Triage 23 of the fix asked for a smaller rule that keeps to what the records show; an outside review the owner supplied asked for the same and for a question (D-017)
- Disposition: adopt
- Reach: item
- Item: FEAT-001-S3
- Supersedes: D-014's phrase "is owed whichever order", to this extent: such a payment is owed only as far as the payments that stand leave the bill uncovered. The rest of D-014 stands

A biller prints $0.00 when nothing is due, and prints the same $0.00 when the cycle was overpaid. And a statement does not say which payments it
already counts. So a cycle's own statements are read in date order, each against what was owed before it. The first says what the bill is; a payment
made before it may be in it or not. A later
one that payments account for to the cent tells nothing new: what is owed is the bill less the payments that stand. But a payment made before it that this leaves out may be in it or not: the biller's
word of that day speaks against it, and that it was made only a day or two before is no ground for "paid" (DC-15; DC-16; closing review C32). The
same amount once more, in an email with no statement date, is a reminder; another amount shown before, in such an email, may be one. A reminder
settles nothing: every reading stays as it was (closing review C33); a refund BillTap was told of, or money another month may have taken, that accounts for its amount stands beside them (closing review C34). One that nothing else accounts for
shows a charge or credit no email named; it is read by itself, and a payment dated within five days of it, either way, may or may not be in it, since a biller posts
late and a user records late (03:33). For the same reason a payment dated up to five days after a $0.00 is in it where that $0.00 needs it. What was paid
beyond the bill stays a credit under a $0.00, so a payment that comes back is owed only as far as the others leave the bill uncovered (MN-04).
Once there is a later word on another month of the bill, BillTap can't show that credit is still there, and asks (D-018). Money
recorded on one month may have paid an older one, which the biller takes first: this month's own statement or the older month's own figures may show it, and
then BillTap asks. A month's own payments explain its clearing first, and one payment clears one month. And money may have been refunded. A refund an email told of moves nothing by itself (MN-13). A
later statement may hold it, and where a payment comes back and is not made good it counts, so BillTap asks (D-017; DC-15).
A statement that prints only a due date gives its figures as of the day its email was sent (03:21). Where every reading gives one figure, that is what the cycle owes. Where they give two, D-017 applies.
BillTap's amount stands for the bill where the bill is not marked as varying and no statement shows another amount. Where that amount is below the
real bill and no email shows it, a bill can read paid with part still owed. The owner accepted that limit (DC-14).
A cycle never owes less than a figure the biller showed still leaves, worked forward from its date (03:161), where that figure is not older than
the balance the cycle keeps. This only raises: 05 MN-01 governs over 03:21 where a notice that later payments had answered is read last.
A $0.00 closes a cycle only while no payment it reflected has ended since, and nothing read since leaves it owing; then the cycle keeps the $0.00 as its balance, settled or not (a step
past 03's Statement row and D-014). A claim that takes a cycle from paid to owing is never silent: a past-due notice reopens it, and a statement
that does so raises `payment_reopened`, which 03 lists for the Reopen outcome only. This is a proposed rule, listed for the owner at S3's close.

## D-017: Where the emails fit two balances, BillTap asks what the biller shows
- Decider: owner
- Authority: DC-14 (`items/FEAT-001-S3/OWNER-2026-12-25.md`); spec 00 principles 5 and 7
- Advice: an outside review the owner supplied proposed a third outcome beside paid and owing; the coordinator recommended it as a small addition to the existing amount
- Disposition: adopt
- Reach: item
- Item: FEAT-001-S3

When a cycle's emails fit two balances (D-016), BillTap states neither as fact. It keeps the bill open at the higher figure with its reminder on,
marks that figure as not confirmed, and asks what the biller shows: nothing due, enter the balance, or check later. The answer is the cycle's
balance as of that day: it answers what the biller showed up to then, and what comes after is read against it. What BillTap learns later of that same day is read both ways. It is not a payment, not a whole-bill amount, and does not undo a payment's return, which is recorded whatever the balance.
Two bills whose emails are the same get the same question. The owner decided the same where a known refund
makes it uncertain that a bill is still covered after a payment comes back (DC-15, `items/FEAT-001-S3/OWNER-2026-12-25b.md`): BillTap asks and
keeps the reminder on. A refund alone changes no balance (MN-13). The coordinator applies the standard the owner set with it to an overpayment the
next bill used: what may stay a limit is what BillTap cannot know, or follows from an amount the user set wrong. The specs have no such card: 03's outcome table, 07's card table and `CombinedCycle`'s
readers gain it. How the coordinator applies it (its card and action names, its events, `atLeastCents`) is in the item's design, C12.

## D-018: Payment coverage needs evidence, never only the absence of contrary evidence
- Decider: owner
- Authority: DC-16 (`items/FEAT-001-S3/OWNER-2026-12-26.md`); spec 00 principles 4, 5 and 7
- Advice: stop triage 24 (`items/FEAT-001-S3/fix-C18/SCOPE.md`) advised one smaller rule in place of tracing where a biller put an overpayment; the owner took it without its five-day exception
- Disposition: adopt
- Reach: module
- Item: FEAT-001-S3

BillTap may automatically establish payment coverage from sufficient evidence. It must never infer payment coverage solely from the absence
of contradictory evidence. Payment timing and a next bill of the usual amount say what may have happened, not where the biller put the money.

Applied to a bill paid beyond its amount: once there is a later word on another month of the bill, BillTap can't show that the extra is still
this month's. A payment that then comes back asks (D-017), with the reminder on until it is settled. A payment made after the return settles it
by itself only where it demonstrably covers what is owed: one recorded late may have been made before the return. The question tells the
earlier month's balance apart from the later month's bill. This goes past what 05 MN-04 was read to promise where an overpaid bill has a normal
next bill; MN-04 still holds where another payment shows the bill covered. How the coordinator applies it is in the item's design, C12.

## D-019: No acceptance for host integration while a release-blocking defect is open
- Decider: owner
- Authority: DC-18 (`items/FEAT-001-S3/OWNER-2026-12-28.md`); D-001 (final acceptance); D-018
- Advice: the coordinator proposed to separate closing review C36's three findings from C12; the owner agreed on five conditions
- Disposition: adopt
- Reach: module
- Item: FEAT-001-S3

"Module accepted for host integration" (`context/SCOPE.md`) may not be claimed while a defect on `context/release-blockers.json` is unresolved.
X66 and X67 are on it as mandatory release-blocking defects. The owner approved the order of these repairs and did not accept them as permanent limitations.
`npm run release-gate` answers for the acceptance, and `npm run release-gate -- <ITEM-ID>` for an item's close. It fails while a blocker's item is not complete.
A defect leaves the list only by the owner's word. If either deferred defect turns out to undermine C12's design, or would mean significant rework later, it is brought forward at once.
C36's third finding (X68) belongs to X55 and is resolved before FEAT-001-S3 closes.

## D-020: The same amount again does not make an email a duplicate
- Decider: owner
- Authority: DC-20 (`items/FEAT-001-S3/OWNER-2026-12-29.md`); D-018
- Advice: closing review C40 and the coordinator's search found that a reminder with no printed date can undo a bounce; the coordinator proposed to read every such repeat as the old bill sent again; the owner corrected that
- Disposition: adopt
- Reach: module
- Item: FEAT-001-S3

Only evidence of the very same email or statement makes a duplicate: the same message, or a mark of the statement itself such as its printed date.
An email that merely repeats an amount shows neither that nothing has changed nor that something has.
Where the difference decides whether money is owed, BillTap keeps what was owed, or asks.
The release gate (D-019) is relied on for no acceptance until X73 and X74 are closed. A deferred defect is never taken for resolved.

## D-021: C42's four corrections, one targeted verification, then the owner's final approval
- Decider: owner
- Authority: DC-21 (`items/FEAT-001-S3/OWNER-2026-12-30.md`); D-018; D-019; D-020
- Advice: the coordinator proposed to fold the four corrections of STOP-26 and nothing else, with one narrow independent check in place of another review of the whole design
- Disposition: adopt
- Reach: module
- Item: FEAT-001-S3

No further review of the whole design. One independent verification of the four corrections, their interactions and scenarios, the app layer against the engine, and the permanent tests' exclusions.
What it meets elsewhere is recorded as a release-blocking defect of its own. A finding that invalidates a correction or the design goes to the owner first.
How often BillTap asks about reminders that print no date is a product usability concern (`items/FEAT-003-undated-reminder-questions.md`), to be evaluated before the release. Financial correctness is kept.
The final design approval is the owner's. Implementation, executable regression tests and independent code review follow it.

## D-022: Correctness within what is supported, features step by step; the repair's design is approved
- Decider: owner
- Authority: DC-22 (`items/FEAT-001-S3/OWNER-2026-12-30b.md`); D-018; D-019; D-020
- Advice: the coordinator proposed the design at digest `sha256:56d6d66c…` with limits 8, 9 and 10 and nine defects postponed
- Disposition: adopt
- Reach: module
- Item: FEAT-001-S3

The design phase of this repair is over. Common scenarios come first; a scenario that is not supported gets a safe fallback, a question and the reminder, not another exception.
This orders capabilities. It allows no knowingly wrong figure, no silent failure and no regression within what is supported, and D-018 stays in force but for limits 8, 9 and 10 as he worded them.
A discovery is classified by its impact: a correctness defect within supported functionality is fixed before the release; a regression of the current work, within it; an unsupported scenario
with a safe fallback, more automation or a usability gain becomes a ticket; what no information shows is a documented limit; an architectural defect that compromises the design goes to the owner.
A scenario that silently gives a wrong amount although the evidence is there is a correctness defect. This replaces D-021's rule that every unrelated discovery blocks the release.
No existing release blocker leaves the list, or changes its closure, before the owner approves the reclassification. No further full design review, unless the build finds a fundamental problem.

## D-023: X55 and X68 are repaired now, by two plain rules
- Decider: owner
- Authority: DC-23 (`items/FEAT-001-S3/OWNER-2026-12-31.md`); D-018; D-022
- Advice: the coordinator's plan, `items/FEAT-001-S3/X55-X68-PLAN.md`
- Disposition: adopt
- Reach: FEAT-001-S3
- Item: FEAT-001-S3

Every $0.00 is kept with its date. Where a payment recorded on one month had paid an older month and comes back, BillTap asks about the older month.
Design assignments go to 290, design review cycles and returns to 44; the second of each only where the first check finds something serious.
