# Research report: v12 group 1, date bounds and their inputs

## Revision, method, reach words

- Application root `/home/claude/ep-src`, revision `baa5d7c9a2d40520cb320217923307745d285579`. Read-only; `git status` was clean after the work.
- Disposable copy `/tmp/g1probe` (from `git archive`): `npm ci --ignore-scripts`; `npx jest src/engine` gave 27 suites, 801 tests passed; `npm run typecheck` exited without errors. Three throwaway probe tests (`zz_probe*.test.ts`, in the copy only) call the engine. Results marked **observed (run)** come from them.
- Paths are under `src/`. `engine/x.ts:n` is a line at this revision.
- Reach words: *observed*, *enumerated*, *derived*, *excluded*, *unresolved*.
- No production code outside `src/engine/` imports the engine, and there is no `src/index.ts`. Every "caller" or "reader" below is therefore inside the engine or a test. The app layer, parser, store mapping of `Change`s and card answering are not in this repository (*enumerated*: grep of `src/` and `scripts/` for engine imports).

## Facts that change how the missions read

1. **A claim has one date, not two.** `ClaimView` carries a single `effectiveDate` and a `dateMeaning` in `payment | scheduled | statement | due | sent` (`engine/types.ts:39-42`; `records/records.ts:108`). There is no separate payment date. Neither field is optional in the schema. "A date is absent" can only mean "`dateMeaning` is not the meaning in question".
2. **"Host payment" and "user entry" are one thing here.** `HostOccurrence.payments` (`ports/host.ts:22-27`) are what the engine calls the user's entries (`engine/relate.ts:54-61`). Email payments are `PaymentAttempt` records with `source` `scheduled | reported | recorded | assumed | manual` (`records/records.ts:112-118`). `PendingManualPayment` is never a correction target; it only excludes pairs (`engine/combine.ts:207-208, 381-384`).
3. The engine's only `create_attempt` sites write `source` `reported` or `scheduled` (`engine/decide.ts:874, 980`). `recorded`, `assumed` and `manual` attempts have no producer in this repository.

---

## M01: failed or returned claim, from `decide` to remaining and settled

### Ordered path

| # | Step | Where |
|---|---|---|
| 1 | Refuse malformed events; canonicalize input | `engine/decide.ts:168-171`; `engine/canonical.ts:124-131` |
| 2 | Provisional owner per event, on the starting state; sort units | `decide.ts:175-178` |
| 3 | Unit order: kind rank (statement 0, past_due 1, **failed = returned 2**, cancelled 3, received 4, scheduled 5, credit 6), then **event index**, then date, kind, JSON | `decide.ts:101-111`; `engine/claimOrder.ts` |
| 4 | Re-resolve each event on the state left by earlier units; apply each proposal's changes before the next | `decide.ts:182-205` |
| 5 | Candidates: the binding revision (else the current one), status `active` or `broken`, biller-account suffix not conflicting, bill in the host read; `earlier` if the revision is old | `engine/owner.ts:77-102` |
| 6 | Candidate resolution by its primary claim; 0 resolutions gives owner `none`, 2 or more `several` | `owner.ts:132-176` |
| 7 | If a statement or past due is primary, the correction is resolved on its own | `decide.ts:563-576` |
| 8 | `resolveCorrection` (matching) | `owner.ts:624-709` |
| 9 | Facts, then first matching rule | `decide.ts:249-290, 492-515`; `engine/rules.ts:216-219` |
| 10 | Proposal: changes, effects, cards | `decide.ts:684-737, 1116-1124` |
| 11 | `applyChanges` | `engine/state.ts:50-228` |
| 12 | `cycleFacts`, then `combineFacts` | `engine/combine.ts:282-393, 97-182` |

With several candidates (step 6) no payment is matched at all: facts are neutral (`decide.ts:263-270, 315-316`), and a verified claim gets `R6.several` with a picker and no changes (`decide.ts:782-818`). With no candidate: `R4.unbound` or `R6.no_owner`.

### (a) Matching, step 8

Pool: the bill's attempts except `withdrawn` (`owner.ts:625`). `D` = `claim.effectiveDate`.

| Test | Claim date vs bound | Inclusive | Where |
|---|---|---|---|
| Earlier-revision sender: pool limited to that revision and `D <= watchEnds(a)` | upper only; **no lower bound** | yes | `owner.ts:626-628` |
| Confirmation number or schedule ID equal | **no date test** (except through the earlier-sender pool). A live one beats an ended one | - | `owner.ts:629-634` |
| Else amount route. Amount = `paid`/`scheduled` amount, else the only usable amount | - | - | `owner.ts:636-637`; `relate.ts:217-222` |
| Attempt that went out (accepted, or failed/cancelled with source not `scheduled`): `a.effectiveDate <= D <= end` | both | yes, yes | `owner.ts:644-653` |
| `end` = `correctionWatchEnd` if current sender, kind failed or returned, `dateMeaning === 'payment'`; else `watchEndsFor` | - | - | `owner.ts:642-643` |
| Attempt never out (scheduled, or ended with source `scheduled`): `a.effectiveDate >= D-35` and `<= D` (returned) or `<= D+35` (failed, cancelled) | both | yes | `owner.ts:638, 650, 655-656` |
| A cancellation prefers live scheduled attempts | - | - | `owner.ts:660-661` |
| Attempts need equal amount and no conflicting number | - | - | `owner.ts:652` |
| Host entry: current sender, an amount, no scheduled fit: amount as corrected equals, `paidOn <= D <= end`, not paired or linked to any attempt | both | yes | `owner.ts:664-674` |

