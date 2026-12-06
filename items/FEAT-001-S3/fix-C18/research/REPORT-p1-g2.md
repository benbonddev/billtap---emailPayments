
# REPORT: Group 2, choosing an attempt's occurrence (M07, M08, M09)

Revision read: `/home/claude/billtap---emailpayments-src/src` and `/context` at `f91b06bc17197723cd85dcfa5470a7666c38262e` (confirmed with `git log -1`). The roots were only read; `git status` is clean.

Reproductions ran only in a disposable copy at `/tmp/m07/repo` (tracked files minus `items/` and `history/`, then `npm ci` and `npx jest <file>`). I added two scratch test files there, `src/engine/__tests__/m07repro.test.ts` and `m07enum.test.ts`, built on the `fixturesA.ts` helpers. They do not exist in the roots. I did not run `npm run typecheck`. Raw outputs: `/tmp/m07/out.txt`, `/tmp/m07/out2.txt`, `/tmp/m07/enum.txt`.

Claim vocabulary: specified = `context/` defines it; built = the code at this revision contains and exercises it; available = something outside `src/engine` can reach it.

Available, in general: nothing in `src/` outside `src/engine` and `src/store` calls the engine. There is no `src/index.ts` and no S6 app layer, and `src/app/types.ts` holds types only. So "available" below means "reachable by a caller that supplies `DecideInput` or `DisplaceInput`". That caller is not in the repository, and how it orders `allocations` is unresolved.

---

## M07 (J): every site that decides an attempt's allocation or occurrence

### Searches used
1. `grep -rn "occurrenceOfAttempt|lastHeld|reversedAt|mergedAt|suspendedAt" src` (tests included).
2. `grep -rn "allocations|Allocation|allocation" src --include=*.ts`. Files: `engine/{relate,combine,decide,owner,displace,state,replay,types,index}.ts`, `records/records.ts`, `store/{kernel,effects}.ts`, `testing/storeSuite.ts`.
3. `grep -rn "\.occurrence\b|correctionFacts|unclose|occurrenceOf" src/engine`.
4. `grep -rn "env.now|now.device|input.now"`, `grep -rn "mergedAt"`, `grep -rn "cycleRevisions|attemptRevision|hostFingerprints"`.
5. Full reads: `relate.ts`, `combine.ts`, `displace.ts`, `state.ts`, `replay.ts`, `records.ts`, `store/effects.ts`, `owner.ts` 120-740, `decide.ts` 1-1007.

### Enumerated deciding sites
(`O`/`N` = Oct/Nov cycle. "live" = no `reversedAt`, `suspendedAt` or `mergedAt`.)

