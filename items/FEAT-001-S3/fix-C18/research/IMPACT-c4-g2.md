# Research report: Group 2, choices over email evidence (M05, M06, M07, M08)

Revision read: `/home/claude/billtap---emailpayments-src` at `f91b06bc17197723cd85dcfa5470a7666c38262e` (`git rev-parse HEAD`; working tree clean before and after). Design copies read from `/home/claude/billtap---emailpayments-design`.
Every `path:line` below is relative to `src/` of that checkout unless it begins with `context/` or `design/`.

## How this was done, and its limits

- Every file of `src/engine` was read in full (types, decide, owner, relate, combine, state, displace, replay, rules, facts, index). The three `src/core` modules the engine calls at run time (`civilDate`, `bankingCalendar`, `emailDerived`) were read for order dependence. `src/records`, `src/store`, `src/app` and `src/ports` were searched for callers and consumers of engine output.
- **Nothing outside `src/engine` and the test directories imports the engine.** Searches: `grep "from '.*engine"`, `grep "decide(\|replay(\|displace(\|applyChanges\|unitsOf\|resolveOwner\|combineCycle"`, `grep "apply_statement\|set_closure\|DecisionProposal\|EngineState"` over `src` (excluding `engine/` and `__tests__`) return nothing. `src/app/types.ts` is types only. The evidence seam that would build `DecideInput` and the S6 layer that would persist `Change`s and supply `reportedFailures` are not in this revision. So the "built" final consumers are the engine's own returned values (`DecisionProposal`, `CombinedCycle`, `CycleMove`); "available" to any consumer outside the engine is not shown by this revision.
- Reproductions (grant used): a disposable copy at `/tmp/ep-repro/work` (made with `git archive HEAD` of `src` and the config files, then `npm ci --ignore-scripts`, so the native `better-sqlite3` build was skipped; the engine tests do not use it). In it `npx jest src/engine src/core` passed (547 tests) before and after adding four scratch test files that only call `decide`, `replay`, `combineFacts`, `cycleFacts`, `entryEnded` and `occurrenceOfAttempt` and write JSON: `src/engine/__tests__/repro06.test.ts`, `repro08.test.ts`, `repro05.test.ts`, `repro05b.test.ts`; outputs `/tmp/ep-repro/out06.json`, `out08.json`, `out05.json`, `out05b.json`. The repository roots were not touched. All expected values below are what the code returned; none is offered as what the code should return.
- Entry-point labels used in M05: **E1** `decide` (`engine/decide.ts:100`, exported `engine/index.ts:19`); **E2** `replay` (`engine/replay.ts:24`); **E3** `resolveOwner` (`engine/owner.ts:117`); **E4** `displace` (`engine/displace.ts:49`); **E5** the combined-view exports `combineCycle`, `combineFacts`, `cycleFacts`, `emailHeldByBilltap` (`engine/index.ts:21`); **E6** the matching exports `matchAmount`, `holdMoney`, `windowOpens`, `watchEnds`, `samePaymentAsAttempt`, `usualRange`, `acceptSigner`, `assignReceipt` (`engine/index.ts:17-18`); **E7** `applyChanges` (`engine/state.ts:49`, exported `engine/index.ts:22`). E1, E2 and E3 reach everything in `owner.ts`, `relate.ts`, `combine.ts`; E1 and E2 also reach `rules.ts`, `facts.ts`.
- Origin of the collections (none is produced inside the repo): `DecideInput.events`, their interpretations and claims come from the caller (`engine/types.ts:44-50, 95`; the design says the evidence seam builds them, `design/FEAT-001-design-04_DECISIONS.md` DD-47 row); in `replay` they come from the stored `DecisionContext` (`engine/types.ts:264, 273`). `EngineState` arrays come from the caller, or are the product of `applyChanges` (`engine/types.ts:53-68`). `verdict.verifiedSigners` is the verifier's output (`records/records.ts:56`; `ports/feat002.ts` declares `SignatureVerifier`, no implementation). `HostBill`/`HostOccurrence` arrays come from the host port (`ports/host.ts:5-60`). `ReportedFailure[]` is "supplied by S6" (`engine/types.ts:61-67`).

---

## M05: position-dependent reads of evidence collections

**Reach: enumerated** for `src/engine` and the three `src/core` modules it calls (every `[0]`, `at(-1)`, `.find(`, `.findIndex(`, `.pop()`, `break`, `new Map`, `new Set`, `.sort(`, `.reduce(`, `.some(`, `.every(`, `.flatMap(`, `for` loop and `Object.keys` site in those files was read: about 180 pattern hits, all classified below). Individual claims about effect are marked **[obs]** (reproduced in the scratch copy) or **[der]** (derived from reading the code).

Classes: **FIRST** a `find`/`[0]` that takes the first element in array order; **LAST** a later element overwrites an earlier one; **TIE** a sort comparator that returns 0 for distinct elements (result then follows the array order, relying on stable `Array.prototype.sort`); **OUT** an output array built in iteration order; **TOTAL** a sort by a total key over distinct ids, so the input order does not matter; **SET** a Set/Map used for membership only (order-free).

### A. Which claims become units, and in what order they are decided

| # | Site | Collection and origin | What is chosen or emitted | What changes when the order changes | Entry |
|---|---|---|---|---|---|
| A1 | `engine/decide.ts:79-83` (`unitsOf`, single owner) | `owner.res.cand.claims` = the interpretation's `claims` array (caller) | `.slice().sort(KIND_RANK[a.kind]-KIND_RANK[b.kind])` then `.map`. `KIND_RANK` (`engine/owner.ts:68-70`) gives `failed` and `returned` the same rank 2: **TIE**. Output array = units in that order | Which of two same-rank claims (`failed`/`returned`) is first unit. See M06 for what follows. [obs] | E1, E2, E3 (via `unitsOf`) |
| A2 | `engine/decide.ts:82` `.slice(0, severalCycles ? 1 : undefined)` | same array | When several open cycles could own the event (`owner.res.cycles !== undefined`), only the first claim by A1's order becomes a unit (`eventKey` `<i>:owner`); the rest are never decided | Which claim survives is the lowest-rank one, ties by supply order. With a `received` and a `scheduled` claim in one interpretation and two open cycles whose windows are open, one proposal (`two_cycles` card) is returned and the `scheduled` claim gets no decision [obs, `/tmp/ep-repro/out05.json` `severalCycles`; control with one open cycle returns two proposals] | E1, E2 |
| A3 | `engine/decide.ts:83` key `` `${event.eventIndex}:${claim.kind}` `` | same | Two claims of one kind in one interpretation get the same `eventKey` and both are decided | Not an order effect by itself; see M06 for the replay divergence it causes [obs] | E1, E2 |
| A4 | `engine/decide.ts:85-88` (`unitsOf`, none or several owners) | all interpretations' claims of the event; `Set` of kinds | `SEVERAL_PRECEDENCE.find(k => kinds.has(k))` (`engine/owner.ts:73-75`) | Nothing: membership in a Set, fixed precedence list. **SET**, order-free | E1, E2 |
| A5 | `engine/decide.ts:91-97` `compareUnits`, `unitRank` | units of all events | Sort key `[KIND_RANK, eventIndex, 0]`; only the first two entries are compared; the third is constant 0 | **TIE** for two units of equal rank and equal `eventIndex`; for equal rank and different `eventIndex` the lower `eventIndex` goes first (not supply position of the event in `input.events`) | E1, E2 |
| A6 | `engine/decide.ts:105-107` `provisional` | `input.events.flatMap(unitsOf...)` then `.sort(compareUnits)` | Initial decide order | The input order of `events` and of claims is the tie-break wherever A5 returns 0 | E1 |
| A7 | `engine/decide.ts:109, 113-117` `resolved: Map<number, Unit[]>` keyed by `eventIndex` | events | First write wins: the first provisional unit of an `eventIndex` resolves the event and caches it | Two events carrying the same `eventIndex`: the second is never resolved on its own; its claims get no decision. [obs: a `received` event 0 and a `credit` event 0 returned one proposal, `/tmp/ep-repro/out05.json` `dupEventIndex`]. Whether callers can produce duplicate `eventIndex` is not shown in this repo | E1 |
| A8 | `engine/decide.ts:110, 118-121, 127-129` `decided: Set<string>` keyed by `eventKey` | units | A unit is skipped if its `eventKey` is already in the set. The `now` filter at `:118` (`u.kind === p.kind \|\| !units.some(x => x.kind === p.kind)`) decides every undecided unit of the event at once when the re-resolved units have no unit of `p.kind` | Which units are decided at which provisional entry's turn depends on the order of `provisional` (A6) and on the re-resolved owner at that time | E1 |
| A9 | `engine/decide.ts:127` `[...resolved.values()].flat()` | `Map` insertion order = order events were first resolved | Units gained on re-resolution are decided last, sorted by A5 | Order among equal-rank gained units follows Map insertion order (event first-resolution order) | E1 |
| A10 | `engine/decide.ts:108, 122, 130` `proposals` | | Returned array in decision order; each later unit reads `applyChanges` of the earlier ones (`:123, :132`) | The returned array order, and every state-dependent outcome after the first | E1 |
| A11 | `engine/replay.ts:43` `units.find(u => u.kind === ctx.claimKind && u.claim !== null)` and `:48-49` `.cands.find(...)`, `cand?.claims.find(c => c.kind === ctx.claimKind)` | units of the replayed event; stored interpretations | Picks the first unit/claim of the recorded kind | When an interpretation holds two claims of one kind, replay decides the first one for either decision [obs, M06] | E2 |
| A12 | `engine/replay.ts:38` `events: [this event, ...ctx.otherEvents]` | stored `DecisionContext` | Order of the `email` array passed to `candidatesOf` | Only the order of `Candidate.emailClaims` (see B5); `decide` passes `input.events` in input order | E2 |
| A13 | `engine/decide.ts:964-1004` `contextOf` | event, state, `env.events` | `Set`s for membership; `.filter` on arrays keeps source order; `otherEvents` keeps `env.events` order minus the unit's own | Stored arrays keep input order, so a stored context re-read by `replay` reproduces the same order. **SET** for the filters | E1 |