Outcome of the cardinality (`owner.ts:676-708`):

- **Exactly one** attempt or entry: `link: one`. An attempt with no allocation at all gives no resolution (`owner.ts:680`), so the outcome is `R6.no_owner` (observed, run).
- **Several** (attempts plus entries): `link: several`, owner `candidates`; nothing is chosen.
- **None**, earlier sender: no resolution (`owner.ts:697`).
- **None**, but this email also reports the payment (scheduled per `namesScheduled`, or received per `namesReceived`): `link: same_email` (`owner.ts:699-705`, 278-301).
  - `namesScheduled`: schedule ID, else confirmation number, else equal amount **and identical date**.
  - `namesReceived`: confirmation number, else equal amount and `receipt date <= D <= watchEndsFor(receipt date)` (`owner.ts:329-332`).
- **None** otherwise: `link: none` on `homeCycle(D)` = latest occurrence with `windowOpens <= D` (inclusive), else the earliest (`owner.ts:254-259, 706-708`). No occurrences gives no owner.

`state.reportedFailures` is not read here.

Without a confirmation number, a schedule ID still links; otherwise the amount route runs. With a number that names nothing, attempts holding a different number are excluded and entries (which have no number) are not (observed, run: number conflict gave `link: none`).

Without a usable single amount and without an identifier: `link: none` (observed, run).

### (b) Rule and proposal

Facts (`decide.ts:492-515`):

- `cycle`: `closed` if `closedBy` is set or the combined view is settled (`decide.ts:486-490`).
- `coverage`: apply the would-be changes, then ask whether it is still settled (`decide.ts:499-503`).
- `target`: `scheduled_or_assumed` or `accepted`.
- `dateKnown` is false if (`dateMeaning === 'sent'` and `asOf` exists and `D > asOf`, **strict**), or (`link: one` and a statement closure has no `closedAsOf`). `asOf` = later of the balance assertion date and a statement closure's `closedAsOf` (`decide.ts:438-445, 481-484, 506-508`).
- `ended`: the linked payment is already failed or cancelled.

Rules in order (`rules.ts:53-146`), after trash, copy, set-aside, unverified spam, duplicated header and unbound:

| Condition | Rule, outcome | Stored changes |
|---|---|---|
| unverified signer or probation, with an owner | `R5.review` | none; card `failure_unverified` |
| no owner | `R6.no_owner` ignore | none |
| several | `R6.several` reconcile | none; card `which_payment_failed` |
| `same_email` | `R6.same_email` ignore | none |
| one, ended | `R6.already_ended` ignore | `attach_evidence` for an attempt only (`decide.ts:697-700`) |
| one, date unknown (failed, returned, or cancelled accepted) | `R6.date_unknown` reconcile | none; card |
| one, closed, uncovered | `R6.failed.reopen` / `R6.cancelled.*` reopen | below |
| one, closed, covered | `*.correct` | below |
| failed/returned, **none**, closed | `R6.failed.reconcile` | none; card |
| any other open cycle (**including `link: none`**) | `R6.open.alert` | below (with `link: none`: at most `end_hold`) |
| otherwise (e.g. cancelled, none, closed) | `R6.not_contradicted` | none |

### (c) Changes (`decide.ts:387-423, 1116-1124`)

- Attempt: `set_attempt_status` (`lifecycle` failed, or cancelled; `endedOn = D` whatever `dateMeaning` is; `linkedPaymentId` if linked or paired); `reverse_allocation` for every unreversed allocation; if paired, `put_overlay` failed on the entry with `failedOn = D`.
- Entry: `put_overlay` failed, `failedOn = D`.
- Reopen only: `clear_closure`, plus a $0.00 balance assertion dated `closedAsOf` for a statement closure not older than the assertion (`decide.ts:744-754`).
- `end_hold` if the cycle holds a hold; a monitoring effect (`payment_failed`, `payment_reopened` or `payment_corrected`). No card for alert, reopen or correct.

State before to after (`state.ts`): attempt accepted/scheduled to failed/cancelled plus `endedOn` and evidence ID (116-123); allocation gains `reversedAt` (130-132); overlay replaced, keeping corrected amount and date (202-220); cycle closure removed (166-171). `set_hold` is a no-op in memory (172-174).

