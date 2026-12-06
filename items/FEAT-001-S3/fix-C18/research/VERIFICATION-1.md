# Premise verification: FEAT-001-S3 fix-C18, dispatch 15

- **Checkout:** `/home/claude/billtap---emailpayments-src` at `f91b06bc17197723cd85dcfa5470a7666c38262e` (worktree clean, untouched).
- **Read in full:** every non-test file in `src/engine/` (`types.ts`, `displace.ts`, `facts.ts`, `state.ts`, `replay.ts`,
  `decide.ts`, `owner.ts`, `combine.ts`, `relate.ts`, `rules.ts`, `index.ts`), `src/records/records.ts`, plus the
  test fixtures and the tests cited below. For "specified": C6 and DD-12/DD-47 text in
  `/home/claude/billtap---emailpayments-design/FEAT-001-design-08_HANDOFF.md` and `FEAT-001-design-04_DECISIONS.md`.
- **Reproduction (granted commands):** a `git archive` copy at `/tmp/vp15/repo`, `npm ci`, `npx jest`. Baseline: 26
  suites, 417 tests pass. Two kinds of probe ran in that copy only:
  1. Scratch tests (`/tmp/vp15/repo/src/engine/__tests__/zzProbe.test.ts`, `zzProbe2.test.ts`) that print what the
     engine returns. They assert nothing about expected figures.
  2. A permutation harness (`/tmp/vp15/scripts/probe.ts`, hooked into `decide`, `displace`, `cycleFacts`,
     `combineFacts`, `applyChanges`, `replay`, `resolveOwner`). It reverses or rotates the supplied collections
     before the engine reads them, plus a census of test inputs.
- **Isolation:** procedural. I read only `in/`, the source checkout and the design copy that `CONTEXT.md` names.

Engine changes have no consumer outside `src/engine/`. A grep for `applyChanges|reallocate|move_cycle_state|from '../engine`
outside `src/engine` finds nothing. `src/app/` holds only `types.ts`. S6's record mapping and C6's `src/app/ingest.ts`
are **not built** at this revision.

---

## P01: Which allocations does displace's lineage branch re-key to the successor, and which stay on the replaced key?

**Answer.** Only the replaced occurrence's **live** allocations are re-keyed. Live means no `reversedAt`, no
`suspendedAt` and no `mergedAt`. Any allocation on that key that is reversed, suspended or merged stays on the replaced
key. The branch emits one `reallocate` for each live allocation, in allocation-ID order, followed by one `move_cycle_state`.
It emits no suspend, reverse or end-hold changes. Matching is by `occurrence` key alone, with no `billId` check.

**Status:** answered.

**Citations**
- `src/engine/displace.ts:37`: `live = reversedAt === undefined && suspendedAt === undefined && mergedAt === undefined`.
- `src/engine/displace.ts:60-61`: `here = allocations.filter(a.occurrence === cs.occurrence && live(a))`, sorted by `id`.
- `src/engine/displace.ts:62-70`: when a successor exists, the changes are `here.map(reallocate → successor.key)` plus `move_cycle_state`, then `continue`.
- `src/engine/displace.ts:59`: the successor is `bill.occurrences.find(o => (o.replaces ?? []).includes(cs.occurrence))`, the first in host order.
- `src/engine/displace.ts:43-47,58`: a cycle is considered only if `holdsEmailState`, which counts **live** allocations only. A cycle whose only email state is reversed or suspended allocations is neither moved nor displaced.
- `src/engine/state.ts:134-136`: `reallocate` sets only `occurrence`. `state.ts:184-198`: `move_cycle_state` copies `MOVED_FIELDS` (`state.ts:27-30`) that are defined on the source onto the target. It does not clear target fields the source lacks. It then deletes them on the source and sets the source's `displacedAt`.
- Tests: `src/engine/__tests__/displace.test.ts:162-237` (S-63) covers lineage with live allocations only. `displace.test.ts:259-261` (S-64 e) covers a reversed-only allocation with no other state: nothing moved. No test combines lineage with a reversed, suspended or merged allocation (searched for `reversedAt|suspendedAt|mergedAt` in `displace.test.ts`).

**Observed (probe P01).** The replaced key held a balance assertion and three allocations: live `al-L`, suspended `al-S`
and reversed `al-F`. The plan was `reallocate al-L` plus `move_cycle_state`. After applying it, `al-S` and `al-F` keep
the old key.

**Conflicting observations:** none in code. The comment at `displace.ts:39-41` says a move carries "every field". It
does carry every `MOVED_FIELDS` cycle field, but allocations other than live ones do not move.

**Reach:** derived for the branch, since the single filter at line 60 covers every allocation. Observed in one probe.

---

## P02: From which allocation does cycleFacts place the row of a failed, cancelled or withdrawn payment, and which readers add that payment's amount back to a balance?

**Answer: placement.**