### B. Owner resolution (`engine/owner.ts`)

| # | Site | Collection and origin | What is chosen or emitted | What changes with order | Entry |
|---|---|---|---|---|---|
| B1 | `owner.ts:88-90` | `state.bindings` | `find` exact `(bindingId, revision)`, else `find` `(bindingId && current)` | **FIRST**: duplicate rows for the same key (not expected from a store) resolve to the first | E1, E2, E3 |
| B2 | `owner.ts:93` | `state.host` | `find` bill by `billId` | **FIRST** among duplicate bill rows | E1-E3 |
| B3 | `owner.ts:103` `cands.sort(billId, bindingId, view.revision)` | candidates (one per interpretation) | **TOTAL** for distinct `(billId, bindingId, view.revision)`. The key uses the *view's* revision, not the interpretation's: two interpretations that name one binding at different revisions and fall back to the same current view compare equal: **TIE**, follows interpretation order [der]. Order-independence of discovery is pinned by `engine/__tests__/decideOwners.test.ts:163-232` | `owner.list` order feeds `several()` (H8) | E1-E3 |
| B4 | `owner.ts:83-86, relate.ts:37-41` `billerSuffix` | all claims' identifiers; `Set` | one suffix only when the Set has exactly one value | **SET**, order-free | E1-E3 |
| B5 | `owner.ts:96-100` `emailClaims` | `email` events, then their interpretations, then claims, filtered to the same bill | Concatenation in `email` order | Order matters only where read by a `find` (B14, `reportedFailuresOf`); the `.some` readers (`decide.ts:270`, `owner.ts:691`) are order-free | E1-E3 |
| B6 | `owner.ts:112-114` `primaryClaim` | `cand.claims` | `sort(KIND_RANK)[0]`: **TIE** for `failed`/`returned`; supply order picks. Used at `owner.ts:156` (the claim that resolves the event's owner) and `decide.ts:498` (the claim not re-resolved by `refineUnit`) | The primary claim fixes the event's owner and is decided on the event-start resolution; the other claim is re-resolved against the later state. [obs, M06] | E1-E3 |
| B7 | `owner.ts:134-141` `resolveEvent` | `cands` | list in `cands` order; one resolution = `single`, more = `several` with `list` in that order | `several.list` order, H8 | E1-E3 |
| B8 | `owner.ts:161-162` | `cand.claims` | `find` first `past_due` claim | **FIRST** among several `past_due` claims | E1-E3 |
| B9 | `owner.ts:185-186` `resolveStatement` | `occurrencesInOrder(bill)` | `find` first occurrence due on or after the date; `.filter(...).pop()` last due before it | **TOTAL** (sorted by `(dueDate, key)`, `relate.ts:48-51`) | E1-E3 |
| B10 | `owner.ts:193-195, 203-207` | same | `findIndex`, previous element | TOTAL | E1-E3 |
| B11 | `owner.ts:217-220` `receiptCycle` | same | loop, `home = o.key` each time: **LAST** wins (latest due date meeting the test) | TOTAL | E1-E3, E6 (`assignReceipt`) |
| B12 | `owner.ts:253-258` `homeCycle`, `:263-270` `newPaymentCycle`, `:538-551` `assignReceipt` | same | last cycle whose window opened (`homeCycle`); `opened[0]`/`open[0]` first open cycle; `.pop()` | TOTAL; `cycles` option arrays follow due order | E1-E3, E6 |
| B13 | `owner.ts:283, 296-297` `namesScheduled`, `namesReceived`; `:470` | claim `amounts` | `anyAmount(...)`, `amountOf(...)`: first usable amount | **FIRST** within `amounts` (M07) | E1-E3 |
| B14 | `owner.ts:307-313` `reportedFailuresOf` consumed at `:468-473` | `cand.claims`, then `cand.emailClaims`, then `state.reportedFailures` (caller) | `find` the first reported failure that names the receipt; `failedRelation(reported.effectiveDate)` then picks `failed_on_or_before` or `failed_after` | **FIRST**: with two reported failures of the same amount, one dated after the receipt and one on or before it, `[F(11-12), F(11-05)]` gives `failed_on_or_before` / `R9.kept_as_evidence` (ignore) and `[F(11-05), F(11-12)]` gives `failed_after` / `R9.ask` with a `receipt_after_return` card; `replay` agrees with each [obs, `out05.json` `reportedOrder`]. `applyChanges` never writes `reportedFailures` (`engine/state.ts:224` returns it unchanged), so within one call a failure decided earlier reaches later claims only through `emailClaims` | E1, E2 |
| B15 | `owner.ts:337-338` `entryEnded` | `facts.emailPayments` (sorted by `(paidOn, ref)`, `combine.ts:329`) | `find` the first non-accepted email payment linked to the entry; its `endedOn` | **FIRST**. With two ended email payments linked to one entry it reads the first; `combineFacts` reads the last (D3). They disagree [obs, D3] | E1-E3 |
| B16 | `owner.ts:353-359` `heldPayment` | `liveEntries` (in `(paidOn, paymentId)` order); email payments | `find` the first entry that does not match; names only that entry (`paymentId`); `accepted.map(e => e.ref)` | **TOTAL** (stable sorts), but names exactly one differing entry even if several differ | E1-E3 |
| B17 | `owner.ts:381-384` `billAttempts` | `state.attempts` | sort `(effectiveDate, id)` | TOTAL; every later `find` on attempts (B18-B23) therefore reads attempts in that order, not in array order | E1-E3 |
| B18 | `owner.ts:424` | attempts | `find` first withdrawn attempt matching number or amount-and-date; its cycle and id are returned | FIRST (in B17 order) | E1-E3 |
| B19 | `owner.ts:437-438` | attempts | live attempt with the number, else `numbered[0]` | FIRST among attempts sharing a confirmation number | E1-E3 |
| B20 | `owner.ts:446-457` | attempts | `same.length === 1` → that attempt; `> 1` → `at(same[0], 'other_accepted')`, cycle of the first, `attemptIds: same.map(...)` | FIRST fixes `occurrence` for the several-match ask | E1-E3 |
| B21 | `owner.ts:459-462` | attempts | `find` first failed/cancelled attempt matching amount and date | FIRST | E1-E3 |
| B22 | `owner.ts:487-514` | `occurrencesInOrder` x `entriesInOrder` | `tied[]`; `tied[0]` fixes the owning cycle when several entries tie; `paymentIds` sorted by id | TOTAL (both sorted) | E1-E3 |
| B23 | `owner.ts:564-565, 580-584, 591-601` `resolveScheduled` | attempts; cycles; entries | `ended = find` first ended attempt the notice names; `changed = find` first scheduled named attempt whose amount or date differs (becomes `reschedules`); `known = find` first named or equal-amount attempt; first entry of equal amount near the date | FIRST (in B17 order): two scheduled attempts named by one schedule ID decide which one is rescheduled | E1-E3 |
| B24 | `owner.ts:619-678` `resolveCorrection` | `pool`/`linked` in B17 order; `entries` built by `for o of occurrencesInOrder`, `for p of entriesInOrder` | `linked[0]` / `entries[0]` when exactly one; otherwise several | `entries` and `attemptIds` keep that order. `paymentIds: entries.map(...)` is **not** sorted (`owner.ts:686`), while `resolveReceived` and `resolveCredit` sort theirs (`owner.ts:501, 732`); deterministic given host content, differs in order of output | E1-E3 |
| B25 | `owner.ts:680-687` | `[...new Set([...linked occurrences, ...entries occurrences])]` | `occurrences[0]` becomes `occurrence`; `options` in that order | Set insertion order = linked attempts first, then entries | E1-E3 |
| B26 | `owner.ts:706-710, 717-738` `resolveCredit` | attempts; entries | `find` first accepted attempt that matches; `refunded[0]`, sorted `paymentIds` | FIRST for attempts; TOTAL for entries | E1-E3 |

### C. `engine/relate.ts`

| # | Site | What | Order effect | Entry |
|---|---|---|---|---|
| C1 | `relate.ts:15-26` `acceptSigner`, `acceptedSignerOf` | `acceptSigner` tests membership in a Set of the binding's `signingDomains`: order-free (SET). `acceptedSignerOf` is `verdict.verifiedSigners.find(accepted)` | FIRST: with two verified signers that the binding accepts, `decide` records the one the verifier listed first as `acceptedSigner` (`decide.ts:537-538`): `['a','b']` gives `a.example`, `['b','a']` gives `b.example` [obs, `out05.json` `signerOrder`]. `acceptSigner`/trust is unaffected | E1, E2, E6 |
| C2 | `relate.ts:48-51`, `57-60` | `occurrencesInOrder`, `entriesInOrder` | TOTAL, by `(dueDate, key)` and `(paidOn, paymentId)`; pinned by `engine/__tests__/reviewCycle17.test.ts:93-151` | all |
| C3 | `relate.ts:62-64` `cycleOf` | `state.cycles.find(occurrence)` | FIRST among duplicate cycle rows | all |
| C4 | `relate.ts:78-90` `windowOpens` | `reduce` to the latest `paidOn` of counted payments | order-free (max) | E1-E3, E6 |
| C5 | `relate.ts:94-98` `occurrenceOfAttempt` | `allocations.find(live)`, else `allocations[allocations.length - 1]` | FIRST live in array order; with no live allocation the **last in array order**, not the latest by `reversedAt`. Two reversed allocations on different cycles: `[al-a(Nov, reversed 11-05), al-b(Dec, reversed 11-10)]` gives Dec; the same rows reversed give Nov [obs, `out05b.json` `allocOrder`]. `cycleFacts` picks the same attempt's row by `reversedAt` then id (D4) and gives Dec for both orders [obs] | E1-E3, E6 (`watchEnds`) |
| C6 | `relate.ts:106-116` `watchEndsFor` | `findIndex`, next element in due order | TOTAL | all |
| C7 | `relate.ts:141-143, 156-158` `amountOf`, `anyAmount` | `claim.amounts.find(...)` | FIRST; see M07 | all |
| C8 | `relate.ts:186-192` `usualRange` | no collection | none | - |

### D. `engine/combine.ts`

| # | Site | What | Order effect | Entry |
|---|---|---|---|---|
| D1 | `combine.ts:47-57` `correctionFor` | loop over overlays of one payment; later `amountCents` and `paidOn` overwrite | **LAST**. `[overlay(5000), overlay(6000)]` counts the entry as 6000; the reverse order counts 5000 [obs, `out05.json` `overlayOrder`]. Order = `state.overlays` array order (`combine.ts:331-341` keeps it). `applyChanges` `put_overlay` appends (`state.ts:215-216`) and copies amount/date by the same last-wins loop (`state.ts:210-214`) | E1-E3, E5, E6 |
| D2 | `combine.ts:60-70` `overlayFor` | returns the first `failed` overlay of the payment, else the last overlay | FIRST failed, else LAST; failed-vs-confirmed order is pinned (`engine/__tests__/reviewCycle5.test.ts:57-65`), two confirmed overlays are not | same |
| D3 | `combine.ts:98-101` `pairEnded` Map | for each email payment with `linkedTo` and status not `accepted`, `pairEnded.set(e.linkedTo, e.endedOn)` over `emailPayments` sorted `(paidOn, ref)` | **LAST** overwrites. With two ended email payments linked to one entry (`att-1` ended 11-06, `att-2` ended 11-12), `combineFacts` uses 11-12 (balance add-back applies: remaining 20000), while `entryEnded` (B15) returns 11-06. Swap the end dates and `entryEnded` returns 11-12 while `combineFacts` uses 11-06 (remaining 10000) [obs, `out05.json` `pairEnded`]. Whether two attempts can be linked to one entry is unresolved (heldByBilltap's `counts` excludes an entry once one ended pair exists, `combine.ts:194-195`; an explicit `linkedPaymentId` is not so limited) | E1-E3, E5 |
| D4 | `combine.ts:293-297` `lastHeld` Map | per attempt, replaced when `rank` is greater, or equal and id greater; `rank` = `'￿'` for live, else `reversedAt ?? mergedAt` | TOTAL over distinct allocation ids: array order does not matter. Disagrees with C5 | E1-E3, E5 |
| D5 | `combine.ts:299-329` | loop over allocations pushes rows, then `emailPayments.sort(byDateThenId)` | TOTAL by `(paidOn, ref)`; **TIE** for two rows of one attempt (two live allocations of one attempt on one cycle: same `ref`, same date), whose order is allocation array order (the rows differ only in `amountCents`) | all |
| D6 | `combine.ts:102-134` | `billtap = host.payments.map(...)`; `countedPayments`, `flaggedPayments` built by `filter` of that, then `countedEmail` | **OUT**: `countedPayments` (BillTap rows first, in `host.payments` order, then email rows in `(paidOn, ref)` order) and `flaggedPayments` follow the host's payment order [obs: host `[p-1,p-2]` gives `[p-1,p-2]`, `[p-2,p-1]` gives `[p-2,p-1]`, `out05b.json` `countedOrder`/`countedPaymentsOrder`]. The sums derived from them are order-free | E1-E3, E5 |
| D7 | `combine.ts:201-232` `heldByBilltap` | linked accepted email payments first (`taken`), then greedy pairing: `pairable` sorted `(paidOn, ref)`, candidates sorted `(paidOn, paymentId)`, `candidates.find` first untaken equal-amount within 5 days | TOTAL given distinct ids; choice among equal candidates is by date then id, not input order. `notLinkable` Map (`:205-206`) is built from `manualPayments`; a later entry for the same `paymentId` overwrites | E1-E3, E5 |
| D8 | `combine.ts:235-264` `billtapSide` | `some`, nested loops returning false, sums | order-free | E5 |
| D9 | `combine.ts:272-277` `findOccurrence` | first match over bills then occurrences | FIRST for a duplicated occurrence key | all |
| D10 | `combine.ts:283` `attemptsById` Map | `new Map(state.attempts.map(...))` | LAST for duplicate attempt ids | E1-E3, E5 |
| D11 | `combine.ts:364-380` | `needsPlacing`, `withdrawn`, `manual` built by `filter`/`flatMap` of `state.allocations`, `state.pending` | **OUT** in the state arrays' order; read only by `some` and `for ... return false` (`combine.ts:256-258`), so no result of the engine, but they are returned by the exported `cycleFacts` | E5 |
| D12 | `combine.ts:310-311` `scheduledOn` | max of `effectiveDate` over live scheduled allocations; `scheduledCents` sum | order-free | E1-E3, E5 |

### E. `engine/state.ts` (`applyChanges`)

| # | Site | What | Order effect | Entry |
|---|---|---|---|---|
| S1 | `state.ts:82-223` | Changes applied in array order | Later change on the same record overwrites: `apply_statement` deletes `settledAmount` when it sets `expected` (`:147`); `set_closure` / `clear_closure` (`:157-169`); `put_overlay` (`:200-218`). Within one `decide` proposal the emitted order is fixed by the builders; no builder emits conflicting changes on one key (`clear_closure` follows `expected > 0` and `set_closure` follows a zero, `decide.ts:897-904`) | E1, E7 |
| S2 | `state.ts:36-45` `cycleStateOrNew`; `:76-80` `updateCycle`; `:185` | `find`/`findIndex` first cycle row; first bill containing the key | FIRST | E1, E7 |
| S3 | `state.ts:56-71` `updateAttempt`, `updateAllocation` | `map` updates every row with the id | LAST/duplicates only | E1, E7 |
| S4 | `state.ts:184-198` `move_cycle_state` | copies each moved field of `from` to `to` when defined | **LAST**: if two displaced occurrences move onto one successor, the later move overwrites the earlier's fields; move order is F1 (the sorted cycle keys) | E7 (changes emitted by E4) |

### F. `engine/displace.ts`

| # | Site | What | Order effect | Entry |
|---|---|---|---|---|
| F1 | `displace.ts:52` | cycles sorted by `occurrence` (TOTAL) | decides the order of `moves` and `proposals` | E4 |
| F2 | `displace.ts:54, 59` | `input.watchRead.find(billId)`; `bill.occurrences.find(o => (o.replaces ?? []).includes(cs.occurrence))` | FIRST in **host list order** (not `occurrencesInOrder`): two occurrences that both list the key give the first one listed as `successor` [der] | E4 |
| F3 | `displace.ts:60-61` | `here` allocations sorted by id | TOTAL | E4 |
| F4 | `displace.ts:73` | `options = bill.occurrences.filter(open).map(...)` | OUT in host list order: the picker card's `options` and `occurrences` | E4 |
| F5 | `displace.ts:74-80, 90` `byAttempt` Map | one proposal per attempt in the order of `here` (allocation id); the first proposal alone carries `end_hold` and `set_displaced` (`first` flag) | OUT; which proposal carries the cycle-level changes depends on the lowest allocation id | E4 |
| F6 | `displace.ts:78` | `input.attempts.find(id)` | FIRST for duplicate ids | E4 |

### G. Rules, facts, core

| # | Site | What | Order effect |
|---|---|---|---|
| G1 | `rules.ts:51-209, 216-219` `RULES`, `firstMatch` | The first rule in table order whose predicate holds decides; `matchingRules` (`:222`) lists all | **FIRST by design**: table position resolves overlaps (e.g. `R6.past_due.reopen` before `R6.open.alert`). Overlap resolution is tested in `engine/__tests__/outcomeTable.test.ts` (comment at `:231`) |
| G2 | `rules.ts:226` `RULE_BY_ID` Map | rule ids unique | none |
| G3 | `facts.ts:176-197` `checkFacts` | key count and membership | order-free |
| G4 | `core/bankingCalendar.ts:89-92, 103-105, 112-118` | closures normalised by `new Set(...).sort()` and read by membership | order-free (**SET**, **TOTAL**); `closuresAdded`/`closuresRemoved` order does not matter |
| G5 | `core/civilDate.ts`, `core/emailDerived.ts` | no collection order | none |

### H. Fact and proposal builders in `engine/decide.ts`

| # | Site | What | Order effect |
|---|---|---|---|
| H1 | `decide.ts:192-204` `factsOf` (several/none) | `owner.list.flatMap(c => c.cand.claims)`; `.every`, `.some` | order-free |
| H2 | `decide.ts:187, 194, 202` `trustOf` | `views.every(acceptSigner)` | order-free |
| H3 | `decide.ts:245-246, 265, 446, 713, 829, 541, 658-659, 872-873, 907` | `amountOf`/`anyAmount`/`find` over `claim.amounts` | FIRST; M07 |
| H4 | `decide.ts:269-271` | `.some` over claims | order-free |
| H5 | `decide.ts:254` `res.attemptIds[0]` | used only when `relation === 'confirms_scheduled'`, whose `attemptIds` is `[a.id]` (or `[a.id, ...held]` only on the asking branch, which returns another relation) | in the cases that reach it, one id |
| H6 | `decide.ts:324-326` `correctionChanges`; `:840-842` | loops over `state.allocations`, emits `reverse_allocation` per live allocation | **OUT**: order of those changes follows the allocation array; final state does not depend on it |
| H7 | `decide.ts:587-588, 727-731, 770, 778, 611, 621` | `res.attemptIds[0]`, `.map(refTo)` | `attemptIds` carry B17/B20/B24 order; the single-id uses are for `link: 'one'` |
| H8 | `decide.ts:672-674, 676-677, 691` `several()` | `options` from `list` in B3 order; `billIds = [...new Set(...)]`; `claim = list.flatMap(r => r.cand.claims).find(c => c.kind === unit.kind)`, then `amountFields(claim)`; effects per bill | **FIRST** claim of that kind among candidates in sorted candidate order decides the card's `amountCents` and `paidOn`. The `options`, `billIds`, `occurrences` and `effects` arrays are OUT in that order |
| H9 | `decide.ts:654` `entriesOn` | `.map(paymentId).sort()` | TOTAL |
| H10 | `decide.ts:915-929` `statementChanges` loop | `for o of occurrencesInOrder(bill)` emits `earlier_open` cards or `set_closure` changes | OUT in due order (TOTAL) |
| H11 | `decide.ts:907, 891` | `claim.amounts.find(zero past_due)`; `amountOf(['minimum_due'])` | FIRST |

**Searched and found order-independent (derived):** Set-membership in `trustOf`, `billerSuffix`, `acceptSigner`, `contextOf`, `windowOpens`' max, `billtapSide`, `cycleFacts`' sums and `scheduledOn` max, `bankingCalendar`.

**Surprises.** (1) Four different "latest allocation" or "last overlay" rules exist (C5 positional, D4 by `reversedAt`, D1 last overlay, D2 first failed else last) and C5/D4 and B15/D3 disagree on the same data. (2) `compareUnits` carries a third key component that is never compared (`decide.ts:91-97`); supply position is not part of any key, it is stable-sort residue. (3) `Array.prototype.sort` stability is relied on at A1, A5, A6, B3, B6, D5. The test runtime (Node, `package.json` `engines >=22`) is stable; the shipping runtime is Hermes whose conformance is "host obligation H-10" (`context/CONTRACTS.md:96`), and stability there is not shown by this repository (unresolved).

**Tests that touch these sites:** discovery order of interpretations `decideOwners.test.ts:163-232`; host order of entries `reviewCycle17.test.ts:93-151`; overlays failed-vs-confirmed `reviewCycle5.test.ts:57-65`; cross-event kind order `decideCorrections.test.ts:372-414` (S-35); statement-before-past-due `decideStatements.test.ts:167-260`; `reviewCycle3.test.ts:36-45` (cancel and schedule in either event layout); two corrections in an earlier sender's event decided and replayed without throwing `reviewCycle5.test.ts:79-93` (asserts no throw only). Not found in tests: any reorder of `claims` inside one interpretation, of `amounts`, of `verifiedSigners`, of `state.overlays` with two confirmed overlays, of `state.allocations`, of `reportedFailures`, of `host.payments` for `countedPayments`, of `watchRead.occurrences` (`grep` for reordered fixtures and for claims with two same-kind entries).

**Coverage line.** Files read in full: `engine/{types,decide,owner,relate,combine,state,displace,replay,rules,facts,index}.ts`; `core/{bankingCalendar,civilDate,emailDerived}.ts` (searched, with the order-sensitive parts read); `ports/host.ts`, `ports/feat002.ts`, `records/records.ts` lines 40-125, `app/types.ts` 60-130. Searches: the pattern set above over `src/engine` and `src/core`; `grep -rn "from '.*engine"`; `grep "reportedFailures\|statementLabel\|amountLocator\|eventKey"` over `src`. Tests grep'd: all of `engine/__tests__`. Git history not read (not asked). Reproductions: `out05.json`, `out05b.json`.

---

## M06: order in which an email's claims are decided

**Reach:** path **observed and derived**; same-rank table **observed** for the scenarios listed (it does not enumerate every state); replay **observed** for the cases listed.

### The path, in order (`decide`, `engine/decide.ts:100-135`)

1. `envOf(input)` (`:53-64`) and `stateOf(input)` (`:66-72`): the state is the input's arrays; `reportedFailures` is copied only when present.
2. **Provisional units from the starting state** (`:105-107`): for each event in `input.events` order, `resolveEvent` (`owner.ts:131-141`) resolves one owner per event: it takes the event's candidate bindings (sorted B3), resolves each candidate by its **primary claim** (`owner.ts:155-164`, `primaryClaim` `:112-114`), and returns `single` (exactly one candidate resolved), `several` (more than one) or `none`. `unitsOf` (`decide.ts:75-89`) turns the owner into units: under a single owner one unit per claim of the candidate's interpretation, sorted by `KIND_RANK`, keyed `<eventIndex>:<kind>`; with several open cycles only the first claim, keyed `<eventIndex>:owner` (A2); under `several`/`none` one unit of the `SEVERAL_PRECEDENCE` kind, keyed `<eventIndex>:owner`, with `claim: null`.
3. **Order:** `provisional.sort(compareUnits)` (`:107`): key `[KIND_RANK[kind], eventIndex]` (`:91-97`; rank: statement 0, past_due 1, failed 2, returned 2, cancelled 3, received 4, scheduled 5, credit 6, `owner.ts:68-70`). "Kind rank, `effectiveDate`, `kind`, supply position" are **not** all keys: `effectiveDate` and `kind` (beyond rank) are never read by the comparator; supply position is only the tie residue of a stable sort.
4. **Per provisional unit `p`** (`:111-125`): at the first unit of an event, re-resolve the event's owner against the state the earlier units left (`:113-117`) and cache it in `resolved` (A7). `now` = the cached units not yet decided whose kind is `p.kind`, or all undecided ones when the re-resolved units have no unit of `p.kind` (`:118`); each `now` unit, in `compareUnits` order (ties: array order), is added to `decided`, passed to `decideUnit` against the **current** state, and then `state = applyChanges(state, proposal.changes, proposals.length - 1)` (`:123`).
5. **Units gained on re-resolution** and not in the provisional list are decided last (`:127-133`).
6. `decideUnit` (`:506-532`): `refineUnit` (`:490-503`) keeps the unit's owner for the primary claim, for `past_due`, and for a statement due on/after its date; for any other claim of a single owner it re-resolves **that claim** on its own via `resolveCandidateFor` (`owner.ts:167-175`) against the state it is decided in, falling to owner `none` if that gives null. Then `factsOf` (`:177-218`), `firstMatch` (`rules.ts:216-219`), `buildProposal` (`:573-628`), `withSigner` (`:534-546`), `contextOf` (`:964-1004`).
7. Return the proposals in decision order.

**State changes on the path** (trigger, before → after, observer): every `Change` of every proposal is applied in order by `applyChanges` between units (`:123, 132`). Which later units read them: owner resolution of every later event and the per-claim re-resolution (`owner.ts` readers of `state.attempts`, `state.allocations`, `state.overlays`, `state.cycles`), `isOpen`/`combinedOf` (open or settled cycles, `relate.ts:67-71`), `matchAmount`, `isClosed`/coverage in `correctionFacts` (`decide.ts:419-442`, which applies the candidate changes to a copy, `:429`), `pastDueFacts` (`:444-469`), `statementChanges` (`:882-887`, `cycleOf(...).statementDate`/`closedBy`), `windowOpens` (statement date and payments of the previous cycle). **Not** updated by `applyChanges`: `host`, `pending`, `reportedFailures` (`state.ts:224`). Within one call a decided failure that tied to no payment is therefore seen by later units only through `emailClaims`/`cand.claims` of the same email.
There is no state change in `resolveEvent` itself (it is pure over its arguments).

### Equal units

- Two units of equal rank and different `eventIndex`: lower `eventIndex` first (`:96`).
- Equal rank and equal `eventIndex` (same interpretation, `failed` vs `returned`): comparator returns 0; the result keeps array order. Array order is: `input.events` flatMap order, within an event the order of `unitsOf` (A1: stable sort of `cand.claims` by rank, so supply order of the claims).
- Equal `eventKey`: two claims of one kind in one interpretation produce two units with the same `eventKey` (`:83`). In the first-pass `now` filter both are undecided so both are decided (`:118-120`), in that order. `DD-47` says repeated keys in one interpretation are refused (`design/FEAT-001-design-04_DECISIONS.md`, DD-47 row); nothing in `src` enforces it (`grep eventKey` in `store`, `records`, `core`, `app`, `ports` shows only the field definitions at `records/records.ts:101, 139, 143`).

### Same-rank combinations: outcome table

Observed with `decide` and `replay` in the scratch copy (`/tmp/ep-repro/out06.json`). Setup S1: bill-A fixed, one open occurrence due 2026-11-15 owed 100.00; accepted reported attempt `att-1` 100.00 dated 2026-10-10 with number C1, allocated to the occurrence (so the cycle is settled, i.e. "closed"); one verified interpretation of the bound sender holding two claims of 100.00 `paid`-meaning (label source) with the dates shown; read 2026-10-20. "F" = `failed` claim, "R" = `returned` claim. Each row: decisions in order, `rule`, then the `set_attempt_status` written (lifecycle, `endedOn`).

| Supply order | Dates (F, R) | Decision 1 | Decision 2 | `att-1` after |
|---|---|---|---|---|
| F, R | F 10-12, R 10-14 | F: `reopen` `R6.failed.reopen`; `set_attempt_status(failed, **10-12**)`, `reverse_allocation`, `payment_reopened` high | R: `ignore` `R6.already_ended`, `attach_evidence` | failed, endedOn 10-12 |
| R, F | F 10-12, R 10-14 | R: `reopen` `R6.failed.reopen`; `set_attempt_status(failed, **10-14**)` | F: `ignore` `R6.already_ended` | failed, endedOn **10-14** |
| F, R | 10-12, 10-12 | F reopen, endedOn 10-12 | R already_ended | 10-12 |
| R, F | 10-12, 10-12 | R reopen, endedOn 10-12 | F already_ended | 10-12 |
| F, R | F 10-14, R 10-12 | F reopen, endedOn **10-14** | R already_ended | 10-14 |
| R, F | F 10-14, R 10-12 | R reopen, endedOn **10-12** | F already_ended | 10-12 |
| F, R | F 10-12, R 10-08 (R before the payment's date) | F reopen, endedOn 10-12 | R: **`alert` `R6.open.alert`** (`payment_failed` high; no change; the cycle is open after F; R no longer ties to a payment) | failed, 10-12 |
| R, F | F 10-12, R 10-08 | R: **`reconcile` `R6.failed.reconcile`** (`which_payment_failed` card, `payment_needs_review`; R ties to no payment, `link: none`, cycle closed) | F: `reopen` `R6.failed.reopen`, endedOn 10-12 | failed, 10-12 |

Variants, same dates relations 1-3 (F<R, F=R, F>R) on other starting states (all observed):
- **Open cycle** (owed 200.00, payment 100.00): decision 1 is `alert` `R6.open.alert` with `set_attempt_status` for the supply-first claim (endedOn = that claim's date), decision 2 `ignore` `R6.already_ended` (`attach_evidence`). The date written again follows supply order.
- **No payment at all**: both claims are `alert` `R6.open.alert`, in supply order, no state change, for every date relation.
- `failed` then `cancelled`, or `cancelled` then `failed` (ranks 2 and 3): `failed` is decided first in both supply orders (`reopen`), `cancelled` second (`already_ended`).

Result of supply order for same-rank claims, summarised: it decides which claim's `effectiveDate` is stored as the attempt's `endedOn` (`engine/state.ts:116-118`), which claim is the primary (decided on the event-start resolution) and which is re-resolved against the state the first one left, and, when the two dates relate to the linked payment differently, the outcomes themselves (rows 7-8: `reopen`+`alert` versus `reconcile`+`reopen`). `endedOn` is later read as the failure date by `combineFacts`' add-back test (`combine.ts:153-156`) and by `entryEnded` (`owner.ts:337-338`).

**Same kind twice (observed):** `[F(10-12, 100.00), F(10-13, 50.00)]` in one interpretation returns two proposals both keyed `0:failed`: decision 1 `reopen`; decision 2 `alert` `R6.open.alert`. `replay` of decision 2 returns `ignore`/`R6.already_ended`, not `alert`, because `replay` picks the first claim of the recorded kind (`replay.ts:43, 49`): **replay and decide disagree for the second claim**. For two identical claims both replays agree. Reach: observed for these two cases.

### Replay (`engine/replay.ts:24-61`)

1. Rebuild `env` from the stored context (`:26-39`): verdict supplied by the caller; `setAside` becomes `setAsideReason: 'replayed'`; `events` = this event then `ctx.otherEvents`.
2. `unitsOf(event, resolveEvent({ event, state: ctx.state, ...}))` (`:42`): owner re-resolved against `ctx.state`, which is the state the unit was decided in (after earlier units' changes), not the email's starting state.
3. Pick the unit: `claimKind === null` → the unit with `claim === null`; else `units.find(u.kind === claimKind && u.claim !== null)` (`:43`).
4. If the stored `unitOwner` is `single` and the re-resolved event no longer gives a single-owner unit for that claim, rebuild a unit from the candidate named by the stored binding and revision with a placeholder owner (`:46-57`; `decideUnit` then re-resolves it through `refineUnit`).
5. `decideUnit(unit, ctx.state, env, 0)` (`:59`); return outcome, rule id and facts. If no unit is found it throws (`:58`).
Differences from `decide`: no provisional ordering and no `decided`/`resolved` bookkeeping; the event owner is resolved once at the decision's own state; `unitOwner` is the only recorded memory of the owner at decide time. `contextOf` records `unitOwner` from the **given** (pre-`refineUnit`) owner (`decide.ts:977-979`).

**Tests pinning unit order:** returned (event 1) decided before received (event 0): `decideCorrections.test.ts:372-414` (S-35; asserts two proposals, `1:returned` reopen first, then the receipt); statement before past due regardless of supply order, `[past_due, statement]`: `decideStatements.test.ts:227-251` (S-32) and S-28 `:167-225` (`0:past_due` decided second); two events (cancel, schedule) both layouts `reviewCycle3.test.ts:36-45`; a return and a receipt in one event `reviewCycle1.test.ts:125-140`; a later proposal refers to a record an earlier one created `reviewCycle1.test.ts:187-200`; S-38 `decideOwners.test.ts:215-232`. No test pins the supply order of two same-rank claims, nor replay of a second same-kind claim; `reviewCycle5.test.ts:79-93` (returned + cancelled of an earlier sender) asserts only that `run()` and the replay check do not throw.

**Contradictions / disconfirming cases checked.** The mission's key list "(kind rank, `effectiveDate`, `kind`, supply position, other)": checked in the comparator and `unitRank`: only rank and `eventIndex`. Checked whether `now.sort(compareUnits)` can reorder across kinds: it sorts a filtered array of one kind, or of all undecided units when none has `p.kind`.

**Coverage line.** `engine/decide.ts` 1-135, 490-546, 964-1004; `engine/owner.ts` 1-175; `engine/replay.ts`; `engine/state.ts`; `engine/rules.ts`; scratch runs `repro06` (`out06.json`: 18 supply/date scenarios, 3 starting states); tests grep'd in all of `engine/__tests__`. Not read: git history.

**Surprised by.** The `now` filter's second disjunct (`decide.ts:118`) decides all of an event's undecided units at the turn of whichever provisional unit first meets an owner that changed, out of rank order.

---

## M07: which amount a claim is read as

**Reach: enumerated** for the sites that read `claim.amounts` in `src` (grep `amountOf|anyAmount|statementAmount|\.amounts|amountFields` over `src/engine`: 49 hits, all listed). Effects marked [obs]/[der] as in M05.

### The readers

- `amountOf(claim, meanings)` (`engine/relate.ts:141-143`): first element of `claim.amounts` whose `meaning` is in the list, `currency === 'usd'`, `amountCents !== undefined`. **FIRST by array position**, not by order of the `meanings` list.
- `anyAmount(claim)` (`engine/relate.ts:156-158`): first usable amount of any meaning.
- `statementAmount(claim, bill)` (`engine/decide.ts:280-286`): see M08.
- Direct reads of `claim.amounts`: `decide.ts:299` (statement `generic` test), `:907` (zero past due).

An **unusable** amount (currency other than `usd`, or no `amountCents`) is skipped by `amountOf`/`anyAmount`; the next amount is read. If no amount is usable, `amountOf` returns undefined. Exceptions: `decide.ts:299` counts any non-`past_due` amount with `amountCents` defined without checking currency (observed effect: M08 row "unsupported currency + D"); the past-due readers turn "none" into `0` (`decide.ts:446, 936`).

### The sites, with each consumer chain

| # | Site | Accepts | Several usable amounts | Unusable or none | Consumer chain |
|---|---|---|---|---|---|
| 1 | `decide.ts:245-246, 256` (`receivedFacts`) | `paid` → `paid` flag; `paid ?? anyAmount` → source | first `paid`; with no `paid`, first of any meaning | `paid: false`; source from any amount, else `generic` (`sourceOf`, `:164-174`) | `source`, `paid` → `autoEvidence`/`R9.auto` (`rules.ts:40-41, 190-197`) → Auto or Ask; stored in `DecisionInputs.facts` (`types.ts:253-257`) |
| 2 | `decide.ts:259` | `paid?.amountCents` only | first `paid` | undefined → `match: 'no_basis'` (`relate.ts:168`) | `match` → `R9.auto` (needs `equal`/`in_range_on`), `confirmMatch` (`rules.ts:49`), `askCard` branches (`decide.ts:805-824`) |
| 3 | `owner.ts:388` (`resolveReceived`) | `paid` only ("never an amount due", `:387`) | first `paid` | undefined → no payment tie by amount (steps 2-4 skipped) | which known payment/entry the receipt is, `relation`, `attemptIds`, `paymentId(s)` (`owner.ts:386-529`) → facts → rules and cards |
| 4 | `decide.ts:713` (`autoChanges`) | `paid ?? any ?? 0` | first `paid`, else first any | `0` | `create_attempt.amountCents`, `allocate.amountCents` (`:745-750`), `variableSettlement(amount)` → `set_settled_amount` (`:699-709, 751`), card `payment_row.amountCents` (`:753-756`); for `R9.same_payment` only `variableSettlement` reads it (`:730`) |
| 5 | `decide.ts:808` (`askCard`) | `paid` | first | undefined → plain `partial` card | `card_below_balance` vs `partial` (`:806-813`) |
| 6 | `decide.ts:658-661` (`amountFields`) | **any meaning** | first usable of any meaning | `paidOn` only, no `amountCents` | `amountCents`/`paidOn` of every card built from a claim: `reconcile` (`:610`), `review` (`:619`), several-owner cards (`:677`), `askCard` base (`:763`). Shown on the card |
| 7 | `decide.ts:265, 273-275` (`scheduledFacts`) | `scheduled ?? any` | first `scheduled`, else first any | `source: generic`, `money: no_basis` | `source`, `money` (`holdMoney`, `relate.ts:195-212`) → `R8.pending`/`R8.notice` (`rules.ts:158-166`) |
| 8 | `decide.ts:829` (`scheduledChanges`) | `scheduled ?? any` | same | undefined: no `create_attempt`/`reschedule_attempt` (`:834, 850`) | `create_attempt.amountCents`, `reschedule_attempt.amountCents`, `allocate.amountCents` (`:836-861`) |
| 9 | `owner.ts:557` (`resolveScheduled`) | `scheduled ?? any` | same | `states` false (`:578`): no change detection | `reschedules`, `known`, entry tie (`:578-601`) |
| 10 | `owner.ts:282-283` (`namesScheduled`) | correction: `anyAmount`; scheduled claim: `scheduled ?? any` | first | undefined → `a !== undefined` false: not the same payment | `current` fact of a scheduled claim (`decide.ts:269-271`), `link: same_email` (`owner.ts:691-692`) |
| 11 | `owner.ts:296-297` (`namesReceived`) | correction: `anyAmount`; receipt: `paid` | first | no tie | `link: same_email` (`owner.ts:691-692`) |
| 12 | `owner.ts:631` (`resolveCorrection`) | `anyAmount` (**any meaning**) | first | undefined: no amount tie (only number/schedule ID ties) | `linked`/`entries` → `link`, `attemptIds`, `paymentId(s)` → rules `R6.*`, `correctionChanges` |
| 13 | `owner.ts:470` (reported failures) | `anyAmount(f)` vs the receipt's `paid` | first | no tie | `relation` `failed_on_or_before`/`failed_after` (B14) |
| 14 | `owner.ts:705` (`resolveCredit`) | `credit ?? any` | first | undefined: no amount tie | `existing`/entry/home owner, `matchesPayment` (`decide.ts:216`) |
| 15 | `decide.ts:446, 936` (past due) | `past_due` only | first | `?? 0` | `contradicts = amount > after` (`:464-467`); `set_balance_assertion.amountCents` (`:939`); card `past_due_after_payments.amountCents` (`:945`). `amount` is 0 only when `contradicts` is false (0 is never greater), so no balance assertion with the substituted 0 is written by `pastDueChanges` (it runs only for `reopen`/`alert`, which need `contradicts`) [der] |
| 16 | `decide.ts:541` (`withSigner`) | meaning by claim kind: `received` → `paid`, `scheduled` → `scheduled`, `credit` → `credit`, other kinds none; then `?? anyAmount` | first | none | `templateDigest` (template source) and `ownerLocator` (locator id, else template digest) on the recorded `DecisionProposal` (`:542-544`) |
| 17 | `decide.ts:280-303, 872-891` (statement) | see M08 | | | `StatementFacts.amount`, `apply_statement.expected`, `minimumDueCents` |
| 18 | `decide.ts:907-910` | `past_due`, `=== 0`, usd | first matching | none | eligibility to settle earlier open cycles (`:911-929`) |
| 19 | `decide.ts:299` | any non-`past_due` amount with `amountCents` defined (no currency test) | any | none | `StatementFacts.amount: 'generic'` when `statementAmount` is undefined |

`decide.ts:216` (credit facts) and `:187-217` do not read an amount.

### Where two sites read "the amount" of one claim and can differ

- **D1. Card amount vs paid amount (received claim).** Receipt `[due 50.00 (first), paid 75.00]`: facts `paid: true`, `match: below` and `ownerLocator` use 75.00 (sites 1, 2, 3, 16), the Ask card shows `partial:5000`, i.e. 50.00 (site 6) [obs, `out05.json` `amountSites.due5000_then_paid7500_ask`]. Reordered `[paid, due]` the card shows 75.00.
- **D2. Multiple `paid` amounts.** `[paid 100.00, paid 75.00]` → Auto, `create_attempt` 100.00; `[paid 75.00, paid 100.00]` → Ask `partial`, 75.00 [obs, `two_paid_*`]. The first-listed amount decides.
- **D3. Receipt with no `paid` amount** (`[due 100.00]`): `paid: false`, `match: no_basis`, card `ask` shows 100.00 (display, as the design says "its first amount for display", `design/FEAT-001-S3-DESIGN-NOTES.md:75-76`), and `ownerLocator` records the **due** amount's locator `LD` (site 16's `?? anyAmount`) [obs, `no_paid_only_due`].
- **D4. Statement.** Expected amount from `statementAmount` (M08); recorded `ownerLocator`/`templateDigest` come from `anyAmount` (first usable of any meaning, site 16), e.g. a `past_due` or `due` amount listed first; `minimumDueCents` from a separately-read `minimum_due` amount that is tested for qualifying separately (`decide.ts:891`), and only written inside the branch that needs the chosen amount to qualify (`:888`); `StatementFacts.amount` is derived from the chosen amount, with a `generic` fallback that ignores currency (site 19). [der for the digest/locator difference; the other two [obs] in M08]
- **D5. Failed/returned/cancelled.** Sites 12, 13, 10, 11 and `amountFields` all use `anyAmount`, so they agree with each other; none filters by meaning. A correction claim carrying `[balance 200.00, paid 100.00]` is read as 200.00 everywhere [der].
- **D6. `minimum_due` target fallback** reads `[statement_balance, due]` by array position (M08).
- **D7. Past-due claim:** amount by `amountOf(past_due)` (site 15) while the cards for `reconcile`/`review` on the same claim show `anyAmount` (site 6) [der].
- **Scheduled** is consistent across sites 7-10 and 16 (`scheduled ?? any`), but the card (site 6) uses `anyAmount` only [der].

### Meaning per claim kind: what the engine reads, and where the allowed set is defined

| Kind | Meanings the engine reads | Meanings the spec/design says it carries |
|---|---|---|
| `received` | `paid` (ties, match, Auto, recorded amount); any (display, source, locator) | "A received claim takes its amount only from a paid amount" (`context/specs/BillTap-Email-Payment-Detection/02-Detection-and-trust.md:237`) |
| `scheduled` | `scheduled`, else any | notes item 8 (`design/FEAT-001-S3-DESIGN-NOTES.md:73-74`) |
| `credit` | `credit`, else any | same |
| `failed`, `returned`, `cancelled` | any (no meaning filter) | notes: "its one amount whatever its meaning" (`:74-75`); tests use `paid`, and `scheduled` for the cancellation of a scheduled payment (`decideCorrections.test.ts:210`); the handoff says "a payment claim carries exactly one paid, scheduled, failed or credit amount" (`design/FEAT-001-design-08_HANDOFF.md:195`) but **`failed` is not a value of the meaning enum** (`records/records.ts:105`) |
| `past_due` | `past_due` | tests `loc(.., 'past_due')` |
| `statement` | `statement_balance`, `due`, `minimum_due` (selection and `generic` test); zero `past_due` (`:907`); `past_due` excluded from the `generic` test (`:299`); `balance` never selected | handoff: "a statement may carry several, for example statement balance, minimum due and an explicit $0.00 past due" (`:195`); `03-Decisions-and-scheduling.md:63` |

The only machine-readable definition is the enum `paid | due | statement_balance | minimum_due | balance | past_due | scheduled | credit` (`records/records.ts:105`) attached to **every** kind alike; no validator relates a kind to its allowed meanings or limits the count of amounts per claim (`records/schema.ts` is generic; `grep amounts` over `store`, `records`, `core`, `app`, `ports` outside the schema field finds nothing). The parser ("the production parser", `extractClaims`, `context/specs/.../06-Contracts-and-ownership.md:36`) and the evidence seam are not in this repository (`grep extractClaims` over `src` returns nothing): which kind×meaning pairs can arrive is therefore **unresolved** from this repo. `BindingRevisionView.statementLabel` (`engine/types.ts:27`) is never read by the engine (`grep statementLabel src/engine` finds only the type).

**Tests:** `decideOutcomes.test.ts:79-90` (no paid amount: asks, nothing pre-filled, card `amountCents` undefined), `reviewCycle1.test.ts:47-62` (a `due` amount never confirms a scheduled payment, generic never confirms), `matching.test.ts:236-282` and `decideOutcomes.test.ts:178-215` (minimum vs balance), `decideStatements.test.ts:280-316` (S-36), `reviewCycle14.test.ts:99-118`. No test gives a non-statement claim two usable amounts (grep for claims with two amounts: only the statement cases `reviewCycle6.test.ts:75`, `reviewCycle13.test.ts:53`, `decideStatements.test.ts:151, 289-295`), and no test pins D1-D3.

**Coverage line.** `grep -n "amountOf\|anyAmount\|statementAmount\|\.amounts\|amountFields\|qualifies(\|sourceOf" engine/*.ts`; reads of `decide.ts`, `owner.ts`, `relate.ts`; `records/records.ts:100-110`; the specs and design notes quoted; scratch runs `repro05` (`amountSites`) and `repro08`. Git history not read.

---

## M08: a bill's statement amount and a card's target amount

**Reach:** path **derived and observed**; the outcome table below is **enumerated** for the combinations stated (three tracking settings x subsets of statement balance, amount due, minimum due, with locator-sourced amounts under a bill whose binding has no template, so no stamp condition applies), **observed** with `decide`.

### Inputs read

- **Tracking setting:** `HostBill.cardTarget` (`ports/host.ts:62-66`: `'statement_balance' | 'minimum_due'`, optional, "card bills; statement balance unless the user picks the minimum" per `context/specs/.../07-BillTap-App-Integration.md:308`) of the candidate's bill, `res.cand.bill` (`decide.ts:295, 872`). It comes from the host read (`state.host`); the environment (`DecideEnv`) carries no setting. When absent (a non-card bill, or "absent in BillTap until H-06", `design/FEAT-001-design-08_HANDOFF.md:547`) the third branch applies.
- **The claim's amounts** and their `meaning`, `source`, `locatorId`, `templateDigest`, `currency`, `amountCents` (`records/records.ts:103-107`).
- Also read by `statementChanges`/`statementFacts`: binding `autoBasis.digest` (`decide.ts:288-291`), freshness (`:162`), `directoryEntryId` (`:161`), `plainTextAgrees` (`agrees`), `uncertain` (`isUncertain`, `:155-159`), `statementDate` from the claim's `dateMeaning` (`relate.ts:151-153`), the cycle's stored `statementDate`, balance assertion and closure (`:882-887, 365-395`), `res.cand.view.statementSeen` (`:900`).

### `statementAmount` (`decide.ts:280-286`)

```
cardTarget === 'minimum_due'      : amountOf(['minimum_due']) ?? amountOf(['statement_balance','due'])
cardTarget === 'statement_balance': amountOf(['statement_balance']) ?? amountOf(['due'])
otherwise (cardTarget undefined)  : amountOf(['statement_balance']) ?? amountOf(['due']) ?? amountOf(['minimum_due'])
```
Every `amountOf` is the first usable matching element in `claim.amounts` order (`relate.ts:141-143`). In the `minimum_due` fallback the list `['statement_balance','due']` is **one** `find`, so when the claim has no `minimum_due` amount, the **first-listed** of its `statement_balance` and `due` amounts wins; it is not a preference for the balance. In the other two branches the balance is preferred over `due` by the `??` chain.

### Where its result goes

1. `statementFacts` (`decide.ts:293-303`): `amount = 'none'` if there is no chosen amount and no non-`past_due` amount with `amountCents`; `'generic'` if chosen is not `qualifies` (locator source, or template source with digest equal to the binding's `autoBasis.digest`, `:288-291`) or if only an unchosen non-`past_due` amount exists (no currency test); `'qualifying'`; `'qualifying_zero'` when chosen is exactly 0.
2. `statementChanges` (`decide.ts:867-931`): `sets = (amount is qualifying/qualifying_zero) && agrees && !uncertain && (!templateBinding || stampFresh)` (`:870-871`). The change `apply_statement` is pushed unless the statement is older than the cycle's stored statement (`:882-883, 893`). If `sets && chosen.amountCents !== undefined && !staleBalance` (`:888`): `expected = { amountCents: chosen.amountCents, basis }` with `basis = 'minimum_due'` only when `cardTarget === 'minimum_due'` **and** the chosen amount's meaning is `minimum_due`, else `'statement'` (`:889-890`); and `minimumDueCents` from `amountOf(['minimum_due'])` only if that amount `qualifies` (`:891`). If the chosen amount is `> 0` and the cycle was closed `nothing_due`, `clear_closure` (`:897-899`). If `sets && amount === 'qualifying_zero' && !staleBalance`, `set_closure(nothing_due, asOf: statementDate)` and `end_hold` (`:901-905`). Zero `past_due` handling for earlier cycles is `:906-929`, independent of the chosen amount.
3. `applyChanges` (`state.ts:142-151`): `cs.expected = {amountCents, basis, decisionId: null}` and **deletes `settledAmount`**; `cs.minimumDue`; `cs.statementDate`.
4. Consumers of `CycleState.expected`: `cycleFacts` (`combine.ts:350-357`: `settledAmount` first, else `expected`, basis copied) → `combineFacts`: when a balance assertion exists, remaining = balance + add-back - later payments, otherwise **with an expected amount** remaining = `max(0, expected - sum(counted payments))` (`combine.ts:146-168`), `owedCents = expected.amountCents` (`:171`). `matchAmount` treats a cycle with `expected`/`settledAmount`/`balanceAssertion` as statement-backed and compares the receipt with `remainingCents` (`relate.ts:171-176`). `variableSettlement` is skipped when `expected` exists (`decide.ts:701`). `holdMoney` uses `matchAmount` (`relate.ts:195-212`). `displace` treats `expected`/`minimumDue` as email state (`displace.ts:44-46`) and `move_cycle_state` carries both (`state.ts:27-30`). The stored `basis` value is **not read by any engine decision** (`grep basis` over `engine`: copied at `combine.ts:353-356`, written at `decide.ts:889-890`, typed at `app/types.ts:91`).
5. Consumers of `CycleState.minimumDue`: only `askCard` (`decide.ts:807-813`): for a `below` receipt on a bill with `cardTarget !== undefined`, with a stored minimum and `paid >= minimum`, the `card_below_balance` card (actions paid_minimum, record_partial, whole_bill), otherwise `partial`. `balanceAssertion`: `set_balance_assertion` is written by `pastDueChanges` and `unclose`, **not** by `statementChanges`. Closures: `set_closure nothing_due` as above; `closedBy` makes `combineFacts` return owed 0, settled (`combine.ts:139-144`).
6. The statement's own recorded `ownerLocator`/`templateDigest` are `anyAmount`'s (M07 D4), not `chosen`'s.

### Outcome table (observed)

Scratch: `repro08.test.ts` → `/tmp/ep-repro/out08.json` (22 claim shapes x 3 settings). Bill: one open occurrence owed 200.00; verified statement dated 2026-10-28 with locator-sourced amounts; SB = 120.00, D = 90.00, MD = 30.00 unless stated. "expected" is the `apply_statement.expected` written; "min" is `minimumDueCents`; "remaining" is `combinedOf(...).remainingCents` after applying; "next" is the decision for a later verified paid receipt of 30.00 on the same cycle.

| Amounts on the claim (array order) | `cardTarget` absent | `statement_balance` | `minimum_due` |
|---|---|---|---|
| SB | expected 120.00 `statement`; min none; rem 120.00 | same | same |
| D | expected 90.00 `statement` | same | same |
| MD | expected **30.00** `statement`; min 30.00; next: `auto` `R9.auto` | `amount: generic`, **no expected, no min** (balance unchanged 200.00) | expected 30.00 `minimum_due`; min 30.00; next `auto` |
| SB, D | 120.00 | 120.00 | 120.00 `statement` (SB first) |
| D, SB | 120.00 | 120.00 | **90.00** `statement` (D first) |
| SB, MD | 120.00; min 30.00 | 120.00; min 30.00; next: `ask` + `card_below_balance` | **30.00 `minimum_due`**; min 30.00; next `auto` |
| D, MD | 90.00; min 30.00 | 90.00; min 30.00; `card_below_balance` | 30.00 `minimum_due` |
| SB, D, MD (any order of the three) | 120.00; min 30.00 | 120.00; min 30.00; `card_below_balance` | 30.00 `minimum_due`; min 30.00 |
| none / `balance` only | no amount / generic; nothing written; remaining 200.00 | same | same |
| SB generic + MD locator | `generic`, nothing written | `generic`, nothing written | expected 30.00 `minimum_due` (the minimum qualifies) |
| SB locator + MD generic | 120.00; min not written | 120.00; min not written; next `partial` | `generic`, **nothing written**: chosen is the generic MD; the qualifying SB is not used |
| SB = 0, MD = 30.00 | `qualifying_zero`: expected 0, `nothing_due` closure, min 30.00 | same | expected **30.00** `minimum_due` (SB ignored) |
| SB = 120.00, MD = 0 | 120.00; min 0 | 120.00; min 0; `card_below_balance` | `qualifying_zero`: expected 0 `minimum_due`, `nothing_due` closure |
| MD = 0 only | expected 0, closure | generic, nothing | expected 0, closure |
| D = 0, SB = 120.00 (D first) | 120.00 | 120.00 | **expected 0 `statement`, `nothing_due` closure** (D first and no MD) |
| SB with no `amountCents`, D | 90.00 | 90.00 | 90.00 |
| SB unsupported currency, D | 90.00 | 90.00 | 90.00 |
| SB 120.00 then SB 110.00 | 120.00 | 120.00 | 120.00 |
| MD 30.00 then MD 25.00 | 30.00 | `generic` | 30.00 |

All decisions were `statement` / `R7.statement`. The unconditional rows: when `statementAmount` is undefined no `expected` is written and the cycle's remaining stays BillTap's (200.00, basis `billtap`). When `statement_balance` tracking meets a statement carrying only the minimum, the minimum is **not** stored either (`:888` encloses `:891`), so the later `card_below_balance` card cannot occur for that cycle (it requires a stored `minimumDue`). With `cardTarget` absent, a minimum alone sets the expected amount.

**Requirement text read as context** (not as proof of behavior): A28 (3) "A card tracked by its statement balance expects the statement balance, else the amount due; a minimum alone never stands for it" (`design/FEAT-001-S3-DESIGN-NOTES.md:711-713`); "Expected amount" (`:320-323`): "A card bill (`cardTarget` set) with target `minimum_due` takes the minimum due as expected (basis `minimum_due`); otherwise the statement balance, else the amount due (basis `statement`). A minimum due is kept as `minimumDue` whenever present"; `context/specs/.../03-Decisions-and-scheduling.md:63, 82, 112`. Differences between those texts and the code, as observed: the design says the minimum due is kept "whenever present"; the code keeps it only when the statement sets an expected amount and the minimum qualifies. The text for target `minimum_due` does not say what happens when the minimum is absent; the code reads `statement_balance` or `due`, whichever is listed first. For `cardTarget` absent the text says "otherwise the statement balance, else the amount due", the code adds the minimum due as a last resort.

**Tests:** `decideStatements.test.ts:280-316` (S-36: SB + MD template amounts under each target: `minimum_due` → 35.00 `minimum_due`, `statement_balance` → 500.00 `statement`, min kept), `reviewCycle14.test.ts:99-118` (minimum only under `statement_balance`: expected not set to the minimum and paying the minimum is not Auto), `matching.test.ts:236-282` and `decideOutcomes.test.ts:178-215` (with `minimumDue` stored; `card_below_balance`), `decideStatements.test.ts:130-165` (S-15 C). No test: `due` with `statement_balance` under the `minimum_due` target, array order of those two, a zero `due` with a positive balance, `cardTarget` absent with a minimum only, or two amounts of one meaning.

**Coverage line.** `engine/decide.ts` 280-303, 867-931, 760-825; `engine/relate.ts` 141-212; `engine/combine.ts` 95-180, 350-357; `engine/state.ts` 142-151; `engine/displace.ts` 40-47; `ports/host.ts`; design notes 300-330, 700-715; spec lines cited; 66 scratch runs. History not read.

**Surprised by.** `minimum_due` tracking can set the expected amount to a `due` amount that is listed ahead of the balance, including `$0.00` which closes the cycle as nothing due (observed), and the minimum is dropped when the statement-balance setting sees a minimum alone.

---

## Cross-mission discoveries

1. **One claim, two orders, one stored date.** M05 A1/B6 and M06: supply order of `failed`/`returned` fixes which `effectiveDate` becomes `PaymentAttempt.endedOn`; `endedOn` is the failure date later compared with a statement's date (`combine.ts:153-156`).
2. **Replay and decide disagree** for the second of two same-kind claims (A3/A11; M06 observed). DD-47's "repeated keys in one interpretation are refused" is not enforced in `src`.
3. **Two readers of an entry's failure date** (B15 vs D3) and **two readers of an attempt's "latest" allocation** (C5 vs D4) can disagree on the same stored data.
4. **The `amounts` array position is a decision input**: M07 D2 (Auto versus Ask by which `paid` amount is first) and M08 (`minimum_due` target, `due` before `statement_balance`).
5. **Nothing outside the engine consumes any of this** in the revision read; the host/seam/S6 contracts that would normalise order (sorted `claims`, one amount per payment claim, unique `eventIndex`, `reportedFailures` order, overlay order) are not present.

## Partial or `trail cold`

- **Which kind x meaning pairs and how many amounts per claim the parser can produce** (M07): trail cold in this repository (no parser, `extractClaims` absent, no validator). Searches tried: `grep extractClaims`, `grep amounts` outside the engine, `grep statementLabel`, read `records/schema.ts`. Observation that would settle it: the FEAT-002 evidence seam source or its contract tests, or a ruling that states the matrix.
- **Whether duplicate `eventIndex`, repeated `eventKey` in one interpretation, or two confirmed overlays/ended linked pairs for one entry can occur in stored or supplied data**: unresolved. Needs the S6 writer and the seam, or the owner's statement of what is stored. (Reachable by the engine's types; not shown to exist.)
- **Sort stability on the shipping runtime (Hermes)**: unresolved; observable only by running the engine there (H-10).