| # | Site | Inputs | Ordering rule for several allocations | Tie-break | Zero | One | Several |
|---|---|---|---|---|---|---|---|
| S1 | `relate.ts:94-98` `occurrenceOfAttempt` | `state.allocations` filtered by `attemptId` | first live element in **array order** (`:96`); else the **last element in array order** (`:97`) | none; no timestamp or id is read | `undefined` | its occurrence, whatever its state | first live by position, else last by position |
| S2 | `combine.ts:293-297` `lastHeld` (used by `:304` `oneRow`, `:305-307`, `:322`) | all `state.allocations` grouped by `attemptId` | rank is `'￿'` when neither `reversedAt` nor `mergedAt` is set (`:296`), else `reversedAt ?? mergedAt` as text; highest wins | equal rank: greater `id`, string `>` (`:297`) | no entry | that allocation | highest rank; **array order is not read** |
| S3 | `combine.ts:299-327` row placement | `a.occurrence === key`, `suspendedAt === undefined` (`:300`), attempt lifecycle and source | withdrawn, failed, cancelled: one row, only on the `lastHeld` cycle (`:304, :306, :322`). Scheduled: sums every live allocation (`:309-311`). Accepted: one row per non-reversed allocation, except merged with no `linkedPaymentId` (`:317`) | ended: S2's | no row | per lifecycle | accepted: a row on each such cycle; ended: one row |
| S4 | `combine.ts:366-376` `needsPlacing` | allocations with `suspendedAt`, same bill, `occurrence !== key`, attempt `accepted` (`:371`) | none | none | none | one entry on each other open cycle | one per suspended allocation |
| S5 | `displace.ts:37, :60-61, :75-84` | live and `occurrence === cs.occurrence` | sorted by `id` (`:61`), grouped per attempt (`:75`) | `id` | no picker | one `suspend_allocation` | one picker per attempt, all its live allocations on that cycle suspended (`:79`), amount = their sum (`:84`) |
| S6 | `decide.ts:324-326` `correctionChanges` | `state.allocations` | every allocation of the attempt with `reversedAt === undefined` is reversed, suspended and merged ones included | none | nothing | it | all, same `at` (`env.now.device`) |
| S7 | `decide.ts:840-842` (reschedule) | same filter as S6 | same | none | nothing | it | all |
| S8 | `decide.ts:844` `oldOcc` | calls S1 | S1 | S1 | `undefined`: no `end_hold` | S1 | S1 |
| S9 | `owner.ts:395` "counted on no cycle" | `some(x => x.attemptId === a.id && x.reversedAt === undefined)` | none | none | true: the receipt places the attempt (`:396-404`) | non-reversed (live, suspended or merged): not placed | any non-reversed: not placed |
| S10 | `owner.ts:362-365` `withoutPayment` | removes all of an attempt's allocations, any state | none | none | no-op | removed | all removed |
| S11 | `decide.ts:306-312` `pairOf(state, attemptId, occurrence)` | the occurrence passed in (always `res.occurrence`, `:318`) plus `cycleFacts(occurrence)` rows | the `emailHeldByBilltap` map of that one cycle | n/a | `undefined` | depends on whether S3 gave the attempt a row there | same |
| S12 | `state.ts:134-135` `reallocate`, emitted by `displace.ts:66` | the cycle's live allocations only | re-keys only S5-live ones; reversed, suspended and merged allocations of the displaced cycle keep the old key | n/a | n/a | n/a | n/a |
| S13 | `store/effects.ts:112, :115-117, :133-137` | an attempt change raises every occurrence of all its allocations (any state); an allocation change raises both sides' occurrence; a decision with result applied/held/resolved_by_user raises its `occurrence` | set union, no order | n/a | n/a | n/a | n/a |

Callers that inherit S1's choice (not independent deciders):
- `relate.ts:102` `watchEnds`, which feeds `owner.ts:621` and `:710`.
- `owner.ts:406` (receipt at a known attempt), `:429` (withdrawn), `:450` (`laterCycle`), `:567` (ended scheduled), `:586` (known scheduled), `:645` (watch of a payment that went out), `:671` (single linked correction), `:712` (credit).
- `owner.ts:680`: several linked attempts give a de-duplicated set, and `first = occurrences[0]` (`:681`) is S1 of the first linked attempt in `billAttempts` order.

Other sites that decide "which payments are on this cycle" through S3 rows instead of S1: `owner.ts:225` `holdsPayment`, `owner.ts:358` `heldPayment`, `decide.ts:648` `acceptedOn`, `decide.ts:429-430` and `:438`.

One attempt-ordering site that is not allocation based: `owner.ts:381-384` `billAttempts` sorts by `effectiveDate`, then `id`. Every `.find` over it (`:424, :437-438, :459, :564-565, :582`) takes the first attempt in that order.

Reach: enumerated for the searches above (every non-test reference to `reversedAt`, `mergedAt`, `suspendedAt`, `allocations` and `occurrenceOfAttempt` is in the table or the inherits list). Unresolved for anything outside `src/`.

### Comparison across sites by input combination
Single attempt, allocations on two cycles O and N. This is **enumerated** by `m07enum.test.ts`. Population: states {live, reversed at T1, reversed at T2 (T2 later), suspended, merged, reversed+merged}; 0 allocations; 1 allocation (on O or N, each state); 2 allocations (one per cycle, all 36 state pairs, ids `al-1` on O and `al-2` on N, both array orders); lifecycles accepted (unlinked and linked), failed, withdrawn. That is 340 combinations.