1. For each attempt, `cycleFacts` picks one "last held" allocation across **all** of its allocations, on any key.
   - Its rank is `'￿'` when the allocation is neither reversed nor merged. Suspension is ignored in the rank.
   - Otherwise its rank is `reversedAt ?? mergedAt`.
   - The highest rank wins. Ties go to the lexically larger `id`.
2. A failed or cancelled attempt (with `source !== 'scheduled'`) gets one row. So does a withdrawn attempt, but in
   `withdrawnPayments`. The row goes only on the key of that chosen allocation, and only if that allocation is **not
   suspended**. A suspended chosen allocation therefore shows the row on no key.
3. The row's amount is that allocation's `amountCents`. Failed and cancelled rows carry `status` and `endedOn`.
4. A failed or cancelled attempt whose `source === 'scheduled'` produces **no row at all**.

**Answer: add-back readers.**
- `combineFacts` step 5 is the only arithmetic that adds an amount back, and only when `balanceAsOf` is set. It adds two things:
  1. Email rows with `status !== 'accepted'` and no `linkedTo`, with `paidOn <= asOf` and `endedOn > asOf`.
  2. The user's entries that failed (by overlay, or by a linked email pair that ended), with `paidOn <= asOf` and
     `failedOn > asOf`. These use the entry's corrected amount, not the email row's.
- Withdrawn payments are never added back. They go to `withdrawnPayments` and are read only by `stillSettles`.
- `billtapSide.stillSettles` adds no amount. A non-accepted email row dated on or before a settling entry stops that
  entry from settling, so the remainder becomes owed less counted.
- `billtapSide` (reconciled branch) adds back `originalCents` of non-counting **BillTap** rows only.
- Indirect readers of the result: `decide.correctionFacts` coverage, which applies the correction and then
  `combinedOf` (`decide.ts:429-430`), `isOpen`, `windowOpens` and `isClosed`.

**Status:** answered.

**Citations**
- `src/engine/combine.ts:293-298`: the `lastHeld` rank and the id tie-break.
- `src/engine/combine.ts:299-300`: rows are built only from allocations on `key` with `suspendedAt === undefined`.
- `src/engine/combine.ts:304-307`: `oneRow = lastHeld.get(attemptId) === a`, and withdrawn rows are built from it.
- `src/engine/combine.ts:313,321-326`: `att.source !== 'scheduled'` gates failed and cancelled rows, which use `oneRow`, `status: att.lifecycle` and `endedOn`.
- `src/engine/combine.ts:148-158`: the step 5 add-back, as listed above.
- `src/engine/combine.ts:98-101,106-116`: `pairEnded` makes a linked entry fail, with `failedOn` set to the pair's `endedOn`.
- `src/engine/combine.ts:241-248,249-261`: `billtapSide`.
- Tests: `reviewCycle16.test.ts:134-150` (one row, on the cycle that last held it; nothing added back where it left). `reviewCycle15.test.ts:69-84` (two allocations, one live: added once). `combined.test.ts:550-558,856-870` (withdrawn rows). `reviewCycle10.test.ts:40` and `reviewCycle2.test.ts:119` (add-back of a corrected entry and after a $0.00 statement).

**Observed.** Probe P01/P02 lineage: a failed `att-F`, whose reversed allocation stayed on the replaced key, shows its
row on the **old** key. The balance assertion moved to the new key, and `combinedOf(new)` adds nothing back for `att-F`.
`combinedOf(old)` is undefined, because `findOccurrence` searches only the host read (`combine.ts:272-277,385-388`).
Probe `zzProbe2`: a failed attempt with a suspended non-reversed allocation and a later reversed one shows on neither key.

**Conflicting observations.** The comment at `combine.ts:288-292` reads "live if any, else the one reversed last". The
rank treats a suspended-but-not-reversed allocation as "live", and the row is then hidden. On reachability: the engine's
own correction path reverses suspended allocations too (`decide.ts:324-326` checks only `reversedAt`), so after an
engine failure the chosen allocation is a reversed one. A reversed **and** suspended chosen allocation is still hidden
by the line-300 filter.

**Reach:** derived for placement (one loop, one rank). Add-back readers enumerated over `src/engine`.

---

## P03: Which functions decide an attempt's occurrence or an allocation's live, held or suspended status, and what rule does each use?

**Status:** answered. Reach: enumerated over the non-test files of `src/engine/`.

**Attempt to occurrence**

| Function | Rule | Citation |
|---|---|---|
| `relate.occurrenceOfAttempt` | Filter the allocations by `attemptId` in **supply order**. Take the first live one (live = no reversed, suspended or merged). Otherwise take the **last array element**, whatever its time. | `relate.ts:94-98` |
| `cycleFacts` row placement | The "last held" rank (P02). Ignores suspension in the rank and hides suspended rows. | `combine.ts:293-304` |
| `cycleFacts` `needsPlacing` | Allocations of the bill with `suspendedAt` set and an occurrence other than this key, whose attempt is `accepted`. It does **not** check `reversedAt` or `mergedAt`. Shown on every other open occurrence. | `combine.ts:366-376` |

