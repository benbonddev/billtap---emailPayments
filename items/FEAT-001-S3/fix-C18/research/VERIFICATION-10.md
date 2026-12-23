# Premise verification P34 to P37

- Checkout: `/home/claude/ep-src` at `baa5d7c9a2d40520cb320217923307745d285579`, clean before and after.
- Paths are relative to `src/engine/` unless they start with `src/`. Tests are in `src/engine/__tests__/`.
- "Reproduced" means run on a disposable copy, `/tmp/v174/app` (`npm ci --ignore-scripts`, `npx jest`). The unmodified engine suites passed there: 27 suites, 801 tests.
- "Ended" means an attempt with lifecycle `failed` or `cancelled`, or an entry whose overlay is `failed`.

---

## P34. What remains after a claim is applied, and what can no longer be told

**Status: answered.** Reach: *enumerated* for the changes the engine makes. *Observed* for stored combinations. The writes that merge, withdraw or place a payment are outside this source (see the end of this section).

### When anything is applied

Only `reopen`, `correct` and `alert` with `link === 'one'` write the payment's end (`decide.ts:418-423`, `714-717`, `1116-1120`). `several`, `none`, `same_email`, a review and a reconcile write nothing to the payment. A tie to an attempt that has already ended only adds evidence (`decide.ts:697-701`). A tie to an entry that has already ended writes nothing, because that line needs `attemptIds[0]`.

### What remains, by record

| Record | After the claim | Source |
|---|---|---|
| Attempt | `amountCents`, `effectiveDate`, `source`, `bindingRevision`, both numbers, `noticeSentAt`, `revision` unchanged. `lifecycle` overwritten: `failed` for both a failed and a returned claim, `cancelled` for a cancellation. `endedOn` = the claim's `effectiveDate`. The observation ID is appended to `evidenceIds`. `linkedPaymentId` is set when a pair is found, explicit or inferred. | `decide.ts:391-396`; `state.ts:116-123` |
| Allocations | Every one with no `reversedAt`, on any cycle, live, suspended or merged, gets `reversedAt = now.device`. Its ID, `occurrence`, `amountCents`, `suspendedAt` and `mergedAt` stay. Ones already reversed are untouched. | `decide.ts:397-399`; `state.ts:130-132` |
| Partner's or entry's overlay | One new `failed` overlay: `failedOn` = claim date, `evidenceIds` = this observation only, `decisionId: null`. It copies the last `amountCents` and `effectiveDate` found on that payment's overlays. Existing non-failed overlays stay. An existing `failed` overlay is removed. | `decide.ts:400-414`; `state.ts:202-219` |
| Host entry | Unchanged: original amount, date, intent. | no `Change` kind writes the host, `types.ts:108-209` |
| Cycle, for the tied cycle only | On a reopen, `closedBy` and `closedAsOf` are deleted and an older `balanceAssertion` may be replaced by $0.00 as of `closedAsOf`. Hold instants are deleted. | `decide.ts:744-754`, `1119-1120`; `state.ts:166-182` |

### The named cases (all reproduced)

- **Explicit and inferred pair.** Both end with the same `linkedPaymentId` and the same kind of failed overlay. `pairOf` returns the stored link, else the inferred partner on `res.occurrence` (`decide.ts:381-385`). Pinned by `decideCombined.test.ts:77-117`.
- **Two cycles.** Both allocations are reversed at one instant and keep their amounts and cycles.
  - Before, there is an accepted row on each cycle (`combine.ts:318-323`), and `occurrenceOfAttempt` returns the **least** ID among live ones (`allocation.ts:40`).
  - After, there is **one** ended row (`combine.ts:325`), carrying only that allocation's amount, and at an equal instant the **greatest** ID holds it (`allocation.ts:41-45`). A $40.00 plus $60.00 attempt moved from the October key to the November key when it ended.
  - Only the partner on `res.occurrence` is linked and failed. A different entry paired on the other cycle gets no link and no overlay.