| Input combination | S1 | S2/S3 row cycle | S6/S7 reverses | S9 has-non-reversed | S5 live | Agree? |
|---|---|---|---|---|---|---|
| zero allocations | `undefined` | no row | nothing | false (placed by receipt) | none | yes |
| one live | its cycle | row there | it | true | it | yes |
| one reversed | its cycle | ended: row there; accepted: none | nothing | false | none | S1 names a cycle where an accepted attempt has no row |
| one suspended | its cycle | no row on it (`:300`); accepted: `needsPlacing` on the other open cycles | it | **true** | none | S1 names the displaced cycle, S3 shows the payment nowhere, S6 reverses it |
| one merged, unlinked | its cycle | no row (`:317`) | it | true | none | S1 names a cycle with no row |
| one merged, linked | its cycle | accepted: row there | it | true | none | S5 "not live", S3 "counts" |
| two reversed, N later, order [O,N] | N | ended: N | nothing | false | none | yes |
| two reversed, N later, order [N,O] | **O** | ended: **N** | nothing | false | none | **no**: S1 follows position |
| two reversed, O later, order [O,N] | N | ended: **O** | nothing | false | none | **no** |
| two reversed, O later, order [N,O] | O | ended: O | nothing | false | none | yes |
| two reversed, same instant | last in array | ended: greater `id` (N) | nothing | false | none | agree only when position and id order coincide |
| live + reversed (either order) | the live one | accepted: row on the live cycle | the live one | true | the live one | yes |
| live + suspended | the live one | accepted: row on the live cycle plus `needsPlacing` | both | true | the live one | partial: S6 reverses both, S5 suspends only the live one |
| suspended + reversed | last in array, even when it is the reversed one | accepted: `needsPlacing` only | the suspended one | true | none | S1 can name the reversed allocation's cycle while a suspended one exists |
| live + live (no engine path read produces it; reachable as data) | first in array | accepted: a row on each; ended: greater `id` | both | true | both | S1 and S3 can disagree for ended attempts |

Counts: S1 differs between the two array orders in 26 of the 36 two-allocation state pairs for each of the four lifecycle groups (104 differing cases). S2/S3's row cycle differs between orders in 0 cases (ids fixed at `al-1` = O, `al-2` = N). In 42 of the 340 combinations S1 names a cycle that is not among those carrying the attempt's row, counting only cases where a row exists (failed 17, withdrawn 17, accepted-and-linked 8).

### Reproduction 1: ended attempt, two reversed allocations
Setup (`m07repro.test.ts`, "repro A"): bill with open occurrences O = `bill-A@2026-10-15` and N = `bill-A@2026-11-15`. Attempt `att-1`: reported, 10000, effective Nov 10, lifecycle `failed`, `endedOn` Nov 25, confirmation `CN-1`, schedule `SCH-1`. Allocation on O reversed `2026-11-05T15:00Z`; allocation on N reversed `2026-11-25T15:00Z`.

| Array order | S1 | S3 row on | Claim read | Recorded `occurrence` | Outcome, rule | Owner | Other |
|---|---|---|---|---|---|---|---|
| [O, N] | N | N | failure notice naming `CN-1` | **N** | ignore `R6.already_ended` | `existing_attempt att-1` | `attach_evidence` |
| [N, O] | **O** | N | same | **O** | same | same | same |
| [O, N] | N | N | receipt naming `CN-1` | **N** | ask `R9.ask`, relation `failed_after` | `existing_attempt` | card `receipt_after_return`, `occurrences [N]` |
| [N, O] | O | N | same | **O** | same | same | card `occurrences [O]` |
| [O, N] | N | N | scheduled notice naming `SCH-1` | N | ignore `R8.same_payment` | `existing_attempt` | `attach_evidence` |
| [N, O] | O | N | same | O | same | same | same |

Other variants run:
- Ids swapped (O carries `al-2`): same as above, so position decides, not id.
- Same reversal instant: S1 by position; row on N (greater id) in both orders.
- Reversal order inverted (N reversed first, O later), array [O,N]: S1 = N, S3 row on **O**, decision `occurrence` N.

`correctionFacts` and `unclose` are not reached by these claims: the attempt is already ended, so `R6.already_ended` fires first. S6 finds no non-reversed allocation and emits no reversal.

### Reproduction 1b: the occurrence changes which payment a notice is tied to
Same data. The claim is a failure notice with no number, 10000, dated Nov 5 ("repro A2"). The attempt matches by amount and watch period (`owner.ts:643-649`), and the watch end reads S1 (`owner.ts:645` -> `relate.ts:106-116`).

| Array order | S1 | link | recorded `occurrence` | outcome | owner | effects |
|---|---|---|---|---|---|---|
| [O, N] | N | `one` (attempt tied) | N | ignore `R6.already_ended` | `existing_attempt att-1` | none |
| [N, O] | O | `none` | N (home cycle) | **alert `R6.open.alert`** | `owner` (binding + N) | `payment_failed@N` |