### (d) Remaining and settled (`combine.ts:97-182`)

| Basis, in precedence | Remaining | Date tests |
|---|---|---|
| closed (`closedBy` or redacted) | 0, settled | none (`combine.ts:141-146`) |
| balance assertion, `S` = its date | assertion + add-back - counted after `S`, floored at 0 | add-back: `paidOn <= S` (incl.) and `failedOn/endedOn > S` (strict); counted after: `paidOn > S` (strict) (`150-161`) |
| expected or settled amount | expected - counted | none (`162-165`) |
| BillTap side | `billtapSide - counted email` | reconciled host: none; else `stillSettles` uses `<= P.originalOn` for other entries, failed rows, withdrawn, unplaced (`237-266`) |

`settled` = remaining is 0 and no flagged payment (`combine.ts:175`).

Observed (run): with a $0.00 assertion dated 10-20, a failure dated 10-19 or 10-20 gives `correct`; dated 10-21 with meaning `payment` gives `reopen`; dated 10-21 with meaning `sent` gives `R6.date_unknown`.

### Readers of the combined view

| Reader | Uses | Where |
|---|---|---|
| `isOpen` (receipt and schedule placement, `notOpen` asks) | `settled` | `relate.ts:73-77` |
| `windowOpens` for the next cycle | `settled`, counted `paidOn` | `relate.ts:88-93` |
| `correctionWatchEnd` | counted `paidOn` | `relate.ts:140` |
| `matchAmount` / `holdMoney` | `remainingCents` | `relate.ts:240-247` |
| `isClosed`, coverage | `settled` | `decide.ts:489, 503` |
| `pastDueFacts` | counted | `decide.ts:525-540` |
| `zeroStatementChanges`, `statementChanges` | `remainingCents`, `settled`, counted | `decide.ts:1003, 1069-1076` |
| `combineCycle` export (boxed) | all | `combine.ts:269-271`; only tests call it |

### Tests that pin the steps (names found by search; not every body read)

- Identifier link: `decideCorrections.test.ts:34` (S-07), `:251` (S-21); no-link on a closed cycle `:223` (S-17); reopen `:136` (S-10).
- Watch endpoints, inclusivity, entries, rivals, earlier sender, kind and date-meaning boundaries: `reviewCycle18.test.ts:2376-2535` (S-77).
- Never-out payments: `reviewCycle5.test.ts:23`, `reviewCycle9.test.ts:68`.
- Entries: `reviewCycle7.test.ts:58`, `reviewCycle9.test.ts:118`, `reviewCycle10.test.ts:26`.
- Cardinality and identifier precedence: `reviewCycle18.test.ts:952`. Order of two same-payment claims: `:1012`. Pinned statement/return order dependence: `:2289`.
- Same email: `reviewCycle3.test.ts:26`, `reviewCycle4.test.ts:56-81`. Already ended: `reviewCycle8.test.ts:31, 42`.
- Earlier sender: `reviewCycle2.test.ts:96-115`. Date unknown: `reviewCycle16.test.ts:69, 81`, `reviewCycle17.test.ts:32-70`.
- Add-back and coverage: `reviewCycle16.test.ts:54, 62`; `combined.test.ts:388, 485`; `decideCombined.test.ts:77`.

I found no test by name for M01-S1 or M01-S2 below.

### Disconfirming cases and surprises (observed, run)

Fixture unless said otherwise: monthly fixed $100.00 bill, cycles due 10-15 and 11-15, current verified binding.

- **M01-S1: a pairing removes both candidates.** Entry `pay-1` $100 paid 10-01; attempt `att-1` $100 dated 10-04, accepted, allocated 10-15 (paired with `pay-1` by the 5-day test). Failure $100 dated 10-02, no number: `att-1` fails `10-04 <= 10-02`, and `pay-1` is excluded as paired. Result `link: none`, `R6.failed.reconcile`. Without `att-1` the same claim reopens through `pay-1`.
- **M01-S2: order of two failures changes the result.** Attempts P1 $40 (10-01) and P2 $60 (11-05) on the 10-15 cycle. Before any failure the 11-15 cycle opens 11-06 and P1 is watched through 11-05. Claims: P1 failed 11-01, P2 failed 11-06, as events 0 and 1. P1 first: both tie. P2 first (swap the event indexes): P2 ties, the cycle becomes unsettled, the 11-15 cycle's opening falls back to 10-25, and the P1 claim gets `link: none`, `R6.open.alert` on 11-15, no changes. Order is event index before date (`decide.ts:102`).
- A numbered failure dated 2026-01-01 or 2027-05-01 against a payment of 10-10 both tie and reopen.
- Two attempts fitting: `R6.several`, no change.

**Reach:** branches *enumerated* from source for correction claims; comparisons *enumerated*; behaviors above *observed*. What produces `effectiveDate` and `dateMeaning` is *unresolved* (no parser here).