- **Corrected overlay.** The corrected amount and date survive twice, on the kept overlay and on the new failed one.
- **Accepted attempt whose linked entry already had a failed overlay.** `ended` reads the attempt's lifecycle only when the tie is to an attempt (`decide.ts:510-511`), so the claim is applied. The old failed overlay is replaced: its `failedOn`, evidence and `decisionId` are gone. A corrected amount on it is copied.
- **Source `scheduled`.** The attempt and its reversed allocation remain. The combined view gives it no row at all (`combine.ts:316`), so it adds nothing back and appears in no `emailPayments`.
- **Scheduled with several possible cycles.** A reschedule can leave no live allocation (`decide.ts:966-975`). A later cancellation then writes status only, so every `reversedAt` predates the end.
- **Later withdrawn.** No engine change writes `withdrawn` (`types.ts:147`, `state.ts:84-224`); it can only be supplied. With `lifecycle: 'withdrawn'` over an ended attempt, the row becomes a withdrawn row (`combine.ts:308-310`) and corrections skip the attempt (`owner.ts:625`). `endedOn` and `linkedPaymentId` survive only if the writer keeps them. Whether it had failed or been cancelled is then lost.
- **Merged before the claim.** `mergedAt` stays beside `reversedAt`; the state reads `reversed` (`allocation.ts:14-19`).
- **Suspended before the claim.** `suspendedAt` stays beside `reversedAt` (`reviewCycle18.test.ts:352-379`).
- **Displaced after the claim.** Ended allocations are never suspended (`displace.ts:39`, `71`, `90`). With a successor every allocation is re-keyed, marks unchanged, and the old key is no longer on it (`displace.ts:76`; `reviewCycle18.test.ts:111-142`). With no successor and no other email state, nothing changes and the allocation stays on the vanished key.

### What can no longer be told from `EngineState`