Mechanism: with key O the watch end is the later of the next window opening and mark+14, capped at mark+35 (`relate.ts:112-115`). With key N there is no next occurrence, so the cap applies (`:109-110`). A Nov 5 notice is outside the first window and inside the second. Dated Oct 20, both orders tie it to the attempt (occurrence N versus O).

### Reproduction 2: live attempt whose only allocation is suspended by a schedule change
Setup ("repro B"): attempt on O with one live allocation `al-1`. `displace()` runs with a watch read that lacks O and has no `replaces`; `today` Oct 1, `now` `2026-10-02T12:00Z`. It emits `suspend_allocation al-1`, `end_hold O`, `set_displaced O` and a `displaced_payment` picker. I applied those changes with `applyChanges` and set the host read to {N}. Then one claim naming `CN-1` / `SCH-1` is read at Oct 20. Variants: attempt accepted/reported or scheduled/scheduled; O's CycleState with `closedBy nothing_due, closedAsOf 2026-10-01` or without.

State after displace:

| Item | accepted/reported | scheduled/scheduled |
|---|---|---|
| S1 | O (displaced, no longer in the host read) | O |
| S3 rows | none on O or N | none |
| S4 `needsPlacing` | N lists `att-1` | none (lifecycle not accepted) |
| S6 reverse set | `al-1` | `al-1` |
| S9 | true (not placed) | true |
| `combinedOf(O, state)` | `undefined` | `undefined` |

Decisions:

| Claim | O closed? | Recorded occurrence, outcome, rule | `correctionFacts` receives (`res.occurrence` = O) | `unclose` receives | Other |
|---|---|---|---|---|---|
| failure notice, accepted | no | O, alert `R6.open.alert` | `cycle open`, `coverage uncovered`, `target accepted` (`isClosed(O)` false because `combinedOf` is undefined) | not called | `set_attempt_status`, `reverse_allocation al-1` |
| failure notice, accepted | yes | O, **reopen `R6.failed.reopen`** | `cycle closed`, `uncovered` | called with **O**: `clear_closure O`, `set_balance_assertion O` (0, as of Oct 1) | N untouched; `payment_reopened@O` |
| failure notice, scheduled | no / yes | O, alert / reopen | `target scheduled_or_assumed` | as above | as above |
| receipt naming `CN-1`, accepted | either | O, auto `R9.same_payment` | n/a | n/a | `attach_evidence` only |
| receipt naming `CN-1`, scheduled | either | O, ask `R9.ask` (`confirms_scheduled`), card `another_payment_email`, `occurrences [O]` | n/a | n/a | not placed: S9 counts the suspended allocation (pinned by `reviewCycle12.test.ts:28-36`) |
| scheduled notice with another date, scheduled attempt | either | **N**, pending `R8.pending`, owner `owner` | n/a | n/a | `reschedule_attempt`, `reverse_allocation al-1`, `allocate N`, `set_hold N`. The occurrence comes from `newPaymentCycle`, not S1; S8's `oldOcc` = O finds no hold to end |

### Surprises and contradictions (M07)
- Two comments describe one idea and the code implements two. `combine.ts:288-292` says "the allocation that last held it ... the one reversed last". `relate.ts:93` says "its live allocation, else its latest one". "Latest" is implemented as array position.
- In S2 a **suspended** allocation (no `reversedAt`, no `mergedAt`) gets the top rank `'￿'` (`combine.ts:296`), the same as a live one. An ended attempt with a suspended allocation therefore has its "last held" on the suspended cycle and then shows no row anywhere (`:300`).
- S6 and S7 reverse suspended and merged allocations as well as live ones, so an allocation can carry both `mergedAt` and `reversedAt`. S2 then ranks by `reversedAt ?? mergedAt` (`:296`). That combination is pinned at `combined.test.ts:228`.
- Disconfirming checks: S3 row placement did not depend on array order in any of the 340 combinations. S1 equals the S3 row cycle whenever at most one allocation is non-reversed and, for two reversed ones, array order matches reversal order (the order every existing test uses).
- No test references `occurrenceOfAttempt`, supplies two ended allocations in non-history array order, or uses equal `reversedAt` values. S2 is pinned at `reviewCycle16.test.ts:134-149` (array order = reversal order, ids `al-1` < `al-2`). `reviewCycle15.test.ts:68-84` pins two allocations on one cycle.
- Spec versus code: the data spec lists `Allocation` as `id, attemptId, cycleId, amount, reversedAt?` (`context/specs/BillTap-Email-Payment-Detection/04-Data-privacy-and-compliance.md:123-126`). `suspendedAt` and `mergedAt` exist in `records.ts:124-125` and nowhere in `context/`.