Callers of `occurrenceOfAttempt`:
- `watchEnds` (`relate.ts:101-103`).
- `resolveReceived` (`owner.ts:406,429,450`).
- `resolveScheduled` (`owner.ts:567,586`).
- `resolveCorrection`: the linked occurrence and the `link: several` occurrences (`owner.ts:645,671,680`).
- `resolveCredit` (`owner.ts:712`).
- `scheduledChanges` old cycle (`decide.ts:844`).

**Allocation status**

| Function | Rule | Citation |
|---|---|---|
| `displace.live` | No reversed, suspended or merged. | `displace.ts:37` |
| `cycleFacts` accepted rows | Counted on its key when `suspendedAt`, `reversedAt` and `mergedAt` are all undefined. A merged allocation counts only if the attempt has `linkedPaymentId`. | `combine.ts:299-320` |
| `cycleFacts` scheduled sum | `live = reversedAt === undefined && mergedAt === undefined`; suspended ones are already filtered out. | `combine.ts:303,308-312` |
| `resolveReceived` "counted on no cycle" | No allocation of the attempt has `reversedAt === undefined`. A suspended one counts as held, so it is never placed by a receipt. | `owner.ts:391-395` |
| `decide.correctionChanges` | Reverses every allocation of the attempt with `reversedAt === undefined`, suspended and merged included. | `decide.ts:324-326` |
| `decide.scheduledChanges` (reschedule) | The same reverse rule. | `decide.ts:840-842` |
| `withoutPayment` | Drops every allocation of the attempt, whatever its status. | `owner.ts:363-365` |
| `applyChanges` | `reverse_allocation` sets `reversedAt`; `suspend_allocation` sets `suspendedAt`; `reallocate` sets `occurrence`; `allocate` creates a live one. Nothing in the engine sets `mergedAt`. | `state.ts:122-136` |

**"Held" by BillTap (pairing)**
- `heldByBilltap`: linked accepted email rows first. Then a greedy pairing: email rows that are unlinked, accepted and
  not `manual`, sorted by date then ref, each paired to the first unused BillTap row with equal amount within 5 days,
  no overlay, and counting. Candidate rows are sorted by date then id. DD-34 exclusions apply.
  Citation: `combine.ts:201-232`. The public variant is `emailHeldByBilltap` (`combine.ts:187-199`).

**Observed (probe `zzProbe2`).** A failed attempt had allocations supplied as `[al-b reversed 10-20 on OCT, al-a reversed
10-10 on NOV]`. `occurrenceOfAttempt` returns NOV, the last element, while `cycleFacts` puts the row on OCT, the later
reversal. The two rules disagree whenever the supply order differs from reversal time.

**Conflicting observations.** `occurrenceOfAttempt`'s comment says "else its latest one". The code takes the last array
element, not the latest by `reversedAt` or `mergedAt`.

---

## P04: Which supplied collections does the engine read by position (first match, last element, last-wins map), and which does it sort before reading?

**Status:** answered. Reach: enumerated over the non-test files of `src/engine/`. A positional read matters only when
several members satisfy the predicate.

**Read by position, unsorted (supply order decides)**