**Coverage:** all of `engine/*.ts` except `replay.ts` beyond its entry; `records/records.ts`, `ports/host.ts`, `app/types.ts`, `core/{civilDate,bankingCalendar,types,emailDerived}.ts`; grep of `src`, `scripts` for readers; test names in `engine/__tests__`.

---

## M02: every producer of a date bound

`due` = `HostOccurrence.dueDate`; all offsets are calendar days unless stated.

### Named bounds

| Symbol, definition | Formula; when selected | Missing input | Callers |
|---|---|---|---|
| `provisionalOpening` `relate.ts:67-70` | `due - L`; `L` = 21 if `monthly`, else `round(0.7*cycleDays)` (weekly 5, biweekly 10, quarterly 64, semiannual 127, annual 256) | - | `relate.ts:83, 139` |
| `windowOpens` `relate.ts:80-96` | stored `statementDate` if set; else provisional, raised to (latest counted `paidOn` of the previous occurrence)+1 if that one is settled, has counted payments, and the value is later | no previous: provisional | `relate.ts:117, 138`; `owner.ts:219, 257, 266, 412, 549, 555` |
| `boundedWatchEnd` `relate.ts:127-131` | `min(max(opens, mark+14), mark+35)` | - | `relate.ts:117, 138, 144` |
| `watchEndsFor` `relate.ts:114-118` | bounded on the **next** occurrence's `windowOpens` | no next, bill or key: `mark+35` | `relate.ts:110`; `owner.ts:331, 643, 733` |
| `watchEnds` `relate.ts:109-111` | `watchEndsFor` with attempt date and `lastHeldAllocation`'s cycle | no allocation: `mark+35` | `owner.ts:627, 717` |
| `correctionWatchEnd` `relate.ts:135-146` | later of ordinary and bounded(`max(provisional(next), counted paidOn of this cycle + 1)`). This raise does **not** require this cycle to be settled and ignores the next cycle's statement date | no next: `mark+35` | `owner.ts:643` only |
| `samePaymentAsAttempt` `relate.ts:155-168` | scheduled or `assumed`: `[eff-2, addBankingDays(eff,5)]`; accepted: `abs <= 5`; else false; amount equal, no number conflict | - | `owner.ts:458` |
| `addBankingDays` `core/bankingCalendar.ts:136-146` | 5th banking day after; weekends, Fed holidays, `closuresAdded/Removed` | empty lists: Fed rules | via above only (engine) |
| `withinDays` `combine.ts:75-77` | `abs(a-b) <= n` | - | `combine.ts:226`; `relate.ts:167` |
| `statementDateOf` `relate.ts:191-193` | `effectiveDate` only if meaning `statement` or `sent` | otherwise none | `decide.ts:520, 1022, 1101` |
| `watchedAt` `owner.ts:329-332` | `paid <= at <= watchEndsFor(assignReceipt(paid) ?? homeCycle(paid), paid)` | no key: `paid+35` | `owner.ts:300, 478` |
| `receiptCycle` `owner.ts:216-222` | latest non-canceled occurrence holding a payment with `windowOpens <= D <= due+5` | none: null | `owner.ts:552` |
| `homeCycle` `owner.ts:254-259` | latest with `windowOpens <= D` | else first | `owner.ts:330, 407, 428, 483, 702, 706, 746` |
| `newPaymentCycle` `owner.ts:262-271` | open cycles with `windowOpens <= D`; several give `cycles`; none gives oldest open, `early` | no open: null | `owner.ts:608, 702` |
| `assignReceipt` `owner.ts:544-557` | opened open cycles; else `receiptCycle`; else oldest open (early); else latest non-canceled opened | null | `owner.ts:246, 330, 397, 483, 525`; exported |
| `resolveStatement` `owner.ts:183-190` | first `due >= D`; past_due falls back to latest `due < D` | null | `owner.ts:170` |
| `pastDueCycle` `owner.ts:204-208` | own if `due < D`, else previous | null | `decide.ts:294, 670` |
| `balanceAsOf`, `balanceRestsOn`, `olderThanBalance` `decide.ts:438-468` | maxima of assertion date, `closedAsOf`, `statementDate`; older means `date < restsOn` or date unknown | nothing stored: not older | `decide.ts:455, 506; 466, 1073; 529, 1031, 1082` |
| `namesScheduled` `owner.ts:278-286` | date **equality** (only without IDs) | - | `decide.ts:350`; `owner.ts:700` |
| `namesReceived` `owner.ts:293-301` | numbers, else `watchedAt` | - | `owner.ts:700` |

`daysBetween` (`relate.ts:286-288`) has no caller.

### Inline bounds