Coverage line (M07): read `src/engine/{relate,combine,decide,owner,displace,state,replay,types}.ts`, `src/records/records.ts`, `src/store/{effects.ts,kernel.ts 340-540,port.ts,memory.ts}`, and tests `fixturesA`, `reviewCycle12`, `reviewCycle15`, `reviewCycle16`, `displace`. Searches as listed above. Reproduced under `/tmp/m07/repo`. Not read: the M04 mission set (not in my group) and the S3 design notes the code comments cite (A25, A26, A29, A30, DD-09; not in `context/`).

---

## M08 (A): where the chosen occurrence goes

"Final consumer" for the engine's output is the `DecisionProposal` (decision record, changes, effects, cards, stored `inputs`). Nothing after the engine turns a proposal into records (no S6). So the proposal is built; reachability from a store writer is unresolved.

### Path in order
1. `occurrenceOfAttempt` (`relate.ts:94`) returns a key or `undefined`.
2. Callers turn it into `CandidateResolution.occurrence`: `owner.ts:406-416`, `:429-431`, `:450-452`, `:567-569`, `:586-588`, `:671-673`, `:712-713`; several-linked `:679-687`. When it returns `undefined`:
   - `:406` and `:429` fall back to `homeCycle(...)`.
   - `:450` passes `undefined` to `laterCycle`, which returns null (`:244`).
   - `:567` and `:586` fall through to later branches (entries, `newPaymentCycle`).
   - `:671` returns null (no resolution).
   - `:680` drops it from the set.
   - `:712` falls through to entries and `homeCycle`.
3. `decide.ts:184, :221-224` `occurrenceForUnit` uses `res.occurrence`, except past-due claims, which use `pastDueCycle`.