1. Whether the claim said failed or returned, its amount, its numbers and its `dateMeaning`. (The decision's own `inputs.context` keeps the claim, `types.ts:260-279`, but that is not in `EngineState`.)
2. The lifecycle before the end. `source` is a proxy: `scheduled` means it had not been confirmed by a receipt, since confirmation sets `source: 'reported'` (`decide.ts:848`; `state.ts:109-112`). The types also allow `scheduled` with `accepted`, where the proxy fails.
3. Whether the pair was recorded or inferred. A `mergedAt` suggests recorded, but the types allow a link without it.
4. That a second entry had been paired on the attempt's other cycle.
5. Which allocations were live just before, when another reversal has the same instant (P35). With a distinct latest instant, the pre-claim state can be read back from `suspendedAt` and `mergedAt`.
6. For an entry, the instant the end was applied. An overlay has a civil `failedOn` and no instant (`src/records/records.ts:119-122`).
7. An earlier failed overlay's date and evidence, when replaced.
8. The cycle's closure reason and date, a replaced balance assertion, and the hold.
9. For a payment later moved, the key it was on when it ended. For one rescheduled earlier, the old date (the old amount survives on the reversed allocation).

**Conflicting observations.** None on the shapes. The test title at `reviewCycle10.test.ts:26` says a second notice about an entry "is kept as evidence"; its assertions do not check that, and no change is written.

**Outside this source.** `mergedAt`, `withdrawn` and the placement of a suspended allocation have no writer in `src/` apart from the store suite's own data (`src/testing/storeSuite.ts:1277`).

---

## P35. Which operations set `reversedAt`, and when

**Status: answered.** Reach: *enumerated* for operations. *Observed* for sequences. Instants across separate calls depend on a caller that is not in this source.

### Operations

There is one writer, the `reverse_allocation` change (`state.ts:130-132`), and two places that emit it. Both use `env.now.device`:

1. a correction tied to one attempt (`decide.ts:397-399`);
2. a reschedule of a scheduled attempt (`decide.ts:966-968`).

Both skip allocations already reversed. `applyChanges` itself has no such guard: a direct second change overwrites the instant (reproduced). `displace` never reverses; it emits `suspend_allocation` or `reallocate`. The instant is the device's time of the decision, not the claim's date.

**Yes, one attempt can hold allocations reversed by different operations and at different times.**

### Sequences

| Sequence | `reversedAt` values |
|---|---|
| Reschedule at T1, correction at T2 | Old allocation T1, newer one T2 |
| Reschedule that places it on no cycle, then correction | T1 only; the correction reverses nothing |
| Two scheduled notices for one payment in one call | The previously live one and the first notice's new one both get the call's instant; the last one is live |
| Displaced with no successor, then reschedule or correction | `suspendedAt` kept, `reversedAt` = the later decision's instant |
| Lineage move, before or after | Unchanged by the move; only `occurrence` changes |
| Correction of an attempt with several unreversed allocations | All share one instant (`reviewCycle18.test.ts:371-372`) |
| Repeated correction, same or later call | First instant kept; `R6.already_ended` adds evidence only (`rules.ts:94-97`; `reviewCycle18.test.ts:2522-2529`) |
| Claims tied to two attempts in one call | Both attempts' allocations get the same instant |
| Supplied ended attempt with an unreversed allocation | A further correction leaves it unreversed |

### Can two operations share an instant?

- **Within one `decide` call, yes.** `now` is fixed for the call (`decide.ts:57-68`).
  - Two reschedules of one attempt: reproduced.
  - A reschedule and then a correction of the same attempt: reproduced, but only by a narrow route. Corrections rank before scheduled notices (`claimOrder.ts:4-6`), so the usual order is correction first, after which the notice finds the payment ended and changes nothing. The exception is a correction unit gained when an event resolves from several owners to one: those units run last (`decide.ts:201-205`). I extended the `primary` history of `syntheticS71.json` with a scheduled payment that has both a schedule ID and a confirmation number. The notice named the schedule ID and the cancellation named the confirmation number. The result was two allocations, reversed by different operations, with one `reversedAt`.
- **Across calls, nothing in `src/` prevents it.** `EngineNow.device` is supplied by the caller (`types.ts:87-90`). No engine code compares it with stored instants. `systemClock().now()` is `Date.now()` at millisecond precision (`src/core/systemClock.ts:15`), which can repeat or go backwards. `monotonicMs` exists but is not used for these writes.
- **Consequence for the reader.** `lastHeldOf` compares `reversedAt ?? mergedAt` as text, then prefers one never suspended, then the greatest ID (`allocation.ts:36-46`). Reproduced with a second reversal on another cycle: later instant, that one holds; equal instant, the ID decides; clock set back, the allocation reversed first holds.

**Would settle the rest:** the S6 caller that supplies `now` for consecutive decisions, and any rule it applies to repeated or decreasing device times.

---

## P36. Reads in `resolveCorrection` that change when another payment has ended

**Status: answered.** Reach: reads *enumerated* from `owner.ts:624-709` and its callees. Effects *observed* by constructed cases and by 60,000 random states, comparing the resolution before and after ending one attempt; 2,596 changed. The random run covered attempts, not entries, as the payment ended, and supports the enumeration without proving it.

B is the other payment. K is the cycle of the payment being tested.

| # | Read | Before → after B ends | Effect |
|---|---|---|---|
| 1 | B's `lifecycle` in the identifier match (`owner.ts:633-634`) | B is among the live matches → dropped if another live payment shares the number | **Which and how many.** Reproduced: several → one. If all matches are ended, all are kept |
| 2 | B's `lifecycle === 'scheduled'` for a cancelled claim (`owner.ts:660-661`, `664`) | B, scheduled and fitting, excludes accepted payments and entries → it no longer does | **Which and how many.** Reproduced: one (B) → several (A and B); two scheduled → one |
| 3 | `windowOpens` of the cycle after K, through `combinedOf(K)` `settled` and `countedPayments` (`relate.ts:88-93`), read by `watchEndsFor` and `watchEnds` | K settled: last counted payment plus 1 day → K not settled: provisional opening; or an earlier last payment | **Whether a payment on K fits.** Reproduced: one → none, for an attempt and for an entry; an earlier sender's claim → `null` |
| 4 | `countedPayments` of K in `correctionWatchEnd` (`relate.ts:140-143`), for failed or returned claims with `dateMeaning: 'payment'` from the current revision | B's date is in the maximum → absent. Read whether or not K is settled | Same as 3 |
| 5 | `lastHeldAllocation(B)` through `occurrenceOfAttempt` (`owner.ts:653`, `679`, `688`) | Least-ID live allocation → among those ended last, never suspended, then greatest ID | B on two cycles: its own watch, so whether B still fits; and the cycles offered. Reproduced for the cycles offered; the random run also showed B starting to fit (none → one) |
| 6 | `emailHeldByBilltap` and `linkedPaymentId` (`owner.ts:665-670`) | Partner on `res.occurrence`: excluded → still excluded, through the link. Partner on B's **other** cycle: excluded → a candidate | **Which and how many.** Reproduced: none → one (the entry) |
| 7 | `needsPlacing` inside `combinedOf(K)` (`combine.ts:260`, `370-379`) | A suspended accepted B blocks a user's settled entry on K → no longer blocks, so K can become settled | Through 3, the watch can become **longer**. Reproduced: none → one |
| 8 | `namesReceived` → `watchedAt` → `assignReceipt`, `homeCycle`, `watchEndsFor` (`owner.ts:293-301`, `329-332`, `544-557`, `699-700`) | A receipt in the same email is placed on a later cycle → on a reopened one, with a shorter watch | Neither a tie nor only a cycle: `same_email` → `none`. Reproduced |
| 9 | `newPaymentCycle` and `homeCycle` (`owner.ts:702`, `706`), through `isOpen` and `windowOpens` | Next cycle opens later → earlier; a cycle settled → open | **Only the cycle reported**, when nothing fits. Reproduced |

Points on scope:

- Reads 3, 4 and 7 concern payments on K itself, or a suspended payment of the bill. B on another cycle does not change a payment's watch. Reads 1 and 2 reach any cycle of the bill. Reads 8 and 9 read every cycle.
- Reopening K also deletes its closure (P34). A closed cycle counts as settled (`combine.ts:141-145`), so this too acts through read 3.
- An ended B stays in the pool: only `withdrawn` is removed (`owner.ts:625`). It can still be the tie or one of several.

**Reads that do not change:** B's amount, date and numbers; `claimAmount`; `namesScheduled`; `entryNow`, since the failure copies the corrected amount and date; the next cycle's `statementDate`. The accepted/scheduled classification at `owner.ts:649-650` gives the same answer for every source and lifecycle pair the engine itself creates. It would flip for a supplied `accepted` attempt with source `scheduled`, or a `scheduled` one with another source, both allowed by the types.

---

## P37. Inputs that decide a tie with nothing ended, and existing tests

**Status: answered.** Reach: inputs *derived* from the code path. Tests *enumerated*: every correction resolved or decided by the whole suite (34 suites, 1,060 tests) was logged with its state.

### Inputs

- **The claim:** kind, both numbers, effective date, `dateMeaning`, and its usable amount (`relate.ts:217-222`: paid or scheduled, else the only usable amount).
- **The candidate:** bill, revision, and whether it is an earlier sender (`owner.ts:626-628`, `642`, `664`, `697`).
- **The bill's attempts except withdrawn ones:** lifecycle, source, amount, date, numbers, `bindingRevision`. `linkedPaymentId` is read on all of them, withdrawn included (`owner.ts:665`).
- **Allocations:** which one holds each attempt, and the amounts counted on each cycle.
- **The host:** occurrences, due dates, entries, owed and remaining amounts, `reconciled`, recurrence (`relate.ts:67-70`; `combine.ts:97-182`).
- **Overlays:** the user's corrected amounts and dates.
- **Cycle state:** the next cycle's `statementDate`; K's closure, expected or settled amount, balance assertion and payments to check.
- **Pending manual payments**, which can block an inferred pair (`combine.ts:207-208`, `381-384`).
- **The email's other scheduled and received claims for the bill**, for `same_email` only.

`resolveCorrection` does not read `reportedFailures`, `sentAt`, the banking calendar, `now`, `evidenceIds` or `endedOn`.

**Which state is read.** An event's primary claim uses the tie cached when the event was first resolved; other claims resolve again against the state they are decided in (`decide.ts:189-199`, `563-576`). A claim can therefore be tied on a state with nothing ended and decided on one where something is.

### Tests that decide such a claim with an ended payment on the bill

| Test | Ended payment | Claim | Tie |
|---|---|---|---|
| `decideCorrections.test.ts:321` | `att-1`, ended Oct 6 | returned Oct 6, number | Resolves to `att-1`; asserts `R1.copy` and no changes |
| `reviewCycle1.test.ts:143` | `att-1`, ended Oct 14 | returned Oct 19, `sent`, number | Resolves to `att-1`; asserts no status change and no failure event |
| `reviewCycle5.test.ts:79` | `att-1`, ended Oct 6 by the first claim | cancelled Oct 6, earlier sender | Resolves to `att-1`; asserts only no throw, plus replay |
| `reviewCycle8.test.ts:31` | `att-1`, $100.00, ended Oct 14 | returned Oct 16, by amount | Resolves to `att-1`; asserts `ignore` |
| `reviewCycle8.test.ts:42` | `att-1`, $25.00, ended Oct 14 | returned Oct 16, by amount | Resolves to `att-1`; asserts `ignore`, no card |
| `reviewCycle10.test.ts:26` | entry `p-1`, failed Nov 14 | failed Nov 15, by amount | Resolves to `p-1`; asserts `ignore` |
| `reviewCycle18.test.ts:300-335` | `att-1`, ended Nov 3, two reversed allocations | returned Nov 4, number | Resolves to `att-1`; asserts the cycle, and the same owner in every order |
| `reviewCycle18.test.ts:541` | `att-1`, ended Oct 12 by the first claim | returned Oct 14, by amount | Resolves to `att-1`; asserts it stays ended Oct 12 |
| `reviewCycle18.test.ts:1012` (O1, O6) | `P`, ended Oct 12 by the first claim | returned Oct 14 / Oct 12, number | Resolves to `P`; asserts the first end stays |
| `reviewCycle18.test.ts:1123` (`primary`) | `AA`, ended Oct 3 in the same call | returned Oct 2, number | **Asserts owner `AA`**, `R6.already_ended`. Tie cached before `AA` ended |
| `reviewCycle18.test.ts:1270` (`linked`) | entry `H`, failed Oct 4 | failed Oct 4, number | **Asserts link `one`, owner `SAME`**, a different payment |
| `reviewCycle18.test.ts:2046` (B) | `b40`, ended Nov 2 | returned Nov 10, number | Resolves to `b60`, a different payment; asserts the resulting money |
| `reviewCycle18.test.ts:2046` (D) | `d100`, ended Nov 2 | returned Nov 8, number | Resolves to `d50`, a different payment; asserts the resulting money |
| `reviewCycle18.test.ts:2511` (ended) | `e1`, source scheduled, ended Oct 12 | returned Oct 25, by amount | Resolves to `e1`; asserts nothing new is reversed |
| `reviewCycle18.test.ts:2522` | `e1`, ended Oct 25 | returned Oct 25 again | Resolves to `e1`; asserts `already_ended`, evidence only |

- In twelve of the fifteen rows the tie is the ended payment itself. In the three where it is another payment (`linked`, B, D), the tie is by confirmation number, which the amount, watch and pairing reads of P36 do not affect.
- **No existing test ties a claim by amount and date to a payment while a different payment on the bill is ended**, and none asserts `several` or `none` with an ended payment held.
- The `primary` history also has `AA` ended on bill-A while a claim on bill-B is decided. That is another bill, so it is not listed.

---

## Questions the set did not ask

1. For an event's primary claim, which state does the tie rest on when an earlier unit of the same call has ended a payment, and can the cached tie differ from one resolved again? (`decide.ts:189-199`, `571`)
2. For an attempt on two cycles, which cycle's closure, hold and coverage does a correction read and change, and what happens to the other's? (`decide.ts:494`, `503`, `1119-1120` use `res.occurrence` only)
3. After an attempt on two cycles ends, which amount is added back to each cycle's balance, given one row with one allocation's amount? (`combine.ts:325-326`, `157-158`)
4. When a claim fits nothing, how does the cycle reported decide between an alert and a reconcile? (`rules.ts:112-115`, `139-145`; `decide.ts:494`)
5. Between a payment and its return, what does a new statement on the next cycle do to the watch for `sent`-dated claims and cancellations, which use `watchEndsFor` and not `correctionWatchEnd`? (`owner.ts:642-643`; `relate.ts:81-82`)
6. Which reads in `resolveReceived`, `resolveScheduled` and `resolveCredit` change when another payment has ended? They share `windowOpens`, `isOpen` and the pairing. (`owner.ts:387-615`, `712-749`)
7. Can one host payment ID appear on several occurrences, and does a claim that fits it then count as several? The count is per occurrence, the reported IDs are deduplicated. (`owner.ts:666-676`, `694`)
8. What do the writers of `mergedAt`, `withdrawn` and the displaced-payment answer do to an attempt that has already ended? (`types.ts:108-209` has no such change)
9. How do stored IDs order against each other once S6 replaces the provisional ones, since equal instants and several overlays are decided by ID? (`allocation.ts:45`; `state.ts:10-13`, `212-216`; `canonical.ts:116-118`)
10. What record, if any, should a second notice about an entry that has already ended leave? (`decide.ts:698`)
11. After an attempt and its partner end, is a linked entry whose overlay had already failed at an earlier date meant to take the later date? (`decide.ts:510-511`; `state.ts:217`)