| Expression | Where | Selected when |
|---|---|---|
| corrections: `D-35`, `D+35`, `D`; `mark <= D <= end`; `D <= watchEnds` | `owner.ts:627, 638, 645, 655-656` | M01 |
| `failedRelation`: `D <= endedOn` for all gives `failed_on_or_before` | `owner.ts:419-420` | ended or reported failure |
| receipt vs ended or withdrawn: `abs <= 5` | `owner.ts:454-455` | amount route |
| receipt vs reported failure: `watchedAt(...)` or `f < D <= f+5` | `owner.ts:474-479` | no live tie |
| receipt vs entry: `abs <= 5` | `owner.ts:354-357, 499` | entries |
| confirming receipt is early: `windowOpens > D` | `owner.ts:412` | allocated scheduled |
| notice: `abs <= 5` (entries, accepted); identical date (scheduled attempt); `sentAt < noticeSentAt` | `owner.ts:564, 585-590, 599` | scheduled claims |
| credit: `eff <= D <= watchEnds`; entries `paidOn <= D <= watchEndsFor` | `owner.ts:717, 733` | no number match |
| later cycle: `later.due > paid.due` | `owner.ts:250` | laterCycle |
| statement ignored for its event: `due < D` | `decide.ts:568-569` | refine |
| `dateKnown`: `D > asOf` | `decide.ts:507` | sent |
| past due: counted `paidOn > statementDate` | `decide.ts:537` | contradiction |
| statements: `< stored`, `< date`, equality; earlier cycles `due >= (statementDate ?? ownDue)` skipped | `decide.ts:749, 1007, 1027, 1043-1045, 1067, 1076` | statement changes |
| combine: add-back, after, `stillSettles` | `combine.ts:155-159, 255-260` | M01(d) |
| pairing `abs <= 5` | `combine.ts:226` | unlinked, accepted, not manual; entry has no overlay and counts |
| displacement: `due < today`, outside watch window | `engine/displace.ts:60` | pickers, not claim matching |

### Inputs: origin and mutability

| Input | Origin | Changes after recording? |
|---|---|---|
| claim `effectiveDate`, `dateMeaning` | `Claim` (`records.ts:100-111`) | no engine change writes claims |
| `dueDate`, `recurrence`, the occurrence list, entry `paidOn`/amount | host read | yes, host-owned; `dueDate` is "deferral applied" (`ports/host.ts:11`). `CycleState.dueDate` is a copy taken at creation (`state.ts:40-42`), read by `displace` only |
| `CycleState.statementDate` | `apply_statement` (`state.ts:146`) | replaced by equal or newer (`decide.ts:1027, 1037`); moved by DD-09 (`state.ts:186-200`) |
| balance assertion date; `closedAsOf` | `set_balance_assertion`, `set_closure`/`clear_closure` (`state.ts:154-171`) | yes |
| attempt `effectiveDate`, `noticeSentAt` | `create_attempt` | only `reschedule_attempt` (`state.ts:98-105`). A confirming receipt changes source and lifecycle but **keeps the scheduled date** (`state.ts:106-114`) |
| attempt `endedOn` | `set_attempt_status` | the engine does not re-end an ended one (`R6.already_ended`) |
| cycle of an attempt | derived, `lastHeldOf` (`engine/allocation.ts:49-61`) | yes: allocate, reverse, suspend, reallocate; `mergedAt` has no engine writer |
| overlay amount/date; `failedOn` | amount/date have no engine writer (carried over, `state.ts:212-216`); `failedOn` from corrections | yes |
| counted payments' `paidOn` | derived (M03) | **yes: failures, overlays, flags, allocations**, so next-cycle openings and watch ends move |
| calendar closures; `sentAt` | `DecideInput` | per call; saved in decision inputs (`decide.ts:1151, 1142-1143`) |
| `reportedFailures` | caller-supplied (`types.ts:61-75`) | the "35 days" in that comment has no code |

Store: a generic writer can put these records; I found no date validation beyond the schema (`store/kernel.ts:296-348` manages revisions only).

No date bound reads `planRevision`, `planDigest`, `cycleRevision`, fingerprint or binding dates (*enumerated*, grep).

**Searches for completeness:** `addDays|addBankingDays|dayNumber|withinDays|daysBetween` over all non-test `src`; a regex for `< > <= >= === !==` next to date-like names over `engine/*.ts`; full reading of `relate.ts`, `owner.ts`, `decide.ts`, `combine.ts`, `allocation.ts`, `displace.ts`, `state.ts`, `canonical.ts`, `rules.ts`, `facts.ts`; per-symbol caller grep. Canonical and ordering sorts by date are omitted as they are not bounds.

**Reach:** *enumerated* for `src/engine/`.

**Surprise:** two different "watch end" functions, chosen by `dateMeaning`, claim kind and sender revision.

---

## M03: which payments count

The combined result exposes exactly `owedCents, remainingCents, settled, countedPayments[{side,id,amountCents,paidOn}], flaggedPayments, notYetScheduledCents, totalsCents, basis` (`types.ts:302-316`). Failed, cancelled, withdrawn, scheduled, held and unplaced payments are **not** in it; they exist only in `EmailCycleFacts`.