### Consumers
| Consumer | `path:line` | What reads the occurrence | Value-dependent branch |
|---|---|---|---|
| Recorded decision occurrence | `decide.ts:513-518` | `occurrence: owner.kind === 'none' ? null : occurrence` | stored `Decision.occurrence`. A money result raises that cycle's revision (`store/effects.ts:133-137`, `kernel.ts:495-503`). If no CycleState exists for it the commit throws (`kernel.ts:511-512`) |
| Owner record | `decide.ts:554-565`, `owner.ts:151-153` | `existing_attempt` carries `attemptId` only; `owner` carries the occurrence | an `existing_attempt` owner hides the occurrence choice; it shows only in `Decision.occurrence` and in cards |
| Common facts | `decide.ts:185-196`, `:155-159` | `isUncertain(bill, occurrence)` reads `occ?.uncertain` | `uncertain` feeds every rule; for a displaced O absent from the host, `occ` is undefined and `uncertain` is false |
| Received facts | `decide.ts:248-261` | `occ` (deferred, cancelling, `notOpen`), `matchAmount(..., res.occurrence)` (`relate.ts:161-183`) | `uncertain`, `match` |
| Scheduled facts | `decide.ts:275` | `holdMoney(..., res.occurrence)` | `money` |
| Correction facts | `decide.ts:419-441` | `isClosed(res.occurrence)` (`:413-417`), `combinedOf(res.occurrence, after).settled` (`:430`), `balanceAsOf` and `undatedStatementClosure` (`:433-435`), `entryEnded(cycleFacts(res.occurrence))` (`:438`) | `cycle`, `coverage`, `dateKnown`, `ended`, which choose `R6.failed.reopen`, `R6.failed.correct`, `R6.open.alert`, `R6.date_unknown`, `R6.already_ended` (`rules.ts:94-111, :140`) |
| Pair of the attempt | `decide.ts:306-318` `pairOf` | `findOccurrence(occurrence)`, then `emailHeldByBilltap(cycleFacts(occurrence)).get(attemptId)` | the `linkedPaymentId` on the attempt and the `put_overlay` on the user's entry (`:323, :327-331`) exist only if the attempt has a row on that cycle |
| Input to `unclose` (statement closure as balance) | `decide.ts:429` -> `:398-401, :635-645` | `cycleOf(state, key)?.closedBy` | `clear_closure` and maybe `set_balance_assertion` emitted **on that key** |
| `unclose` for a reopen | `decide.ts:956` | `res.occurrence` | same |
| Hold end | `decide.ts:731, :752, :845, :904, :927, :957` via `endHold` (`:477-480`) | cycle has `holdEndsAt` or `backupReminderAt` | `end_hold` only when that cycle holds one; S8's `oldOcc` |
| Allocation | `decide.ts:727-729, :747-750, :847, :859` | `allocate` takes `res.occurrence` (placement), not S1 | the new allocation's cycle comes from `assignReceipt` or `newPaymentCycle` |
| Variable settlement | `decide.ts:699-708, :730, :751` | `matchAmount`, `cycleOf(res.occurrence)` | `set_settled_amount` only for a varies bill with no expected, settled or balance on that cycle |
| Monitoring effects | `decide.ts:733, :741, :757, :864, :960` | `res.occurrence` | effect's `occurrence` field |
| Cards | `decide.ts:609, :618, :754, :767, :776-778` | `occurrences: [occ ?? res.occurrence]` etc. | card `occurrences`; `which_payment_failed` lists `acceptedOn(state, occ)` (`:611, :648-650`) when no attempt is tied |
| Later claims of the same email | `decide.ts:123-124`, `state.ts:122-135` | `applyChanges` appends allocations | the next claim's S1 reads the state after earlier changes; a new allocation sits at the array end |
| Replay | `decide.ts:991-1002`, `replay.ts:24-61` | `contextOf` stores `allocations: inBills(state.allocations)` (a filter; order kept) | replay re-runs S1 on the stored array order, so the replayed `occurrence` equals the recorded one for the stored order. It does not protect against two stores holding the same records in different order |
| Combined view rows | `combine.ts:293-327` | S2/S3, never S1 | feeds `matchAmount`, `isClosed`, coverage, `acceptedOn`, `heldPayment`, `holdsPayment` |
| Revision stamps | `store/effects.ts:108-117, :133-137`; `kernel.ts:477-503` | attempt change raises all its allocations' occurrences; allocation change raises both sides; money decision raises `Decision.occurrence` | attempt and allocation stamps are order independent; the decision's stamp follows S1 |
| Card record `cycleRevisions`, `attemptRevision` | `records.ts:155` | no builder in `src/` (only schema and the store suite) | unresolved |
| Lineage move | `displace.ts:62-70`, `state.ts:184-198` | `reallocate` live allocations, `move_cycle_state` | non-live allocations stay on the old key (S12) |

### State changes on the path (trigger, before -> after, who observes)
- `allocate`: a new allocation appended to the array (`state.ts:122-127`). Observed next by S1 (position), S2 (id and instants), S3.
- `reverse_allocation`: `reversedAt = c.at` (`state.ts:128-130`), trigger `decide.ts:325/841`, `c.at = env.now.device`. The allocation leaves S1's live search and S3/S5 "live".
- `suspend_allocation`: `suspendedAt = c.at` (`state.ts:131-133`), trigger `displace.ts:79`. Observed by S1, S3, S4, S5, S9.
- `reallocate`: `occurrence = c.occurrence` (`state.ts:134-136`), trigger `displace.ts:66`. Observed by S1 and S3.
- `set_displaced` and `move_cycle_state`: `displacedAt` on the cycle (`state.ts:181-198`); observed only at `displace.ts:58`.
- `set_hold`: no state change (`state.ts:170-172`).
- A pure decision returns values only; the engine writes no store.

### Tests that pin value-dependent branches
- Last-held row: `reviewCycle16.test.ts:134-149`. Two allocations on one cycle: `reviewCycle15.test.ts:68-84`.
- Suspended allocation left to the picker: `reviewCycle12.test.ts:28-36`. Combined view with suspended and merged: `combined.test.ts:228, :478-491, :597, :848-849`. Displace: `displace.test.ts:91, :124, :146, :160-200, :276-290`. Merged: `decideCombined.test.ts:30`, `reviewCycle3.test.ts:112`.
- Reversal: `decideCorrections.test.ts:168, :328`; `decideOutcomes.test.ts:680, :702`.
- No test supplies the same ended allocations in another array order, uses equal `reversedAt`, or calls `occurrenceOfAttempt`.