| Read | Rule | Citation |
|---|---|---|
| `state.reportedFailures` | `reportedFailuresOf` concatenates this interpretation's claims, then other events' claims for the bill, then `reportedFailures` in supply order; `resolveReceived` 3b takes the **first** match. | `owner.ts:307-313,468-473` |
| Claims within an interpretation | `primaryClaim` and `unitsOf` sort by `KIND_RANK`, a stable sort, so equal rank (`failed`/`returned` = 2, or a repeated kind) keeps supply order. | `owner.ts:68-70,112-114`; `decide.ts:79-83` |
| Same | `replay` takes `units.find(kind)` and `cand.claims.find(kind)`, the first of the kind. | `replay.ts:43,49` |
| Same | `several()` takes the first claim of the unit's kind across the candidates (sorted), then in supply order. | `decide.ts:676` |
| Same | `scheduledFacts` and `resolveCorrection` "here" use `some`, so order does not matter. | |
| `claim.amounts` | `amountOf` and `anyAmount` take the first usable amount of the meaning. | `relate.ts:141-158` |
| `verdict.verifiedSigners` | `acceptedSignerOf` takes the first accepted one. | `relate.ts:22-26` |
| `state.allocations` | `occurrenceOfAttempt` takes the first live one, else the **last element**. | `relate.ts:94-98` |
| Same | Order of emitted `reverse_allocation` changes. | `decide.ts:324-326,840-842` |
| Same | `needsPlacing` order. | `combine.ts:367-374` |
| `state.overlays` | `correctionFor` is last-wins per field. `overlayFor` takes the first `failed`, else the last. | `combine.ts:47-70` |
| Same | `applyChanges` `put_overlay` copies the last-defined amount and date across existing overlays. | `state.ts:210-214` |
| Same | The `cycleFacts` overlays list keeps supply order. | `combine.ts:331-341` |
| `state.cycles` | `cycleOf` and `cycleStateOrNew` take the first by key; `updateCycle` uses `findIndex` (first). | `relate.ts:62-64`; `state.ts:33-46,72-80` |
| Same | `move_cycle_state` source: `find`. | `state.ts:185` |
| Same | `cycleFacts` `cs`: `find`. | `combine.ts:282` |
| `state.attempts` | `attemptsById` Map is last-wins on a duplicate id. | `combine.ts:283` |
| Same | `pairOf` and `autoChanges` `find` by id. | `decide.ts:307,717` |
| Same | `displace` `attempts.find`. | `displace.ts:78` |
| `state.bindings` | `candidatesOf` takes the first with that id and revision, else the first `current`. | `owner.ts:88-89` |
| `state.host` (bills) | `candidatesOf`, `watchEnds` and `cycleStateOrNew` find by `billId`; `findOccurrence` takes the first by key. | `owner.ts:93`; `relate.ts:102`; `combine.ts:272-277` |
| `bill.occurrences` | Found by key in `isUncertain`, `receivedFacts`, `refineUnit`, `heldPayment`, `resolveReceived` and `laterCycle`, assuming unique keys. | |
| Same | `displace` **successor**: the first occurrence whose `replaces` includes the key, in host order. | `displace.ts:59` |
| Same | Picker `options` follow host order. | `displace.ts:73` |
| `watchRead` | `displace` takes the first bill by id. | `displace.ts:54` |
| `host.payments` | `combineFacts` BillTap rows, `countedPayments` and `flaggedPayments` keep host order (output order only). | `combine.ts:102,130-134` |
| `pending` | `manualPayments` order. | `combine.ts:377-380` |
| Units | `compareUnits` ties (same kind and same `eventIndex`) keep provisional order. | `decide.ts:91-97,107` |

**Sorted before reading**

| Read | Sort | Citation |
|---|---|---|
| `displace` cycles | By occurrence. | `displace.ts:52` |
| `displace` `here` allocations | By id; this gives a deterministic `byAttempt` and `first` order. | `displace.ts:60-61` |
| `candidatesOf` | By billId, bindingId, revision. | `owner.ts:103` |
| `occurrencesInOrder` | By due date, then key. | `relate.ts:48-51` |
| `entriesInOrder` | By paidOn, then paymentId. | `relate.ts:57-60` |
| `billAttempts` | By effectiveDate, then id. Used by every `resolve*` scan of attempts: withdrawn, numbered, same, failed, ended, changed, known, pool, credit. | `owner.ts:381-384` |
| `cycleFacts` `emailPayments` | By date, then ref. | `combine.ts:329` |
| `heldByBilltap` pairable and candidate rows | Sorted. | `combine.ts:216-221` |
| `lastHeld` | Rank and id, which makes it order-free. | `combine.ts:293-298` |
| Receipt step 4 `paymentIds` and credit `paymentIds` | Sorted. | `owner.ts:501,732` |
| `entriesOn` | Sorted. | `decide.ts:654` |
| `provisional` units | By kind rank, then `eventIndex` (stable). | `decide.ts:107` |

**Conflicting observations:** none.

---

## P05: Can the engine's own writes leave two overlays of one payment whose amounts or dates differ?

**Answer.** In the engine's own application of changes (`applyChanges`), **not from an agreeing start**.

1. `put_overlay` carries no amount or date (`types.ts:200-208`). The new overlay copies, field by field, the
   last-defined `amountCents` and `effectiveDate` across every existing overlay of that payment, in supply order.
2. It removes all existing overlays of the same class: `failed`, or non-failed (`confirmed` or absent status).
3. It appends itself. Overlays of the other class are left as they are.
4. So at most one overlay per class survives for the payment. The new one carries the values that the latest overlay
   carrying them had.
5. Nothing in the engine writes an overlay amount or date in any other way.

Starting from no overlays, or from overlays whose amount and date agree, engine writes keep them agreeing. A
disagreement can only come from overlays already disagreeing when supplied. It then **persists**: the untouched
other-class overlay keeps its own value while the new one takes the last-defined value. A write outside the engine,
such as a user correction, could create that state. A disagreement can also be in presence: one overlay carries an
amount and another carries none.

**Status:** partial.