### Email attempts

Enumerated by run: 5 sources x 5 lifecycles x allocation live/reversed/merged/suspended x linked or not (200 cases), one allocation each, with a matching $50 entry present.

| lifecycle (source) | live | reversed | merged | suspended | In combined result | Where |
|---|---|---|---|---|---|---|
| scheduled (any) | `scheduled` sum | absent | absent | absent | no (lowers `notYetScheduledCents`) | `combine.ts:303, 311-315, 171, 178` |
| accepted, source not `scheduled`, unlinked | **counts** (not when paired) | absent | absent | `needsPlacing` on other open cycles | counted only when live | `combine.ts:316-323, 370-379` |
| accepted, linked | row; held by the entry, not counted | absent | row; not counted | `needsPlacing` | as the entry | `combine.ts:320, 129, 212` |
| accepted, source `scheduled` | absent | absent | absent | `needsPlacing` | no | `combine.ts:316` |
| failed / cancelled, source not `scheduled` | row `failed`/`cancelled` | row | row | absent | no | `combine.ts:325-329` |
| failed / cancelled, source `scheduled` | absent | absent | absent | absent | no | `combine.ts:316` |
| withdrawn (any) | `withdrawnPayments` | same | same | absent | no | `combine.ts:308-310` |

An ended or withdrawn attempt is one row, on the cycle whose allocation last held it (`combine.ts:297-309, 325`). The `accepted` + source `scheduled` row is not produced by engine changes (upgrade writes both, `state.ts:109-112`). Source `manual` is never heuristically paired (`combine.ts:219`), though it can be linked.

### Host entries

Enumerated by run: overlay {none, confirmed, amount, date, failed} x pair {none, linked accepted, linked failed, heuristic} x flagged (40 cases). Entry $50 on 10-01; email $50 on 10-02.

| State | Entry counts | Email payment counts | Visible |
|---|---|---|---|
| none or bare `confirmed`; no pair, linked accepted, or heuristic pair | yes | no | counted |
| overlay amount or date | yes, corrected values | linked: no; **unlinked: yes too** (no pairing with an overlay) | counted |
| overlay failed | no | linked: no; unlinked: yes | not visible |
| linked pair failed or cancelled | no | no | not visible |
| flagged (`openRedacted.paymentsToCheck`), any overlay or pair | no | linked: no; **unlinked: yes** | `flaggedPayments`; blocks `settled` |

Where: `combine.ts:100-125, 136, 175, 222`. `intent` (`settled`/`partial`) does not affect counting; it only drives `billtapSide` (`combine.ts:251-264`). Observed: date overlay 10-03 with an unlinked $50 email payment on a $100 cycle counted both and settled it.

### Cycle-level and pending states

- Closed (`nothing_due`, `settled_per_statement`, `skipped`, `details_removed`): counted list kept, remaining 0, settled; `totalsCents` 0 for `details_removed` (`combine.ts:141-146, 364-365`).
- `PendingManualPayment` `saving`, `already_paid`, `refused`: not read. `recorded` with a payment ID: only forbids listed pairs (`combine.ts:381-384, 225-227`).

### Which dates enter a bound

| Payment | Date and bound it feeds |
|---|---|
| counted | next cycle's opening (cycle settled, no statement date); `correctionWatchEnd`; past-due "after" sum; balance "after"; its own matching watch |
| failed email row | `paidOn`/`endedOn` in add-back; `paidOn` disables BillTap settling (`combine.ts:258`); `endedOn` in receipt `failedRelation` |
| failed entry | add-back; `billtapSide`; still matched by corrections (`owner.ts:668-671`) and credits (`owner.ts:731-734`) over its own watch |
| flagged entry | not counted, but still matched by corrections (observed, run) and still "holds a payment" for `receiptCycle` (`owner.ts:225-236` excludes only failed) |
| withdrawn, needsPlacing | only `stillSettles` (`combine.ts:259-260`); withdrawn attempts also in the receipt `abs <= 5` test (`owner.ts:458, 468`) |
| scheduled | `facts.scheduled.on` (not in the combined result); matching bounds |

So status and date computation do share inputs: the counted set's `paidOn` values drive windows and watches (`relate.ts:88-93, 140-143`).

**Readers of the counted set besides remaining arithmetic:** `relate.ts:89-90`, `relate.ts:140`, `decide.ts:525, 537, 540` (`paymentsHeld`), `decide.ts:1076`. `totalsCents` and `combineCycle` have no production reader.

**Reach:** *enumerated* for the two matrices (single allocation, single entry); multiple allocations follow `lastHeldOf` (*derived*). **Coverage:** `combine.ts`, `allocation.ts`, `state.ts`, `records.ts`, `ports/host.ts`, `types.ts`, grep for every reader.