Surprise (M08): `pairOf` and `correctionFacts` read the occurrence from S1, while the combined view that decides whether the attempt has a row there reads S2. A decision can evaluate an attempt against a cycle on which the combined view shows it nowhere (repro B and reproduction 1).

Reach: observed (reproductions) plus enumerated (consumers found by the greps above). Coverage line (M08): read all consumers in `decide.ts` (1-1007), `owner.ts` (120-740), `relate.ts`, `combine.ts`, `displace.ts`, `state.ts`, `replay.ts`, `store/effects.ts`, `store/kernel.ts` 340-540; greps over tests. Not present: S6, card building.

---

## M09 (B): ordering timestamps on allocations

| Field | Type | Writer | Source of the value | Readers that sort or compare | Monotonicity or uniqueness |
|---|---|---|---|---|---|
| `Allocation.reversedAt` | optional `instant`, canonical `...sssZ` (`records.ts:124`; `schema.ts:65-69`) | `reverse_allocation` (`state.ts:128-130`), emitted at `decide.ts:325, :841` | `env.now.device` = `DecideInput.now.device` (`types.ts:87-89`; `decide.ts:61`): the injected device instant, not `now.anchored`. One `decide` call gives the same value to every allocation it reverses, across all its claims (`envOf` is built once, `decide.ts:101`) | `combine.ts:296-297` (text rank; ties by `id`). Presence only: `relate.ts:96`, `combine.ts:303, :317`, `decide.ts:325, :841`, `owner.ts:395`, `displace.ts:37` | none assumed or checked in `src/`. `scripts/check.mjs` bans only ambient clock reads. Equal values arise whenever one decision reverses several allocations; out-of-order values arise if the injected clock steps back |
| `Allocation.suspendedAt` | optional `instant` (`records.ts:125`) | `suspend_allocation` (`state.ts:131-133`), only from `displace.ts:79` | `DisplaceInput.now` (`displace.ts:18`): caller-injected; device versus anchored not stated in the engine; caller not in the repository | presence only: `relate.ts:96`, `combine.ts:300, :368`, `displace.ts:37`. Never ordered. No Change kind clears it | none |
| `Allocation.mergedAt` | optional `instant` (`records.ts:125`) | no writer in `src/`: no Change kind sets it; only tests and `testing/storeSuite.ts:1277` | unresolved (tests use dates between payment and reversal, e.g. `combined.test.ts:228, :243`) | `combine.ts:296` (rank, as stand-in for `reversedAt`); presence: `relate.ts:96`, `combine.ts:303, :317`, `displace.ts:37` | none; `mergedAt` and `reversedAt` are compared as one time axis in the rank |
| `CycleState.displacedAt` | optional `instant` (`records.ts:201`) | `set_displaced` (`state.ts:181-183`), `move_cycle_state` (`:193-197`) | `DisplaceInput.now` | presence only (`displace.ts:58`) | none |
| `PaymentAttempt.effectiveDate` | `civilDate` | `create_attempt` (`state.ts:84-93`), `reschedule_attempt` (`:96-103`) | the email's claim date | `owner.ts:383` (sort), `:420, :446, :459, :583, :637-649`; `combine.ts:311, :318, :323` | none; ties by `id` (`owner.ts:383`) |
| `PaymentAttempt.endedOn` | optional `civilDate` | `set_attempt_status` (`state.ts:114-121`), value `claim.effectiveDate` (`decide.ts:321`) | email date | `owner.ts:419`; `combine.ts:156` | none |
| `PaymentAttempt.noticeSentAt` | optional `instant` | `create_attempt`, `reschedule_attempt` (`state.ts:92, :100`) from `env.observation.sentAt` (`decide.ts:838, :857`) | the observation's `sentAt` (email date; `records.ts:98`) | `owner.ts:579` (`cand.sentAt < a.noticeSentAt`) | none; equal is not "older" |
| `firstShownAt`, `Decision.decidedAt`, `holdEndsAt`, `backupReminderAt` | optional instants | not by the engine (`set_hold` writes nothing, `state.ts:170-172`) | n/a | presence only (`decide.ts:479`, `displace.ts:46`) | n/a |
| Array position and `id` as order | n/a | store lists in key (string) order (`port.ts:35`, `memory.ts:21`). `newId` returns `${installationId}:${kind}:${counter}`, counter unpadded (`port.ts:48`, `kernel.ts:361-363`). Engine ids are `@proposal:local` (`state.ts:11`), to be renamed by S6 to `${decisionId}:${local}` (`state.ts:9`) | n/a | S1 (position); S2 and S5 (`id`) | derived: lexical `id` order is not creation order once the counter passes a digit boundary (`...:10` sorts before `...:9`). The S6 id scheme is not in the repository |