**Citations**
- `src/engine/state.ts:200-217`: the copy, the class filter (`(x.status === 'failed') !== failed`) and the push.
- `src/engine/types.ts:200-208`: the `put_overlay` fields.
- `src/engine/decide.ts:328-331,337-341,738-740`: the only `put_overlay` producers. The copy happens in `applyChanges`, not in the `Change`.
- `src/engine/decide.ts:429`: a hypothetical `applyChanges(..., -1)` for coverage, which is never persisted.
- Readers that tolerate disagreement by position: `combine.ts:47-70` (`correctionFor` last-wins, `overlayFor` first failed).
- Tests: `reviewCycle10.test.ts` (the census shows an input with `overlays: p-1x2`). Comments at `state.ts:206-208` cite cycles 9 and 10.

**Observed (probe P05).** Starting from one confirmed overlay (amount 9000), a failed `put_overlay` gives
`[confirmed 9000, failed 9000]`. A second confirmed `put_overlay` gives `[failed 9000, confirmed 9000]`.

**Conflicting observations.** The `Change` given to S6 names neither the overlay it replaces nor the copied amount or
date. Persisted writes would equal `applyChanges` only if the unbuilt S6 mapping repeats both the copy and the removal.

**Reach:** derived for `applyChanges`. Unresolved for persisted records, because the write path is not built.

**What would settle the partial:** the S6 change-to-record mapping, once written, or a ruling on whether it must mirror
`applyChanges` for `put_overlay`. Separately: whether any non-engine writer (user corrections, `act`) can create two
disagreeing overlays.

---

## P06: In resolveReceived, in what order do the undone-payment test and the confirmation-number test run, and what does each return when both match?

**Answer.** The undone-payment test (step 0) runs **first**. The confirmation-number test (step 1) runs second.

**Step 0** looks for the first withdrawn attempt of the bill, in effectiveDate-then-id order, that matches either way:
- same confirmation number; or
- equal paid amount, no conflicting number, and dates within 5 days.

If one matches and an occurrence is found (`occurrenceOfAttempt(withdrawn)`, else `homeCycle`), it returns:
- `owner: {kind:'owner', occurrence, early:false}`, not `existing_attempt`;
- `relation: 'other_accepted'`;
- `attemptIds: [withdrawn.id]`.

Step 1 does not run. Step 1 searches only non-withdrawn attempts (`attempts` excludes `withdrawn`, line 389), so it
cannot itself return the withdrawn one. When both would match, the result is the withdrawn attempt's `other_accepted`.
For a single owner that gives facts `relation: other_accepted`, then `R9.ask` and an `another_payment_email` card naming
the withdrawn attempt. It does so even when the confirmation number names a different, live attempt. Step 0 falls
through to step 1 only when no occurrence can be found, which needs a bill with no occurrences
(`homeCycle`, `owner.ts:253-258`).

**Step 1 alone** returns `at(named, …)`:
- `failedRelation` when the named attempt has ended;
- otherwise `knownRelation` (`confirms_scheduled` or `same_payment`) when the amount equals;
- otherwise `other_accepted`.

**Status:** answered.

**Citations**
- `owner.ts:423-433`: step 0. `owner.ts:434-443`: step 1. `owner.ts:389`: `attempts` excludes withdrawn.
- `decide.ts:792-794`: the `other_accepted` card.
- Tests: `reviewCycle3.test.ts:79-90` (withdrawn with a matching number: not auto, no `create_attempt`). `decideCorrections.test.ts:160-196` (copy of an undone receipt).

**Observed (probe P06).** A withdrawn `att-w` matched by amount, and the receipt's number `C9` named a live scheduled
`att-x`. The result was `R9.ask` with relation `other_accepted` and a card naming `att-w` only.

**Conflicting observations:** none.

**Reach:** derived (sequential `if`/`return`).

---

## P07: How do resolveReceived's failed-attempt and reported-failure tests choose among several fitting failures, and what decides the relation they return?

**Failed-attempt test (step 3).** It runs only if the paid amount is defined and the same-payment test found no live
match. It takes `attempts.find(...)` over `billAttempts`, sorted by effectiveDate then id. So the **earliest-dated**
fitting failed or cancelled attempt wins: equal amount, no conflicting number, within 5 days. No ask is raised for
several fits.

- Relation: `failedRelation(failed.endedOn)`. It is `failed_on_or_before` if the receipt date is on or before
  `endedOn`; otherwise, or when `endedOn` is undefined, it is `failed_after`.
- Owner: `existing_attempt` (via `at`).
- Step 1 has the same "first" rule for several ended attempts sharing a number: `numbered.find(live) ?? numbered[0]`
  in sorted order.

**Reported-failure test (step 3b).** It runs regardless of amount. The candidates are concatenated in
**supply order**: this interpretation's failure claims, then the other events' failure claims for the bill, then
`state.reportedFailures` for the bill. It takes the **first** that fits either way:
- by confirmation number; or
- by equal first usable amount (`anyAmount`), not both carrying numbers, and either the failure within the receipt's
  watch period or the receipt within (f.date, f.date+5].

