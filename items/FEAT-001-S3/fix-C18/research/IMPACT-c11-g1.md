# Research report: dispatch 177-plan2-c11-g1 (M01–M04)

## Basis

- Source read: `/home/claude/ep-src` at `baa5d7c9a2d40520cb320217923307745d285579`; `git status --porcelain` empty at the end. Paths below are relative to `src/`.
- Runs, on a disposable copy `/tmp/g1-177/app`: `npm ci --ignore-scripts`; `npx jest src/engine` (27 suites, 801 tests pass); probe files `src/zz_probe/{m03,m04,extra}.test.ts` in that copy.
- **observed** = a probe printed it. **derived** = read from source. **enumerated** = all members of a finite set found by search.
- Dates written `MM-DD` are 2026.

## Shared: which state shapes can be produced

"Producible" means by changes that `decide`/`displace` emit and `applyChanges` applies (`engine/state.ts:86-227`). The record schema accepts more (`records/records.ts:112-125`), and the host/store layer that would persist records does not exist here (`src/app/` has only `types.ts`). So "no engine writer" is not proof that no such record can ever exist.

| Shape | Producible? | By what |
|---|---|---|
| S1 | yes | `engine/decide.ts:872-877` (Auto receipt); `978-985` then upgrade `848` |
| S2, S3 | yes | `decide.ts:392-399`: `set_attempt_status` plus `reverse_allocation` of every un-reversed allocation |
| S4 | yes (observed for one occurrence; several occurrences derived) | Two `scheduled` claims in one email reschedule one attempt twice (`decide.ts:960-975`): both old allocations get the same `now.device`; the second allocates nothing when it has no single cycle; a later failure then has nothing left to reverse |
| S5 | yes (observed) | A reschedule in one call, failure in a later call |
| S6 `suspendedAt` | yes (observed) | `displace` suspends (`engine/displace.ts:98`), a later failure reverses; both marks stay |
| S6 `mergedAt` | no engine writer (enumerated search of non-test `src/`) | schema and readers only |
| S7 "no allocation" | no engine path | every `create_attempt` comes with `allocate`; no change removes allocations |
| S7 "none with `reversedAt`" | no engine path | an ended attempt has all allocations reversed (`decide.ts:397-399`); `displace` suspends only live ones |
| S8 | yes: live with one live allocation; live suspended (`displace`); live with all reversed (unplaced reschedule, observed); failed; cancelled. Each may carry older reversed allocations | A receipt upgrade changes `source` to `reported` (`decide.ts:848`), so `scheduled` source with `accepted` is never written |
| S9 | no engine writer of `lifecycle: 'withdrawn'` or `withdrawnBy` | the marks a withdrawal leaves are not defined by any code |
| S10 | yes | `decide.ts:864-866` |
| S11 | yes, always with `failedOn` | `decide.ts:400-405`, `411-414` |
| Overlay `amountCents` / `effectiveDate` | no engine writer; only carried over (`state.ts:208-216`) | |
| S12 explicit `linkedPaymentId` | only on an ended attempt: the sole writer is `set_attempt_status` (`state.ts:116-121`), and the same proposal writes a failed overlay on that entry (`decide.ts:396-405`) | So "linked, neither half ended" and "linked, one half ended" have no engine writer |
| S12 no link; S13 | yes | host entries are host data; attempts as above |

---

## M01 · Path from a correction claim to `resolveCorrection`'s return

### Entry and path

1. Entry points: `decide` (`engine/decide.ts:168`), `resolveOwner` (`engine/owner.ts:114`), `replay`/`replayProposal` (`engine/replay.ts:26,32`). Search of non-test `src/` and `scripts/` found no caller of these outside `engine/`.
2. `decide` refuses malformed events (`decide.ts:169`), canonicalizes all collections (`171`, `engine/canonical.ts:110-122`), then calls `resolveEvent` twice: at `176-177` on the starting state (only to order units) and at `192` on the current state (the "selection state", cached per event).
3. `resolveEvent` (`owner.ts:132-142`) → `candidatesOf` (`77-102`) → `resolveCandidate` (`156-165`) → `resolveCandidateFor` (`168-176`) → `resolveCorrection` (`624-709`) for `failed|returned|cancelled`.
4. `resolveCandidate` resolves only the **primary** claim (lowest `KIND_RANK`, `109-111`; `claimOrder.ts:4-6`). A correction beside a statement or past due is resolved by `refineUnit` (`decide.ts:563-576`) on the current state.

### Reads before `resolveCorrection`