What `context/` says:
- `00-Overview.md:68`: "The same email, rules and stored verdict always give the same result." Line 74: replay uses the stored verdict.
- `02-Detection-and-trust.md:25`: "Record IDs and timestamps come from injected sources, so a replay produces identical records."
- `06-Contracts-and-ownership.md:57`: "Every timestamp on a record comes from an injected clock, so replays and tests produce identical records." Only a run's time budget reads the device clock.
- `06-...md:59` (anchored time): check cutoffs, signature age, settlement, hold ends and stamp freshness use anchored time; skew over 5 minutes is stored. Reversal timestamps are not on that list and are written from the device instant.
- `03-Decisions-and-scheduling.md:21`: each claim keeps three times (effect, sent, observed); "Arrival order never decides what happened to the money." Line 16: a failed payment's allocations "are reversed, not deleted". `04-...md:126`: `reversedAt` is "set when the attempt fails or is cancelled".
- `05-Testing-and-scenarios.md:44`: "The virtual clock only moves forward." This describes the test clock, not a runtime check.
- `CONTRACTS.md:97-99`: `Clock` is device time only; every component receives it injected.
- `context/` says nothing about ordering several allocations of one attempt, the meaning of `suspendedAt` or `mergedAt`, or uniqueness or monotonicity of `reversedAt`. DD-05, DD-09, DD-15, DD-27 are cited in code but not in the supplied `decisions/` files (grep found no entries).

Equal or out-of-order values (observed): equal `reversedAt` makes S2 fall to `id` and S1 to array position (reproduction 1, same instant). Out of order (N reversed before O, array [O,N]) gives an S2 row on O while S1 says N. A `mergedAt` earlier than another allocation's `reversedAt` ranks as an earlier hold (enumeration, e.g. `OCT:merged / NOV:rev1` [O,N]: S1 = N, row = O).

Reach: enumerated for the fields named; derived for the id-order claim; unresolved for the caller's clock source for `suspendedAt` and `displacedAt` and for any `mergedAt` writer.

Coverage line (M09): greps for `reversedAt|mergedAt|suspendedAt|displacedAt|noticeSentAt|firstShownAt|endedOn|decidedAt|holdEndsAt` over `src`; read `records.ts`, `schema.ts`, `core/time.ts`, `core/types.ts`, `core/systemClock.ts`; `context/` greps for clock, anchored, deterministic, replay, injected, allocation, suspend, displace, merge; `context/CONTRACTS.md` 75-100; `decisions/*.md` greps for DD-05, DD-09, DD-15, DD-27, clock.

---

## Cross-mission discoveries
1. `occurrenceOfAttempt` is the only site that reads array position. Every other ordering site reads a timestamp or an id, and a store-listed array is in lexical `id` order, so position is not a stable proxy for event order.
2. A notice's watch-period link to a failed attempt can flip with array order (reproduction 1b): ignore with an existing-attempt owner versus alert with an `owner` binding and a `payment_failed` effect.
3. A suspended allocation is "counted" by S6, S7, S9 and S2's rank, and "not live" by S1's live test, S3 and S5.
4. `mergedAt` has no writer; everything around it is exercised only by hand-built test states.
5. For an `existing_attempt` owner, `Decision.occurrence` is the only record of the occurrence choice. `pairOf` and `correctionFacts` act on it without checking that the combined view gives the attempt a row there.

## Partial or `trail cold`
None are cold. Open items, each with what would settle it:
- How a caller orders `DecideInput.allocations`, and which id scheme production allocations use: the S6 layer's code or a stated contract.
- Whether `DisplaceInput.now` (so `suspendedAt`, `displacedAt`) is the device or the anchored instant: the caller of `displace`.
- Who writes `mergedAt`: not in `src/`; the S3 notes (DD-27) would say.
- How a `displaced_payment` `pick` resolves the suspended allocation: no handler in `src/`.
- I did not see M04, so "every combination M04-style histories can produce" is covered by my own enumeration, not M04's list.