Relation: `failedRelation(reported.effectiveDate)`, which reads the failure's own date as its end. Occurrence:
`assignReceipt(...)?.occurrence ?? homeCycle`. `attemptIds: []`. No ask for several fits.

**Status:** answered.

**Citations**
- `owner.ts:418-419`: `failedRelation`. `owner.ts:458-462`: step 3. `owner.ts:436-441`: step 1. `owner.ts:381-384`: the sort.
- `owner.ts:307-313`: concatenation order. `owner.ts:464-479`: step 3b.
- `rules.ts:180-183`: `failed_on_or_before` leads to `R9.kept_as_evidence` (ignore). `failed_after` reaches `R9.ask` and the `receipt_after_return` card (`decide.ts:795-797`).
- Tests: no test supplies more than one reported failure (census: zero `decide` inputs with `reportedFailures.length > 1`).

**Observed (probe P07).**
- Failed attempts: `att-1` (10-01, ended 10-02) and `att-2` (10-04, ended 10-10) with a receipt on 10-05. Both supply
  orders chose `att-1`, giving relation `failed_after`.
- Reported failures: `r1` (10-04) and `r2` (10-06). Supplied `[r1, r2]`, the result was relation `failed_after` and
  `R9.ask`. Supplied `[r2, r1]`, it was relation `failed_on_or_before` and `R9.kept_as_evidence`. Supply order alone
  changed the outcome.

**Conflicting observations.** Step 2 asks when several live attempts fit (`owner.ts:454-457`). Steps 3 and 3b pick one
silently.

**Reach:** derived for both rules (single `find`). Supply-order dependence of 3b observed.

---

## P08: How does resolveCredit choose among several matching accepted attempts?

**Answer.** It runs one `find` over `billAttempts`, sorted by effectiveDate then id. The **earliest-dated** accepted
attempt satisfying a single predicate wins, and the predicate is an OR:
- same confirmation number (amount not checked); **or**
- equal credit amount (`credit`, else any) with `effectiveDate <= credit date <= watchEnds(attempt)`.

A number match has no priority over an amount match: an earlier attempt that matches by amount beats a later one named
by number. If the winner has no occurrence (`occurrenceOfAttempt` undefined), the function does **not** try the next
attempt. It falls through to the user's entries. With several entries it returns `paymentIds`, but with several
attempts it never reports more than one. Owner: `existing_attempt`, `attemptIds: [match.id]`. Facts:
`matchesPayment: true`, giving `R4.credit.ask` and the `refund_matches` card with that one attempt.

**Status:** answered.

**Citations**
- `owner.ts:704-714`: the find and occurrence. `owner.ts:717-735`: the entries path, which sorts `paymentIds` when there are several.
- `decide.ts:216`: `matchesPayment`. `rules.ts:70-73`: `R4.credit.ask`. `decide.ts:769-771`: the card.
- Tests: `reviewCycle17.test.ts:145-160` covers credits against entries only.

**Observed (probe P08).** `att-1` (10-01, amount match) and `att-2` (10-03, number `K2` named by the credit), supplied
`[att-2, att-1]`. The owner was `existing_attempt att-1` and the card named `att-1`.

**Reach:** derived.

---

## P09: Which occurrences and candidates do cards and proposals carry when a resolution names payments on several cycles?

**Status:** answered. Reach: enumerated over the resolution paths that return several payments; observed for one
correction.

| Resolution | `proposal.occurrence` and `owner` | `proposal.candidates` | Card `occurrences` | Card attempts and payments |
|---|---|---|---|---|
| **Correction, `link: 'several'`** (`owner.ts:679-688`) | `occurrence` = the first of `[...new Set(linked occurrences (attempt sort order), then entry occurrences (due-date/entry order))]`. `owner` = `{kind:'candidates', options: one per distinct occurrence}` (`decide.ts:563-564`). Attempts with no allocation are dropped from the options. | **`[]`**: computed only for a `several` owner or `res.cycles` (`decide.ts:524`) | Reconcile (`R6.several`): `which_payment_failed` with `[occ]`, the **first only** (`decide.ts:608-612`). Review (`R5.review`): `failure_unverified` with `[occ]` (`decide.ts:617-621`). | All `attemptIds` across cycles; `payments` = `res.paymentIds` |
| **Receipt step 2, several live same-payment attempts** (`owner.ts:454-457`) | Occurrence of `same[0]` (earliest) via `at`. `owner` = `owner` kind on it. | `[]` | `another_payment_email` with `[res.occurrence]` | `attemptIds` all (`decide.ts:792-794`) |
| **Receipt step 4, several tied entries** (`owner.ts:497-503`) | Occurrence of the first entry (due-date, then entry order). | `[]` | `another_payment_email` with `[first.occurrence]` | `payments` = all, sorted; `attempts: []` |
| **Credit, several entries** (`owner.ts:728-733`) | Occurrence of the first entry. | `[]` | `refund_matches` with `[first.occurrence]` | `payments` all |
| **Several open cycles for a new payment** (`res.cycles`, `owner.ts:525,604-608`) | `eventKey` `:owner`; `owner` = candidates with `optionsOf` | `optionsOf(single)`: every cycle | `two_cycles` with `occurrences: res.cycles`, plus `options` (`decide.ts:773-780`) | |
| **Several bills** (`owner.kind === 'several'`) | `candidates` = `list.flatMap(optionsOf)` | as before | `several()` card: `occurrences` = every option, `billIds` deduped (`decide.ts:664-692`) | |