| # | Where | Record: fields | Predicate | Use |
|---|---|---|---|---|
| a | `owner.ts:85-87` | binding: `bindingId, revision, current, status` | exact revision, else current; status `active` or `broken` | candidate membership |
| b | `owner.ts:89`, `relate.ts:44-46` | binding: `accountSuffix` | differs from the claims' one biller suffix → out | membership |
| c | `owner.ts:90` | host bill: `billId` | must exist | membership |
| d | `owner.ts:92` | binding: `revision, current` | older or not current | `earlier` flag |
| e | `owner.ts:93-97` | bindings: `bindingId, billId` | other events bound to the same bill | `emailClaims` |

### Reads inside `resolveCorrection`, in order

| # | `owner.ts` | Record: fields | Predicate | Use |
|---|---|---|---|---|
| 1 | `625`, `382-385` | attempts: `billId, effectiveDate, id, lifecycle` | same bill, not `withdrawn` | membership, lifecycle class |
| 2 | `626-627` (earlier only) | attempt `bindingRevision`; then `watchEnds` (all of M02's fields) | revision equal and claim date ≤ watch end (no lower bound) | membership, date bound |
| 3 | `629-631` | attempt `confirmationNumber, scheduleId` | either equals the claim's | identifier test. No amount, date or kind test |
| 4 | `633-634` | attempt `lifecycle` | if any linked one is not failed/cancelled, keep only those | lifecycle class |
| 5 | `637-643` (only if 3 found none) | claim and candidate only | amount = `claimAmount` (`relate.ts:217-222`: `paid`/`scheduled`, else the single usable amount); lookback = date−35; endpoint = `correctionWatchEnd` if not earlier, kind failed/returned and `dateMeaning='payment'`, else `watchEndsFor` | amount, date bound |
| 6 | `649-650` | attempt `lifecycle, source` | "went out" = accepted, or ended with source ≠ scheduled; "never out" = scheduled, or ended with source scheduled | lifecycle class |
| 7 | `652` | attempt `amountCents, confirmationNumber` | equal amount; numbers not both set and different (`relate.ts:149-152`) | amount, identifier |
| 8 | `653`, `644-645` (went out) | allocations (`occurrenceOfAttempt`); attempt `effectiveDate`; M02 fields | mark ≤ claim date ≤ end(key, mark) | date bound |
| 9 | `655-656` (never out) | attempt `effectiveDate` | ≥ date−35 and ≤ date (returned) or date+35 | date bound |
| 10 | `660-661` | attempt `lifecycle` | a cancellation that fits any `scheduled` one keeps only those, and skips entries | lifecycle class |
| 11 | `664-665` (amount known, not earlier) | **all** bill attempts, including withdrawn and ended: `linkedPaymentId` | collected into `pairedTo` | pairing |
| 12 | `666-667` | per host occurrence: `cycleFacts` → `emailHeldByBilltap` (M04) | adds inferred partners | pairing |
| 13 | `668-669`, `320-323` | host payments `paidOn, paymentId, amountCents`; overlays `amountCents, effectiveDate` | entry "as it stands". Failed entries are **not** filtered out | amount, date |
| 14 | `670` | as 13 plus M02 fields | amount equal, `paidOn ≤ date ≤ end`, not in `pairedTo` | amount, date bound, pairing |
| 15 | `676-686` | allocations | exactly one of attempts+entries | returned occurrence and owner |
| 16 | `687-695` | allocations | more than one | options = distinct occurrences |
| 17 | `697` | `cand.earlier` | earlier sender with nothing tied | returns `null` |
| 18 | `699-700` | claims of this email. `namesScheduled` (`278-286`) reads no state. `namesReceived` (`293-301`) → `watchedAt` (`329-332`) → `assignReceipt` (`544-557`: `isOpen` = occurrence `state` + combined settled; `windowOpens`; `receiptCycle` `216-227`: entries, overlays, links, accepted rows, `dueDate`+5), `homeCycle`, `watchEndsFor` | same number, else same amount (and for receipts, date within watch) | same-email relation |
| 19 | `702` | `newPaymentCycle` (`262-271`) else `homeCycle` | | returned occurrence |
| 20 | `706` | `homeCycle` (`254-259`) | latest occurrence whose window opened by the claim date, else the first | returned occurrence |

`state.pending` is read only through `cycleFacts` (pairing exclusions). `state.reportedFailures` is not read on this path.

### Return statements

| Line | Condition | Result |
|---|---|---|
| `680` | one attempt, but it has no allocation | `null` (candidate drops out; observed → `R6.no_owner`) |
| `681` | one attempt | `existing_attempt`, `link: 'one'` |
| `684` | unreachable guard | `null` |
| `685` | one entry | `owner` on the entry's occurrence, `link: 'one'`, `paymentId` |
| `690` | several, none yields an occurrence | `null` |
| `691-695` | several | `candidates`, `link: 'several'`, all `attemptIds`, `paymentIds` |
| `697` | earlier sender, nothing | `null` |
| `703` / `704` | same-email match | `null` if no occurrence / `link: 'same_email'` |
| `707` / `708` | ties to nothing | `null` if no occurrence / `owner` on home cycle, `link: 'none'` |

Branch coverage: went out = rows 6–8; never out = 6, 9, 10; already ended = 4 and 6 (matched as before it ended); entries = 11–14; earlier revision = 2, 5, 17 (no entries); identifier matches use no date bound for the current revision.

### Occurrence keys: every derivation on this path

| For | Rule | Where |
|---|---|---|
| attempt | `lastHeldOf`: live (least `id`), else suspended (least `id`), else latest `reversedAt ?? mergedAt`, then never-suspended, then greatest `id`. Not checked against the host read, so it can name an absent occurrence | `relate.ts:104-106`, `allocation.ts:25-61` |
| host entry | key of the host occurrence that lists it | `owner.ts:666-671` |
| nothing tied / same email | `homeCycle` / `newPaymentCycle` on the claim date | `owner.ts:702,706` |
| receipt date inside `watchedAt` | `assignReceipt`, else `homeCycle` | `owner.ts:330` |
| combined view (a different rule) | accepted rows on **every** live allocation (merged too, if linked); ended/withdrawn only on the last-held one, unless suspended; ended `scheduled`-source attempts never appear | `combine.ts:301-330` |

### State changes and final consumer

`resolveCorrection` changes nothing. Downstream (`decide.ts:492-515` builds facts; rules `rules.ts:75-146` in order: `R5.review`, `R6.no_owner`, `R6.several`, `R6.same_email`, `R6.already_ended`, `R6.date_unknown`, `R6.failed.*`, `R6.cancelled.*`, `R6.open.alert`, `R6.not_contradicted`):

| Outcome | Changes (before → after) | What is emitted |
|---|---|---|
| reopen / correct / alert, `link one` (`decide.ts:387-423, 1116-1124`) | attempt → `failed`/`cancelled` + `endedOn` (+ `linkedPaymentId` if paired); every un-reversed allocation gets `reversedAt`; paired or sole entry gets a failed overlay; reopen lifts a closure (`744-754`); hold ended | `monitoring_event` `payment_reopened` / `payment_corrected` / `payment_failed`; **no card** |
| alert, `link none` | only hold ended | `payment_failed` on the home cycle |
| reconcile (`718-725`) | none | card `which_payment_failed` (`didnt_go_through`, `reject`) listing tied attempts/entries, else the cycle's accepted attempts and entries; `payment_needs_review` |
| review (`726-733`) | none | card `failure_unverified`; `payment_needs_review` |
| `R6.already_ended`, verified (`698-700`) | evidence attached | nothing |
| several bindings (`782-818`) | none | card with bill×occurrence options only; no attempts or payments |

The final observable in this repository is the `DecisionProposal`; nothing renders cards.

### Tests that pin it
`engine/__tests__/`: `decideCorrections.test.ts:251` (identifier, earlier sender); `reviewCycle2.test.ts:96`; `reviewCycle8.test.ts:27` (second notice); `reviewCycle9.test.ts:101` (corrected entry); `reviewCycle18.test.ts:2376` (went-out endpoints and pairs), `:2818` (stored links).

### Disconfirming cases run (observed, `m04`)
Fixture: monthly bill, occurrences due 09-15, 10-15, 11-15; amounts $100; return claim.

| Case | Result |
|---|---|
| entry 10-10 + attempt 10-12, return 10-18 | tied to attempt; attempt failed, linked, entry overlay failed; reopen |
| entry 10-06 + attempt 10-12 | reconcile (both listed) |
| entry on 11-15 cycle, attempt on 10-15, same date | reconcile, two occurrences |
| paired entry 10-05 / attempt 10-10, return **10-07** | nothing tied (`R6.failed.reconcile`): attempt not yet watched, entry excluded as paired |
| paired, claim number `B`, attempt number `A` | nothing tied: same mechanism |
| paired entry 10-14 / attempt 10-10, return **10-27** | nothing tied; alert on the **11-15** cycle, no record changed: attempt's watch ended 10-25, entry's would run to 10-28 |
| entry already failed, attempt accepted | reconcile (failed entry is still a candidate and is not paired) |
| attempt failed **without** link, entry standing, second notice | reconcile |
| second notice after a paired failure | `R6.already_ended` |
| one entry, two attempts / one attempt, two entries | reconcile |
| cancellation with scheduled 10-25, accepted 10-01 and entry 10-13 | tied to the scheduled one only |
| earlier revision, identifier match, 10-25 / 10-26 | tied / no owner (watch end 10-25) |

**Reach:** read table and returns enumerated; cases observed. **Contradiction:** the comment at `owner.ts:618-622` says a paired entry counts once "as that attempt"; line 670 excludes it whether or not that attempt is a candidate.
**Coverage:** `engine/{owner,relate,combine,allocation,decide,state,canonical,claimOrder,rules,facts,types,replay}.ts`; grep of `src/` for the symbols; tests above.
**Surprises:** the three paired-but-nothing-tied cases; entries are matched by their own date while their partner is matched by the attempt's.

---

## M02 · Contract of the window and watch functions

Definitions: `P(o)` = `o.dueDate − L`, `L` = 21 for `monthly`, else `Math.round(0.7 × cycleDays)` (`relate.ts:67-70`; 0.7×45 rounds to 31). `clamp(x)` = `min(max(x, mark+14), mark+35)` (`127-131`). Order of occurrences = `(dueDate, key)` (`49-52`); **canceled occurrences are not skipped**.

| Function | Formula |
|---|---|
| `windowOpens(state, bill, occ): CivilDate` (`80-96`) | `cycle(occ).statementDate` if set (no floor, cap or paid mark). Else `P(occ)`; raised to `M+1` if a previous occurrence exists, its combined view is `settled` and has counted payments, `M` = their latest `paidOn` |
| `watchEndsFor(state, bill?, key?, mark)` (`114-118`) | `mark+35` if `bill` or `key` is undefined, `key` is not in the bill, or there is no next occurrence; else `clamp(windowOpens(next))` |
| `watchEnds(state, attempt)` (`109-111`) | `watchEndsFor(state, hostBill(attempt.billId), occurrenceOfAttempt(attempt.id), attempt.effectiveDate)` |
| `correctionWatchEnd(state, bill?, key?, mark)` (`135-146`) | same `+35` default; else `max(watchEndsFor(…), clamp(max(P(next), paidOn+1 of every counted payment on key)))`. The second term ignores `settled` and `statementDate`. So it is never earlier than `watchEndsFor` |

Missing data: no `CycleState` → no statement date; no allocation → `key` undefined; `combinedOf` undefined (key not in host) → no paid mark.

### Which payments count (the "latest counted payment")
`combineFacts(...).countedPayments` (`combine.ts:104-135`), any amount:
- **Entries:** listed on the occurrence; not overlay-failed, not linked to an ended row on this cycle, not in `openRedacted.paymentsToCheck`. Date = overlay-corrected, else host.
- **Email rows:** `lifecycle accepted`, `source ≠ scheduled`, allocation on this key live (or merged with a link), not held by an entry (M04). Date = `attempt.effectiveDate`.
- Scheduled, withdrawn, ended, suspended and reversed never count. Closures do not remove payments from the list.

### When a cycle is `settled` (`combine.ts:140-181, 236-266`)
1. Closed (`closedRedacted` or `closedBy`) → settled.
2. Else remaining is 0 **and** nothing is flagged, where remaining is, by first available basis:
   - balance assertion: `balance + addBack − counted dated after asOf`; `addBack` = entries and unlinked ended email rows paid ≤ asOf that failed/ended > asOf;
   - `settledAmount`/`expected`: `expected − counted`;
   - otherwise BillTap side − counted email. Reconciled host: `min(owed, remaining + amounts of non-counting or reduced entries)`. Unreconciled: 0 if some entry "still settles", else `owed − counted entries`.
3. "Still settles" (`251-262`): intent `settled`, counts, amount unchanged, and on or before its original date there is no non-counting or reduced entry, no **non-accepted email row**, no withdrawn payment and no **payment needing placing**.

"Needing placing" (`combine.ts:370-380`) = accepted payments suspended on **any other key of the bill**, shown on each `open` occurrence.

### Full transitive field list
- Host bill: `billId, recurrence.frequency, recurrence.cycleDays, occurrences`.
- Occurrence: `key, dueDate, owedCents, remainingCents, reconciled, state, payments[].{paymentId, amountCents, paidOn, intent}`.
- CycleState: `occurrence, statementDate, settledAmount, expected, balanceAssertion{amountCents, statementDate}, closedBy, closedRedacted, openRedacted.paymentsToCheck` (`cycleRevision` is copied but unused).
- Attempt: `id, billId, lifecycle, source, effectiveDate, endedOn, linkedPaymentId, withdrawnBy`.
- Allocation: `id, attemptId, billId, occurrence, amountCents, reversedAt, suspendedAt, mergedAt`.
- Overlay: `paymentId, status, amountCents, effectiveDate, failedOn` (order by `id`).
- Pending manual payment: `occurrence, state, result.paymentId, countedEmailPayments`.

### Adjacent and other cycles (derived; R and S rows in M03 observed)
A payment on cycle X can move `windowOpens(X+1)`, hence watch ends for marks on X. Cycle X−1 payments move `windowOpens(X)`. Later cycles do not affect X's ends. The exception is needing-placing payments, which reach every other open cycle.

### Callers (enumerated, non-test `src/`)
| Function | Callers |
|---|---|
| `windowOpens` | `relate.ts:117, 138`; `owner.ts:219` (receiptCycle), `257` (homeCycle), `266` (newPaymentCycle), `412` (receipt confirming scheduled), `549, 555` (assignReceipt); export `index.ts:16` |
| `watchEnds` | `owner.ts:627` (correction, earlier), `717` (credit, attempts); export `index.ts:16` |
| `watchEndsFor` | `relate.ts:110`; `owner.ts:331` (watchedAt), `643` (correction endpoint), `733` (credit, entries) |
| `correctionWatchEnd` | `owner.ts:642-643` |

All pass, unmodified, the state their resolver received: starting state (`decide.ts:177`), selection state (`192`), current state (`572`), recorded selection state (`replay.ts:74`), or `canonicalState(input.state)` (`owner.ts:117`). `withoutPayment` states go to `isOpen`/`matchAmount`, not to these four. Tests call them at `reviewCycle18.test.ts:2400-2408` and `decideStatements.test.ts:145-146`.

**Reach:** formulas and fields derived from all of each helper; callers enumerated.
**Coverage:** `engine/{relate,combine,allocation,owner,decide,displace,index}.ts`, `ports/host.ts`, `records/records.ts`, `core/civilDate.ts`, `core/bankingCalendar.ts`; grep of the four names.
**Surprises:** a statement date on the next cycle removes the paid-mark rule from `watchEndsFor` but not from `correctionWatchEnd`; a suspended payment elsewhere on the bill can move a date.

---

## M03 · Values per shape

### Fixture
Monthly bill, occurrences due 09-15, 10-15 (`O1`), 11-15 (`O2`), 12-15; owed $100. No statement date unless said. `P`: $100 attempt dated 10-10 allocated to `O1`. **F0** = `P` alone. **F1** = also `q`, a $50 `partial` entry on `O1` paid 11-01, so that the paid-mark rule is visible. `W(O2)` = `windowOpens(O2)`. All values observed (`m03`, `m04`, `extra`).

`W(O1)` = 09-24 in every shape below (it depends on the 09-15 cycle).

### Attempt shapes (values are `watchEnds` = `watchEndsFor` / `correctionWatchEnd`)

| Shape | key | F0: W(O2); P | F1: W(O2); P |
|---|---|---|---|
| S1 | O1 | 10-25; 10-25 / 10-25 | 11-02; 11-02 / 11-02 |
| S2, S3 | O1 | 10-25; 10-25 / 10-25 | 10-25; **10-25 / 11-02** |
| S4 both on O1 | O1 | as S2 | as S2 |
| S4 lower allocation `id` on O1, greater on O2 (same `reversedAt`) | O2 | 10-25; 11-14 / 11-14 | 10-25; 11-14 / 11-14 |
| S4 lower `id` on O2, greater on O1 | O1 | as S2 | as S2 |
| S5 O2 reversed later | O2 | 11-14 / 11-14 | same |
| S5 O1 reversed later | O1 | as S2 | as S2 |
| S6 one allocation + `suspendedAt` or `mergedAt`; or plain O1 + suspended O2 at same instant | O1 | as S2 | as S2 |
| S7 no allocation | none | 11-14 / 11-14 (`mark+35`) | same |
| S7 allocation without `reversedAt` | O1 | as S2 | as S2 |
| S8 live, live suspended, live all-reversed, failed, cancelled | O1 | as S2 | as S2 |
| S9 withdrawn, live or reversed | O1 | as S2 | as S2 |

With the key on O1, F0: `O1` is settled only in S1. In F1: only in S1 (no other shape counts `P`).

### Other payments in those shapes (both functions)
| Payment | Value | Changes with P's fields? |
|---|---|---|
| `q` on O1 (mark 11-01) | 11-15 (`mark+14`) | no |
| mark 09-10 on the 09-15 cycle | 09-24 | no |
| mark 11-10 on O2 | 11-24 | no |

### Entry shapes (entry `h`, $100 `settled`, 10-10 on O1; no `watchEnds` for entries)

| Shape | F0: W(O2); WEF / CWE | F1: W(O2); WEF / CWE |
|---|---|---|
| no overlay; S10 bare; S10 amount $50 | 10-25; 10-25 / 10-25 | 11-02; 11-02 / 11-02 |
| S10 confirmed with date 11-10 | 11-11; 11-24 / 11-24 | 11-11; 11-24 / 11-24 |
| S11 failed (with or without `failedOn`) | 10-25; 10-25 / 10-25 | 10-25; **10-25 / 11-02** |

### S12 (entry 10-10, attempt 10-12, both O1)

| Link / ended | F0 W(O2); entry; attempt | F1 W(O2); entry; attempt |
|---|---|---|
| no link: neither, entry only, attempt only | 10-25; 10-25/10-25; 10-26/10-26 | 11-02; 11-02/11-02; 11-02/11-02 |
| no link: both | 10-25; 10-25/10-25; 10-26/10-26 | 10-25; 10-25/11-02; 10-26/11-02 |
| link: neither | 10-25; 10-25/10-25; 10-26/10-26 | 11-02; 11-02/11-02; 11-02/11-02 |
| link: either or both ended | 10-25; 10-25/10-25; 10-26/10-26 | 10-25; 10-25/11-02; 10-26/11-02 |

Each cell is `watchEndsFor`/`correctionWatchEnd`.

### S13 (`P` 10-10 and `X` $50 attempt 11-01)

| `X` on | ended | O1 counted | W(O2) | P: WEF / CWE |
|---|---|---|---|---|
| O1 | neither | P, X | 11-02 | 11-02 / 11-02 |
| O1 | P | X | 10-25 | 10-25 / 11-02 |
| O1 | X | P | 10-25 | 10-25 / **10-25** |
| O1 | both | none | 10-25 | 10-25 / 10-25 |
| O2 | any | P or none | 10-25 | 10-25 / 10-25 |

`X`'s own mark (11-01) on O1 gives 11-15 throughout. Two entries on neighbouring cycles follow the entry table per cycle (derived).

### One field at a time (effect on the date; F1 unless said)

| Field change | Effect | Why |
|---|---|---|
| `lifecycle` accepted → failed/cancelled | `watchEndsFor` earlier (11-02 → 10-25) for every mark on O1 whose end rested on `q`; `correctionWatchEnd` same. If the ended one **is** the late payment, both move earlier. F0: same | counted / settled |
| `endedOn`, no balance assertion | same | only its presence as a non-accepted row matters (`combine.ts:258`) |
| `endedOn`, balance $50 as of 10-12: 10-12 → 10-13 | earlier (11-02 → 10-25); absent behaves as 10-12 | add-back |
| `reversedAt` added to a sole allocation | `watchEndsFor` earlier; `correctionWatchEnd` same | row dropped or ended |
| `reversedAt` values among several allocations | key moves: 10-25 ↔ 11-14 | last-held rule |
| `suspendedAt` on a live accepted allocation | as `reversedAt`; also reaches other open cycles | needing placing |
| `suspendedAt` on a reversed allocation | same, except as a tie-break | rank |
| `mergedAt`, no link | as `suspendedAt` (no other-cycle effect) | row dropped |
| overlay `confirmed`, bare | same | |
| overlay amount lowered | can unsettle → earlier if a later mark existed (derived; unsettling observed) | settled |
| overlay date 10-10 → 11-10 | later (entry's own mark and `W(O2)`) | mark |
| overlay `status` → failed | `watchEndsFor` earlier; `correctionWatchEnd` same | not counted |
| `failedOn`, no balance | same | |
| `failedOn`, balance $50 as of 10-12: 10-12 → 10-13 | earlier (11-02 → 10-25) | add-back |

**A payment's own counted mark never moves its own end** (derived): `mark+1`, and a partner's date within 5 days plus 1, are below `mark+14`. Its fields move its own end only by changing its key, or by unsettling a cycle whose end rested on another, later payment.

### Settle-rule effects on the date (observed)
Entry $90 `settled` 10-13 (owed $100) plus a $1 entry 11-01; unreconciled. Base `W(O2)` 11-02.
- An ended or withdrawn payment dated ≤ 10-13, or a suspended payment on another key, unsettles O1: `W(O2)` 10-25; entry `watchEndsFor` 11-02 → 10-27; `correctionWatchEnd` stays 11-02.
- Same ended payment dated 10-14, or ended with `source scheduled`: no change.

### Next-occurrence variants

| Variant | `watchEndsFor(O1, 10-10)` | `correctionWatchEnd` (F1) |
|---|---|---|
| no next occurrence | 11-14 | 11-14 |
| next `statementDate` 10-01 or 10-24 | 10-24 (floor) | 11-02 |
| 10-30 | 10-30 | 11-02 |
| 11-14 or 11-20 | 11-14 (cap) | 11-14 |

With a next statement date, `watchEndsFor` does not depend on any payment field except through the key (observed for accepted vs failed). A statement date on O1 changes `W(O1)` and ends for marks on the 09-15 cycle (10-05 → 10-05 for mark 09-10).

### Cadence (same two due dates 10-15/11-15, mark 10-10, `P` settling O1; synthetic spacing)

| frequency / cycleDays | W(O2) | watch end |
|---|---|---|
| monthly | 10-25 | 10-25 |
| weekly 7 | 11-10 | 11-10 |
| biweekly 14 | 11-05 | 11-05 |
| quarterly 91, annual 365 | 10-11 (paid mark beats `P(o)`) | 10-24 |
| other 20 | 11-01 | 11-01 |
| other 45 | 10-15 | 10-24 |

### Bounds (observed through `decide`)
Mark 10-10, end 10-31: claim dates 10-10 and 10-31 tie; 10-09 and 11-01 do not. Both ends inclusive.

**Reach:** values observed for the fixtures named; the own-mark statement is derived; other field/cadence combinations are derived from M02's formulas.
**Disconfirming checks:** `endedOn` without `reversedAt` and the reverse; payments on the previous and next cycles.
**Coverage:** M02's files; the three probes; existing endpoint tests `reviewCycle18.test.ts:2376-2420`.
**Surprises:** S2–S9 mostly give identical numbers: with one allocation, marks and lifecycle affect dates only through what else is counted on the cycle. For S4, an equal `reversedAt` lets the allocation `id` choose the cycle, and so the date.

---

## M04 · `emailHeldByBilltap`

### Contract
`emailHeldByBilltap(host: HostOccurrence, f: EmailCycleFacts): Map<emailRef, paymentId>` (`combine.ts:189-201`), worker `heldByBilltap` (`203-234`). Helpers: `overlayFor` (a failed overlay wins, else last, `62-72`), `correctionFor` (latest amount/date, `49-59`), `withinDays` (absolute difference ≤ n, `75-77`), `byDateThenId` (`93-94`). `f` comes from `cycleFacts` (`282-386`).

- **Entry row:** corrected amount and date; `hasOverlay` = overlay has an amount or date, or is failed; `counts` = not failed, not in `toCheck`, no non-accepted row links to it.
- **Email rows present:** only those placed on this cycle (M01 key table). No `scheduled`, withdrawn, suspended or reversed-accepted; merged only if linked.
- **Step 1, explicit:** every `accepted` row with `linkedTo` is held, and the payment is `taken`. No amount, date, presence or `counts` test. Several rows may link to one payment.
- **Step 2, inferred:** rows `accepted`, unlinked, `source ≠ manual`, sorted `(paidOn, ref)`. Partners: entries without `hasOverlay` that count, sorted `(paidOn, paymentId)`. Each row takes the **first** free partner (not the closest) with equal amount, ≤ 5 days, not excluded by a `recorded` pending manual payment's `countedEmailPayments`. No backtracking.
- An **ended** attempt is never paired; its link instead makes the entry not count, if its row is on the same cycle.
- Pairs are per occurrence. One pair removes its entry from other rows, so pairs depend on each other.

### Pairs per shape (observed; entry `h1` 10-10, attempt `e1` 10-12, both on O1)

| Case | Pairs | Counted on O1 |
|---|---|---|
| no overlay; S10 bare confirmed; merged + linked | e1→h1 | h1 |
| S10 confirmed with amount (even unchanged) or date | none | h1, e1 ($200) |
| S11 failed | none | e1 |
| S12 no link: neither ended | e1→h1 | h1 |
| no link: entry ended / attempt ended / both | none | e1 / h1 / nothing |
| link: neither ended | e1→h1 | h1 |
| link: entry ended | **e1→h1** | nothing |
| link: attempt ended / both | none | nothing |
| dates 10-15 or 10-05 (5 days) / 10-16 or 10-04 (6) | pair / none | |
| amount differs; source `manual`; pending exclusion | none | both |
| `scheduled`; suspended; merged unlinked | none | h1 only (row absent) |
| entry flagged `toCheck` | none | e1 |

S13 and cross-cycle:

| Case | Pairs |
|---|---|
| entry on 11-15 cycle, attempt on 10-15, same day | none |
| entries and attempts on both cycles, dates within 5 | one pair on each cycle |
| accepted explicit link to an entry on another cycle | e1→h2 on O1; e1 counted nowhere, h2 counted on its own cycle |
| failed explicit link to an entry on another cycle | none; h2 still counts there |

Several partners:

| Case | Pairs |
|---|---|
| 1 entry, attempts 10-12 (`e1`) and 10-09 (`e2`) | e2→h1; e1 counted |
| 1 attempt 10-13, entries 10-13 (`h1`) and 10-09 (`h2`) | e1→**h2** (earlier, not same day) |
| explicit e1→h2 beside unlinked e2 | e1→h2, e2→h1 |
| two attempts linked to h1 | both held by h1 |
| link to an ID not listed | e1→`gone`; entries all count, e1 not |
| 2×2 within range | two pairs |
| h1 10-05, h2 10-12; e1 10-09, e2 10-10; h2 excludes e2 | only e1→h1, although e1→h2 and e2→h1 would pair both |

The accepted-link and merged rows are constructed states with no engine writer (shared table).

### Callers (enumerated)

| Caller | Paired entry | Unpaired entry |
|---|---|---|
| `decide.ts:375-385` `heldPaymentsOn` → `pairOf` (stored `linkedPaymentId` first, else inferred) → `correctionChanges` `391-405` (reached from coverage `502` and outcome `1118`) | attempt stores the link; entry gets a failed overlay; both halves end together | only the attempt ends |
| `decide.ts:625-627` `paymentCard` | partner's cycle added to the card's `occurrences` (not to `payments`) | nothing added |
| `owner.ts:667` `resolveCorrection` | entry excluded as a candidate | may be a candidate |
| `combine.ts:128` `combineFacts` (uses the worker `heldByBilltap`) | email row not counted; entry counted | both counted |
| `index.ts:22` export | no other caller in `src/` | |

`combineFacts` results feed `isOpen`, `windowOpens`, `correctionWatchEnd`, `matchAmount`, and coverage and statement logic.

Tests: `combined.test.ts:700` (S-58), `:823` (S-65); `decideCombined.test.ts:77`; `reviewCycle18.test.ts:1203`, `:2867`.

**Reach:** rule derived; callers enumerated; pair sets observed for the cases listed.
**Coverage:** `engine/{combine,decide,owner,index,state}.ts`; grep of `emailHeldByBilltap`, `heldByBilltap`, `linkedPaymentId`; `m04`.
**Surprises:** a bare `confirmed` overlay leaves an entry pairable but one carrying the same amount does not; an explicit link holds an email row even when the linked entry does not count, so neither counts.

---

## Cross-mission discoveries

1. Other places relate an entry to a transfer without using `emailHeldByBilltap`: `entryEnded` (stored link only, `owner.ts:335-340`), `heldPayment` (amount + 5 days, overlay-corrected entries included, `354-360`), the receipt's entry tie (`493-520`), the schedule's entry tie (`597-606`), credit's entry list (`727-744`).
2. Watching is per payment mark; pairing is per occurrence with a 5-day range. The two halves of one pair can have different watch ends and lower bounds (M01's three cases).
3. A `scheduled`-source attempt that ended is absent from the combined view, so it never adds back, never blocks settling, and its link never fails an entry there.

## Partial or trail-cold missions

None. Limits: record shapes with no engine writer (S6 merged, S7, S9, overlay amount/date, accepted link) were described by constructing them; whether any future writer produces them cannot be settled from this source.

## Sources not used
The design references in `/home/claude/ep-ref` were not needed for code behavior and were not read. `context/MODULE.md` was skimmed; no `items/` material beyond this dispatch was opened. No product behavior is described from memory.