**Surprises:** flagging or re-dating an entry releases its unlinked email twin, so both sides can change the total.

---

## M04: opening and closing dates

### Sources, in precedence

**Opening** of any cycle (`relate.ts:80-96`):
1. `CycleState.statementDate`, used as is, unchecked against due date or previous cycle.
2. Previous occurrence's latest counted `paidOn`+1, if later than provisional and that occurrence is settled.
3. `due - L`.

Only `correctionWatchEnd` also computes a provisional variant that ignores 1 (`relate.ts:139-145`). A statement date is written only by a verified, single-owner statement with meaning `statement` or `sent` (`decide.ts:1022-1037`, `rules.ts:148-151`); no amount qualification is needed. Newer or equal replaces; older or undated does not.

**Closing:** no closing date is stored or computed for a cycle. `closedBy` is a state; `closedAsOf` is the closing statement's date. The end of a cycle's reach depends on the consumer:

| Consumer | End |
|---|---|
| open cycle, receipts and notices | none while open (`owner.ts:266, 549`) |
| paid cycle, untied receipt | `due+5` (`owner.ts:219`) |
| `homeCycle` | day before the latest later opening |
| statements | its `due` (first `due >= D`) |
| past due | latest `due < D` |
| payment watch | `min(max(next opening, mark+14), mark+35)`, or `mark+35` with no next |

**Next cycle** = next in (due, key) order **among the occurrences supplied**, canceled and settled ones included (`relate.ts:48-52, 120-125`). The engine does not know occurrences outside the host read. No code here calls `listOccurrences`, so its range is *unresolved*.

**Revision:** `planRevision`, `cycleRevision`, fingerprint and `replaces` enter no date formula. A DD-09 move copies `statementDate` onto the successor, whatever its due date (`state.ts:28-31, 186-200`). A deferral changes `due` and leaves a stored `statementDate`.

### Overlaps and gaps (observed, run, unless marked)

Monthly, due 10-15 and 11-15, openings 09-24 and 10-25:

| Case | Example | What the engine does |
|---|---|---|
| paid-cycle range gap | 10-15 settled; dates 10-21 to 10-24 are past `due+5` and before 10-25 | `receiptCycle` null; untied receipt goes **early** to 11-15; `homeCycle` still says 10-15 |
| before every opening | 09-01 | `assignReceipt`: 11-15 early (only open one); `homeCycle`: 10-15 (first) |
| open cycles overlap | weekly due 10-02, 10-09, 10-16 (openings 09-27, 10-04, 10-11): date 10-05 | two `cycles`: ask; `homeCycle` picks 10-09. A multi-cycle scheduled notice records nothing |
| overlap with paid cycle (derived from 219 and 550-552) | same weekly: 10-15's paid range `[09-27, 10-07]` overlaps next opening 10-04 | an opened **open** cycle wins over the paid one |
| opening after own due | 10-15 paid 11-20: 11-15 opens **11-21** | its paid-receipt range is empty (derived) |
| statement before previous payment | 11-15 `statementDate` 09-01, 10-15 paid 10-01 | 11-15 opens 09-01: full overlap |
| statement after own due (moved or deferred state) | 11-15 `statementDate` 11-30 | opens 11-30; watch of a 10-01 mark capped at 11-05 |
| closed without payment | 10-15 `skipped` | 11-15 stays 10-25 |
| watch overlaps next cycle | by the 14-day floor: mark 10-23, next opening 10-25, watch to 11-06 (derived) | the same date may correct the old payment or place a new one; decided by claim kind |
| watch gap | mark 10-01, next occurrence 01-15 (opening 12-25): watched through 11-05 (observed: `far follow`) | a correction from 11-06 is `link: none` |
| no next cycle | mark 10-01 | watched through 11-05 |

Openings by frequency for due 10-15: weekly 10-10, biweekly 10-05, monthly 09-24, quarterly 08-12, semiannual 06-10, annual 02-02, once(30) 09-24.

**Reach:** sources *enumerated*; examples *observed* or *derived* as marked. **Coverage:** `relate.ts`, `owner.ts`, `decide.ts` statement paths, `state.ts`, `displace.ts`, `ports/host.ts`, grep for revision fields.

**Surprises:** a late payment can push the next opening past that cycle's due date.

---

## M05: every site deciding "within reach" or "about this payment"