When the tied payments' cycle is not open, the reconcile card's fallback (`acceptedOn`, `entriesOn`) reads only that one
cycle (`decide.ts:611-612,647-656`).

**Observed (probe P09).** A return tied by amount to `att-1` (SEP) and `att-2` (OCT) gave:
- `R6.several`, with `proposal.occurrence` = SEP;
- owner `candidates` [SEP, OCT];
- `candidates: []`;
- a `which_payment_failed` card with occurrences [SEP] and attempts [att-1, att-2].

**Conflicting observations.** In the `link: several` and multi-entry paths, the card's `occurrences` name one cycle
while its attempts or payments sit on several. `proposal.candidates` is empty while `proposal.owner.options` lists them.

---

## P10: What key does decide give two claims of one kind in one interpretation, which claim does replay rebuild for that key, and does C6 refuse such input?

**Key.** Take the single owner with no several-cycles case. `unitsOf` makes one unit per claim with
`eventKey = ${eventIndex}:${kind}`, so both claims get the **same key**. `decide` computes `now` once for each
provisional unit, before adding keys to `decided`, so both units are decided. The result is **two proposals with an
identical `subject`** (`{kind:'claim', eventKey, observationId}`). The second claim (not the primary one) is resolved
on its own by `refineUnit`.

Other cases:
- Several open cycles: only the first claim after the stable sort becomes a unit (`:owner`); the other is dropped.
- `several` and `none` owners: one `:owner` unit per event.
- Two claims of equal rank but different kind (`failed`/`returned`) get distinct keys, and supply order decides which
  is decided first.

**Replay.** `DecisionContext` records `claimKind` and `unitOwner`, not which claim. `replay` takes
`units.find(u.kind === claimKind)`, and its fallback takes `cand.claims.find(kind)`. Both give the **first** claim of
that kind in supply order, after the stable rank sort. So the second proposal's replay rebuilds the first claim, against
the second proposal's stored state.

**C6.** It is *specified* to refuse such input:
- DD-47: "repeated keys in one interpretation are refused".
- C6 answers `{kind:'ignored', reason:'malformed_evidence'}`.
- DD-12: a decision ID is a hash of salt, subject and position.

It is **not built**: there is no `src/app/ingest.ts`, and no `malformed` in `src` apart from an unrelated
`ports/feat002.ts` comment. Nothing in the engine refuses, throws on or merges repeated keys. The store kernel throws
`'a decision ID is repeated within one commit (DD-47)'` when a commit carries the same `decisionId` twice. Whether two
same-subject proposals would reach that guard depends on the unbuilt ID derivation; per DD-12 they would hash
identically at position 0.

**Status:** answered.

**Citations**
- `decide.ts:75-89`: `unitsOf`. `decide.ts:111-125`: the `decided` set and the `now` filter. `decide.ts:490-503`: `refineUnit`. `decide.ts:516`: the subject. `decide.ts:975`: `claimKind`.
- `replay.ts:43,47-57`: the unit lookup and fallback. `types.ts:265-270`: what the context records.
- `owner.ts:68-70,112-114`: rank ties.
- `src/store/kernel.ts:200-201`: the guard.
- Design: `FEAT-001-design-08_HANDOFF.md:628-654` (C6), `:299-304` (DD-12 ID). `FEAT-001-design-04_DECISIONS.md:176` (DD-47).
- Tests: none. Census: zero `decide`/`displace` test inputs with a repeated kind, or equal rank, in one interpretation.

**Observed (probe P10).**
- Two `received` claims (10000, then 4000) gave two proposals keyed `0:received`: `R9.auto`, then `R9.ask`
  (`another_payment_email`). Replay gave `auto/R9.auto` for the first and **`auto/R9.same_payment`** for the second,
  whose recorded rule was `R9.ask`. The replay promise fails.
- In the reversed claim order: `R9.ask` (`partial`, 4000), then `R9.auto` (10000).
- `[returned, failed]` gave `0:returned` `R6.failed.reopen`, then `0:failed` `R6.already_ended`.

**Reach:** derived for decide's keying and replay's choice. C6 refusal: specified, not built (excluded from built).

---

## P11: Do any existing tests decide claims of equal kind rank, or several collection members, in a fixed supply order that a canonical order would change?

**Answer.** None found.

- **Census.** Every input given to `decide` and `displace` in the engine tests was logged. None has two claims of the
  same kind or the same rank in one interpretation. None has more than one reported failure. The multi-member cases
  found:
  - `allocs: att-s x2`, in four cycle 9 and 12 tests, one allocation live;
  - `overlays: p-1 x2`, in one cycle 10 test.
- **Permutations.** The whole engine suite (417 tests) passes unchanged under each of these orders, applied to every
  supplied collection at `decide`, `displace`, `cycleFacts`, `combineFacts`, `applyChanges`, `replay` and
  `resolveOwner`:
  1. reversal;
  2. rotate-left by one;
  3. rotate-right by one.

  The supplied collections are: bindings, bills, occurrences, host payments, cycles, attempts, allocations, overlays,
  pending, reported failures, email-fact rows, events, interpretations, claims, and each claim's amounts and
  identifiers. Together these orders put every member of a collection of up to three members in first and last
  position at least once. Tests that pin order-independence explicitly: `reviewCycle17.test.ts:93,137-149`.

**Status:** answered.

**Reach**
- Enumerated for equal-rank or same-kind claims in `decide` and `displace` test inputs (zero).
- Observed (three permutations) for collection order.
- Unresolved for collections of four or more members where several satisfy a positional predicate.
- Unresolved for direct-call tests of internal helpers not routed through the hooked entry points, such as
  `matchAmount` in `matching.test.ts`, which takes no collection that is read positionally.

**What would settle the residue:** a census of positional reads with several satisfying members, or a run under a
canonical order once one is defined.

---

## Questions the set did not ask

1. **Two rules give an ended payment's cycle, and they can disagree.** `occurrenceOfAttempt` uses supply order and the
   last element. `cycleFacts` uses the latest reversal, then the id. Which governs the watch period
   (`watchEnds`), a correction's occurrence, a credit's occurrence and a notice's `ended` occurrence? Prompted by
   `relate.ts:94-98` against `combine.ts:293-298`; observed in `zzProbe2`.
2. **Rows left on a lineage-replaced key are read by nothing.** No combined reader sees the replaced key: `combinedOf`
   needs the key in the host read (`combine.ts:272-277,385-388`). What happens to the add-back of a failed payment
   whose last-holding allocation stays there when the balance assertion moves (P01/P02 probe)? Also prompted by
   `displace.ts:60` against `state.ts:184-198`.
3. **Suspension interacts with ended and withdrawn rows.** A last-holding allocation that is suspended hides the
   payment's row on every key, even when reversed (`combine.ts:300`). `needsPlacing` ignores `reversedAt` and
   `mergedAt` on suspended allocations (`combine.ts:367-368`). When can an allocation be both suspended and reversed?
   The engine's correction path reverses suspended allocations (`decide.ts:324-326`).
4. **Lineage onto a successor that already has state.** `move_cycle_state` overwrites only the fields the source
   defines and never clears the target's own (`state.ts:187-192`). What if several stored cycles name the same
   successor, or one key appears in several occurrences' `replaces`? The first in host order wins (`displace.ts:59`).
   Each move then overwrites the previous one's fields.
5. **The `put_overlay` change does not say what it replaces.** The `Change` carries no removal of superseded overlays and
   no copied amount or date (`types.ts:200-208` against `state.ts:200-217`). Must S6 repeat both? Not built.
6. **Same-subject proposals reach the store.** If C6 is not in front of `decide`, do two same-subject proposals derive
   the same decision ID and so throw at `kernel.ts:201`? What does the caller of `decide` and the store do then? Both
   are unbuilt.
7. **Where the reported-failure test takes its end date.** It uses the failure's `effectiveDate` as its end
   (`owner.ts:477`). The entry path uses `entryEnded`, which may return `undefined` and so `failed_after`
   (`owner.ts:334-339,505-509`). Is the failure's effective date the intended "ended on" in both?
8. **Credit fall-through on a winner with no allocation.** When the credit's winning attempt has no allocation, the
   function falls through to entries instead of the next attempt (`owner.ts:711-714`). The same holds for
   `resolveCorrection` `link: one`, which returns `null` with no allocation (`owner.ts:671-672`), and for
   `resolveScheduled` `known` and `ended` (`owner.ts:567,586`).
9. **Duplicate IDs and keys in supplied records.** Two `CycleState` records for one occurrence: reads take the first;
   `updateCycle` updates the first (`state.ts:76-77`). Two attempts with one id: `attemptsById` is last-wins
   (`combine.ts:283`) while `find` is first-wins (`decide.ts:307`). Two host occurrences with one key: `findOccurrence`
   takes the first. Can a supplied state contain these?
10. **Replay stores the claim's kind but not the claim.** For proposals produced after a units-gained re-resolution
    (`decide.ts:126-133`), does `unitsOf` at replay give the same unit set when two units of the event share a kind?
    Related to P10, but for the `left` pass.