| Site | Question | Bound | Where |
|---|---|---|---|
| A correction, identifiers | about this payment | none (earlier sender: `D <= watchEnds`) | `owner.ts:626-634` |
| B correction, attempts and entries by amount | both | M01 table | `owner.ts:636-674` |
| C same email, scheduled (`namesScheduled`) | about | IDs, else same date | `owner.ts:278-286, 700` |
| D same email, received (`namesReceived`) | about | numbers, else ordinary watch | `owner.ts:293-301, 700` |
| E notice "still current" | about | `namesScheduled` over email claims and `reportedFailures`, no age limit | `decide.ts:348-350` |
| F receipt, number | about | none | `owner.ts:440-451` |
| G receipt, same payment | about | `[-2, +5 banking]` or `±5` | `owner.ts:453-470` |
| H receipt, reported failure | about | ordinary watch or `+5` | `owner.ts:472-485` |
| I receipt, entry | about | `±5` | `owner.ts:354-360, 493-521` |
| J receipt, cycle placement | reach | opening, `due+5` | `owner.ts:525, 544-557` |
| K scheduled notice | about / reach | exact date, `±5`, opening | `owner.ts:559-615` |
| L credit (refund) | about | number: none; else ordinary watch | `owner.ts:712-749` |
| M statement and past due | reach | due-date order; newer-than tests | `owner.ts:183-208`; `decide.ts:465-468, 1063-1092` |
| N balance date test | reach of balance | `asOf` | `decide.ts:507`; `combine.ts:155-159` |
| O transfer pairing | same payment | link, else `±5` with no overlay | `combine.ts:189-234` |
| P stored link | same payment | none | `decide.ts:381-385`; `owner.ts:338, 665` |
| Q displacement | cycle still shown | watch window | `displace.ts:60` |

**User answers:** `CardAction` `didnt_go_through` may name a payment (`app/types.ts:37`), but no code here handles any answer. **Stored earlier evidence:** only `reportedFailures` (E and H; **not** B) and decision inputs on replay.

### Where the sites differ (literal inputs; observed, run, unless marked)

All amounts $100.00, no IDs unless stated; cycles 10-15 and 11-15.

1. **Failure dated 09-30, payment/receipt 10-01.** Stored attempt: not tied (`R6.failed.reconcile`). Same email: correction not tied (`link: none`, `R6.open.alert`), yet the receipt in that email reads it as its own failure (`failed_after`). Failure stored as `reportedFailures`, then receipt: `failed_after`. Sites B and D require the failure on or after the payment; H allows the payment up to 5 days after.
2. **Scheduled 10-10, failed 10-12.** Stored scheduled attempt: tied, attempt failed. Both in one email: not tied (`link: none`), **and** the notice is treated as current: `R8.pending` creates the attempt and a hold. With the failure dated 10-10: `R6.same_email`, nothing scheduled.
3. **`dateMeaning` and kind.** Attempt 10-10 on the 10-15 cycle; 11-15 `statementDate` 10-16. Ordinary watch ends 10-24, correction watch 10-25. Claim dated 10-25: failed with `payment` ties and reopens; failed with `sent` does not; cancelled does not; a credit does not (`R4.credit.ignore`).
4. **Scheduled vs accepted receipt window** (attempt 10-09): receipts 10-04 and 10-06 match accepted only; 10-15 and 10-19 match scheduled only (10-12 is a holiday).
5. **Scheduled payment, failed vs returned** (attempt 10-10): failed accepts `D` in `[eff-35, eff+35]`; returned only `[eff, eff+35]`. A return dated 10-09 gave `link: none`.
6. **Pairing exclusion** (M01-S1): the pairing test (O) says `att-1` and `pay-1` are one transfer, but correction dates are tested per record, so the claim reaches neither.
7. **Balance date:** with `asOf` 10-20, a `sent` failure dated 10-21 reconciles; a `payment` one reopens.
8. **Earlier sender:** a numbered failure dated 2026-01-01 ties a payment of 10-10; dated 2027-01-01 it has no owner.
9. *Derived, not run:* H and D pick the watch's cycle with `assignReceipt(paid)`, B uses the attempt's allocated cycle. These are different rules; I did not construct an input where the end dates differ.
10. *Derived:* corrections never consult `reportedFailures`, so a second notice of a failure that tied to nothing is matched only against stored payments.

**Reach:** sites *enumerated* for `src/engine/`; agreement is *not* established for the whole input space, only the cases listed. **Coverage:** full reading of `owner.ts`, `decide.ts`, `relate.ts`, `combine.ts`, `displace.ts`; grep of `app/`, `store/`, `ports/` for date or claim deciders (`store/` has none: revisions and effects only).

**Surprise:** the order in which the same facts arrive (same email, stored attempt, stored failure) selects different date rules.

---

## Cross-mission discoveries

- Payment status changes move date bounds: a failure can unsettle a cycle, move the next opening earlier and shorten another payment's watch (M01-S2; M02; M03). *Derived:* a repeated notice is also re-matched against the current, possibly shorter, watch.
- The same pairing rule that stops double counting removes entries from correction matching (M01-S1; M03).
- Ordering between correction claims of one email is by event index before date.

## Partial or cold

None. Sub-points left *unresolved* because no code exists here: how claims get `effectiveDate`/`dateMeaning`; the host read range; who supplies `reportedFailures`; how card answers act. See `FOLLOWUP.md`.
