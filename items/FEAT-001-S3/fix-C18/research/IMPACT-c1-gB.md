# Group B report: collection order, identifiers and order-sensitive readers (B-M01 to B-M08)

Source revision read: `f91b06bc17197723cd85dcfa5470a7666c38262e` (the `src/` and `context/` roots; design copies as named in `in/CONTEXT.md`). All `path:line` citations are relative to `src/` unless they start with `context/` or name a design copy (`HANDOFF` = `FEAT-001-design-08_HANDOFF.md`, `DECISIONS` = `FEAT-001-design-04_DECISIONS.md`, `S3NOTES` = `FEAT-001-S3-DESIGN-NOTES.md`).

## How to read this report

Reach words, in square brackets after a claim:
- `[observed]` read at the cited line, or reproduced by a probe I ran.
- `[enumerated]` a complete list under the search patterns named in that mission's coverage line.
- `[derived]` follows from observed code by reasoning; not run.
- `[excluded]` shown not to happen, by the cited code or an invariant stated in the text.
- `[unresolved]` cannot be settled from the roots I was allowed to read.

The three claims are kept apart: **specified** (a spec or design text says it), **built** (the code at this revision contains it), **available** (a consumer can reach it). `src/app/` holds only `src/app/types.ts`, declarations whose header says "the application layer that behaves this way is S6's" (`app/types.ts:3-4`). So S6 behavior is at most specified, never built, never available [observed].

### Vocabulary
- **Event, interpretation, claim.** An email is parsed into events (`EngineEvent`, `engine/types.ts:46-52`) with a number `eventIndex`. Each event has one or more interpretations (one per candidate bill binding), each holding claims (`ClaimView`, `engine/types.ts:41-44`) of a `kind`: `statement`, `past_due`, `failed`, `returned`, `cancelled`, `received`, `scheduled`, `credit`.
- **Unit.** One thing `decide` decides: a claim of a single-owner event (`eventKey` = `"<eventIndex>:<kind>"`), or a whole several-owner event (`"<eventIndex>:owner"`) (`engine/decide.ts:75-89`).
- **State.** `EngineState` (`engine/types.ts:53-68`): arrays `bindings`, `host`, `cycles`, `attempts`, `allocations`, `overlays`, `pending`, optional `reportedFailures`.
- **Provisional id.** `@N:M`, the id a new record gets inside one `decide` call (`engine/state.ts:10-12`).
- **Overlay.** A record of the user's confirmation, correction or failure of one of their own host payments (`records/records.ts:119-122`).

### Reproduction method
In a disposable copy outside the roots (`/tmp/ep-b18`; `npm ci`, `npx jest <file>`), probe tests call the engine through the existing fixture builders (`engine/__tests__/fixturesA.ts`) and write to `/tmp/ep-probeN.log`.

| Probe | Covers | Mission |
|---|---|---|
| 1 | `stableStringify` cases; default text sort of ids | B-M04, B-M03 |
| 2 | failed/returned claim order; duplicate `eventIndex`; same-kind claims and replay | B-M06 |
| 3 | unit order; credit tied to two attempts (superseded by 11) | B-M01, B-M03 |
| 4 | statement amount matrix across `cardTarget` modes | B-M05 |
| 5 | overlays, allocations, signers, duplicate keys, host payments order | B-M02, B-M07 |
| 6 | `reportedFailures` order | B-M02 |
| 7 | failed-attempt allocation order; `displace` successor and pickers | B-M01, B-M02 |
| 8 | chained `decide` calls | B-M03, B-M08 |
| 9 | overlay order with a partial-amount overlay | B-M07 |
| 10 | other-realm objects; deep nesting in `stableStringify` | B-M04 |
| 11 | credit with two equal attempts, four array orders | B-M02, B-M03 |

---

## B-M01. Path trace of `decide`, `replay`, `displace`; `applyChanges`; collection order per stage

### 1. `decide` (`engine/decide.ts:100-135`)

**Inputs to state and environment.** `stateOf` copies the seven arrays of `DecideInput` into an `EngineState` by reference, with no sort, filter or de-duplication (`decide.ts:66-72`) [observed]. `envOf` carries the observation, `events`, `copyOf`, `freshness`, a banking calendar, `homeZone` and `now` (`decide.ts:47-63`); `input.events` is kept in supplied order (`decide.ts:62`) [observed]. Nothing validates the input: no schema check, no uniqueness check [observed by reading the function].

**Building units.** For each event, in `input.events` order, `resolveEvent` runs against the **starting** state and `unitsOf` makes units (`decide.ts:105-106`) [observed].
- Single owner: the candidate's claims are copied and **stable-sorted by `KIND_RANK`** (`decide.ts:80-81`; `KIND_RANK` at `engine/owner.ts:68-71`: statement 0, past_due 1, failed 2, returned 2, cancelled 3, received 4, scheduled 5, credit 6). If several open cycles of the bill could own the event only the first claim is kept (`decide.ts:82`). Claims of equal rank (failed and returned) keep their order in the interpretation's `claims` array [observed; probe 2].
- Several or no single owner: one unit, of the kind found first in `SEVERAL_PRECEDENCE` (`owner.ts:73-75`; `decide.ts:85-88`), independent of claim order [observed].

**Ordering units.** `provisional.sort(compareUnits)` (`decide.ts:107`). `compareUnits` compares `[KIND_RANK[kind], event.eventIndex]` and nothing else (`decide.ts:91-97`); the tuple's third element is a constant `0` and is not read [observed]. `Array.prototype.sort` is stable (ES2019; `package.json` engines node >=22; `tsconfig.json` target ES2022), so units equal on rank and `eventIndex` keep `flatMap` order: events array order, then claim order [derived]. `effectiveDate` is never consulted in unit ordering [observed].

**Main loop** (`decide.ts:111-126`) [observed]:
1. `resolved` is a `Map<number, Unit[]>` keyed by `eventIndex`; `decided` is a `Set<string>` of `eventKey` (`decide.ts:109-110`).
2. For each provisional unit `p`, if its event has no entry in `resolved`, the event is **re-resolved against the current state** and its units stored under `p.event.eventIndex` (`decide.ts:113-117`). A later event sharing an `eventIndex` with an earlier one never gets its own entry; it reads the first event's units.
3. `now = units.filter(u => !decided.has(u.eventKey) && (u.kind === p.kind || !units.some(x => x.kind === p.kind)))` (`decide.ts:118`), then `now.sort(compareUnits)` (`decide.ts:119`).
4. Each unit is decided (`decideUnit(unit, state, env, proposals.length)`, `decide.ts:121`), pushed, and the state advances: `state = applyChanges(state, proposal.changes, proposals.length - 1)` (`decide.ts:122-123`). The proposal number `N` in provisional ids is the unit's index in the returned array.
5. `left`: units an event gained when re-resolved, not already decided, sorted and decided last (`decide.ts:127-133`).

**Per unit** (`decideUnit`, `decide.ts:506-529`). `refineUnit` (`decide.ts:490-504`) re-resolves a non-primary claim of a single-owner event against the state at that moment. `contextOf(unit, state, env, given)` (`decide.ts:964-1004`) builds the stored context from the `state` passed in: the state **before this unit's own changes and after all earlier proposals' changes** [observed; the probe 3 log shows a later claim's stored context holding `@2:0` and `@2:1` created by an earlier proposal of the same call].

What `contextOf` keeps: `interpretations` as given (the whole event, all kinds, supplied order) (`decide.ts:974`); `otherEvents` = `env.events` minus this `eventIndex`, in supplied order, interpretations restricted to bindings of candidate bills (`decide.ts:984-987`); `state.bindings`, `host`, `cycles`, `attempts`, `allocations`, `overlays`, `pending`, `reportedFailures` each **filtered** to the candidate bills (`decide.ts:998-1004`). All are `filter`s, so input relative order is kept; no sort or de-duplication [observed].

### 2. `applyChanges` (`engine/state.ts:49-225`)

It copies the five mutable arrays with `slice()` (`state.ts:50-54`); `host`, `pending` and `reportedFailures` are returned untouched (`state.ts:224`). The input state is not modified (`state.ts:48`) [observed].

| Collection | Add | Replace | Remove | Evidence |
|---|---|---|---|---|
| `attempts` | `create_attempt` pushes at the end (`state.ts:84-93`) | `updateAttempt` maps the array; **every** element whose `id` matches is replaced by an edited copy at its own index (`state.ts:56-64`) | never | [observed] |
| `allocations` | `allocate` pushes at the end (`state.ts:122-126`) | `updateAllocation`, same shape, every id match, in place (`state.ts:65-71`); used by `reverse_allocation`, `suspend_allocation`, `reallocate` | never (reversal sets `reversedAt`) | [observed] |
| `overlays` | `put_overlay` appends (`state.ts:216`) | none in place | `put_overlay` first filters out every overlay of the same `paymentId` whose failed-ness equals the new one's, then appends (`state.ts:215-216`): the replacement moves to the end | [observed; probe 5 cases 4, 4b] |
| `cycles` | `updateCycle` pushes a new `CycleState` (built from the host read) when none has the occurrence (`state.ts:72-80`) | in place at the `findIndex` position (`state.ts:76-77`) | never | [observed] |
| `bindings` | never | `update_binding` maps in place, every revision of the `bindingId` (`state.ts:219-221`) | never | [observed] |

`put_overlay` also copies `amountCents` and `effectiveDate` from **every** existing overlay of the payment, in array order, each defined value overwriting the previous (`state.ts:208-214`); the inherited value is the last one carried in array order [observed; probe 5 case 4].

### 3. `replay` (`engine/replay.ts:24-64`)

Inputs: the stored verdict and stored `DecisionInputs`. It builds the environment from the stored context with `events: [{this event}, ...ctx.otherEvents]` (`replay.ts:35`); builds the event from `ctx.eventIndex` and `ctx.interpretations` (`replay.ts:37`); resolves it against `ctx.state` (`replay.ts:39-40`); selects `units.find(...)`, the **first** unit of `ctx.claimKind` (`replay.ts:41`); when the owner was single but resolution no longer gives it, rebuilds the unit from the recorded `bindingId`/`revision` with `cands.find` and `cand.claims.find` (`replay.ts:44-58`); then runs `decideUnit(unit, ctx.state, env, 0)` (`replay.ts:62`) [observed]. No sort, filter or `applyChanges`; the state is the stored one, array for array.

### 4. `displace` (`engine/displace.ts:49-106`)
1. Cycles copied and **sorted by occurrence key, text order** (`displace.ts:52`).
2. Per cycle: `watchRead.find` the first bill with the `billId` (`displace.ts:54`); skip conditions (`displace.ts:55-58`); the **first** host occurrence whose `replaces` contains the key is the successor (`displace.ts:59`).
3. `here` = the cycle's live allocations **sorted by allocation id text** (`displace.ts:60-61`).
4. Successor: one move; `reallocate` changes in `here` order, then `move_cycle_state` (`displace.ts:62-72`).
5. Otherwise `options` = open occurrences of the bill **in host array order** (`displace.ts:73`); `byAttempt` is a Map filled while walking `here`, so iteration order is by the smallest allocation id of each attempt (`displace.ts:74-75`); one proposal per attempt in that order; only the first gets `end_hold` and `set_displaced` (`displace.ts:76-83`); `card.occurrences` and `card.options` are in host order (`displace.ts:85-89`). Attempts found with `.find` by id (`displace.ts:78`).
6. No allocations: a move with `end_hold` and `set_displaced` only (`displace.ts:97-103`).
All [observed]; probe 7.

### 5. Order of each collection at each stage

| Collection | As supplied | Unit stage | During the loop | Stored context | Output |
|---|---|---|---|---|---|
| `events` | kept (`decide.ts:62`) | `flatMap`, then stable sort on (rank, `eventIndex`) | `resolved` Map keyed by `eventIndex` | `otherEvents` in supplied order | proposals in loop order |
| claims of one interpretation | kept | stable sort by rank (`decide.ts:80-81`); `primaryClaim` also stable (`owner.ts:112-114`) | same | kept | order of proposals |
| interpretations | kept | candidates sorted by (`billId`, `bindingId`, `revision`) (`owner.ts:103`); each candidate's `claims` keep interpretation order | same | whole, kept | `candidates` in the canonical order |
| `attempts`, `allocations`, `cycles` | kept | read in place | appended or edited in place | filtered, order kept | `changes` order follows loops over them where noted in B-M02 |
| `overlays` | kept | read in place | a replaced overlay moves to the end | filtered, order kept | none stored by the engine |
| `bindings`, `host`, `pending`, `reportedFailures` | kept | read in place | unchanged (bindings edited in place) | filtered, order kept | none |

### 6. Tests that pin order [enumerated by reading these files and pattern-searching all `__tests__` for `either order|reverse|permut|any order|listed in|order the host|arrival order`]
- Host listing order of the user's entries: `engine/__tests__/reviewCycle17.test.ts:93-95` and `:130-147` (notice, differing receipt, credit; outcome, rule, changes, cards equal for `[p1,p2]` and `[p2,p1]`).
- Interpretation order: `engine/__tests__/decideOwners.test.ts:163-182` (S-37).
- Overlay order, failed vs confirmed, for `countedPayments` only: `engine/__tests__/reviewCycle5.test.ts:57-65`.
- Statement arrival in either order: `engine/__tests__/reviewCycle14.test.ts:42` (title read; body read in part).
- `displace`: `engine/__tests__/displace.test.ts:2-4` and `:98` state that offered-occurrence order is not asserted.

No test found permutes: claims within an interpretation, events with equal `eventIndex`, `attempts`, `allocations`, `cycles`, `bindings`, `reportedFailures`, a claim's `amounts`, `verdict.verifiedSigners`, host bills, host occurrences or `replaces` lists [enumerated; pattern search plus reading, not an exhaustive read of every test body].

**Coverage (B-M01).** Read in full: `engine/decide.ts`, `state.ts`, `replay.ts`, `displace.ts`, `types.ts`, `relate.ts`, `owner.ts`, `combine.ts`; `rules.ts` and `facts.ts` for `firstMatch` only. Searches under `src/`: `\.sort\(`, `new Map`, `new Set`, `\.find\(`, `\.filter\(`, `slice\(`; `grep -rln "decide(\|replay(\|displace(\|applyChanges("`. Tests read: `reviewCycle5`, `13`, `14` (part), `17`, `displace`, `decideOwners` (part), `decideStatements` (part), `fixturesA`. Probes 2, 3, 5, 7, 11.

---

## B-M02. Every order-dependent read

"Order from" names what supplies the order. "Depends?": `Y` the result differs when the order differs; `Y if dup` only when keys repeat; `N` no. Evidence: `R<n>` reproduced in probe n; `D` derived from code.

### 2a. Sites where an input array's order reaches a result

| # | Site | Collection and rule | Order from | Depends? | Evidence |
|---|---|---|---|---|---|
| 1 | `decide.ts:80-82` | claims of one interpretation: stable sort by rank, then `slice(0,1)` when several cycles | claims array | **Y** for failed/returned ties | R2 (first claim run sets `endedOn`) |
| 2 | `decide.ts:105-107`, `:113-119` | provisional units from `events.flatMap`, stable sort (rank, `eventIndex`), `resolved` keyed by `eventIndex` | events array, claims array | **Y** same-rank claims of one event; **Y if dup** `eventIndex` (second event dropped) | R2 |
| 3 | `decide.ts:127` | `left` units sorted | as above | Y for ties | D |
| 4 | `owner.ts:112-114` `primaryClaim` | `sort(rank)[0]` | claims array | **Y** for failed/returned ties (`resolveCorrection` reads `claim.kind === 'returned'` at `owner.ts:647`) | D |
| 5 | `owner.ts:161` | `cand.claims.find(past_due)` | claims array | Y if two past_due claims | D |
| 6 | `owner.ts:88-89` | `state.bindings.find` by (`bindingId`,`revision`), else first `current` of the `bindingId` | `bindings` array | Y if dup | D |
| 7 | `owner.ts:93` | `state.host.find` by `billId` | `host` array | Y if dup | D |
| 8 | `owner.ts:95-100` | `emailClaims`: other events' claims for the bill, in `email` (events) array order | `events` array | **Y** (feeds site 14) | D |
| 9 | `owner.ts:103` | candidates sorted by (`billId`,`bindingId`,`revision`) | canonical | N if triples unique; Y if dup | D |
| 10 | `relate.ts:96-98` `occurrenceOfAttempt` | first live allocation of the attempt in `state.allocations` order, else the **last** allocation in array order (not by `reversedAt`) | `allocations` array | **Y** | R5 case 5; R7 case 1 (same ids, different occurrence). Call sites [enumerated]: `relate.ts:102`; `decide.ts:844`; `owner.ts:406,429,450,567,586,645,671,680,712` |
| 11 | `relate.ts:25` `acceptedSignerOf` | first `verifiedSigners` entry whose domain the binding accepts; output is the domain | `verdict.verifiedSigners` | **Y** with two accepted domains | R5 case 6 (`mail.acme.example` vs `acme.example`) |
| 12 | `relate.ts:141-143` `amountOf` | first usable amount (usd and `amountCents` defined) whose meaning is in the list | `amounts` array; `meanings` argument order irrelevant | **Y** with two usable amounts of listed meanings | R4; B-M05 |
| 13 | `relate.ts:156-158` `anyAmount` | first usable amount of any meaning | `amounts` array | **Y** | R4 (`anyAmount(claim[MIN,SB])` gave `minimum_due`) |
| 14 | `owner.ts:466-480` step 3b | `reportedFailuresOf(...).find(...)`: this event's claims, then `emailClaims`, then `state.reportedFailures` of the bill; first match gives `failedRelation(reported.effectiveDate)` | `events`, `reportedFailures` arrays | **Y** | R6: `[10-01, 10-05]` gives `R9.ask`/`failed_after`; `[10-05, 10-01]` gives `R9.kept_as_evidence`; replay agreed each time |
| 15 | `combine.ts:47-58` `correctionFor` | loop; later overlay overwrites `amountCents`, `paidOn` | `overlays` array | **Y** when overlays carry different values | R5 cases 1, 2 (remaining 3000 vs 4000; date 10-09 vs 10-02) |
| 16 | `combine.ts:60-71` `overlayFor` | first `failed` overlay, else last | `overlays` array | **Y** with two failed overlays of different `failedOn` | R5 case 3 (10-05 vs 10-09) |
| 17 | `combine.ts:101-122`, `:130-134` | billtap rows from `host.payments.map` in host order; `countedPayments` and `flaggedPayments` keep it (email side sorted) | `host.payments` array | Y for array order; N for sums | R5 case 8 (`["P2","P1"]` vs `["P1","P2"]`); consumers only sum or take a max (`decide.ts:452,464`; `relate.ts:84-85`) |
| 18 | `combine.ts:282` | `state.cycles.find` | `cycles` array | Y if dup | R5 case 7 (owed 111 vs 222) |
| 19 | `combine.ts:283` | `attemptsById` Map; later duplicate id overwrites | `attempts` array | Y if dup | D |
| 20 | `combine.ts:272-277` `findOccurrence` | first bill, first occurrence with the key | `host` array | Y if dup | D |
| 21 | `combine.ts:367-376` `needsPlacing` | allocations filtered and mapped in array order, unsorted | `allocations` array | Y for emitted array order | D |
| 22 | `combine.ts:377-381`; `combine.ts:206` | `manualPayments` in `pending` order; `notLinkable` Map, later duplicate `paymentId` wins | `pending` array | Y if dup | D |
| 23 | `combine.ts:98-100` | `pairEnded` Map from sorted `emailPayments`; later duplicate `linkedTo` overwrites | sorted | N unless dup refs | D |
| 24 | `decide.ts:324-327` | `reverse_allocation` changes emitted per matching allocation in `state.allocations` order | `allocations` array | **Y** for the order of `changes` | D |
| 25 | `decide.ts:840-843` | same loop for `reschedule_attempt` | `allocations` array | Y (changes order) | D |
| 26 | `decide.ts:307,427,436,717` | `state.attempts.find` by id | `attempts` array | Y if dup | D |
| 27 | `decide.ts:676-677` | `list.flatMap(r => r.cand.claims).find(kind)`; card amount from the first | candidate order (canonical), then claims array | Y if a candidate holds two claims of the kind | D |
| 28 | `decide.ts:541-546` `withSigner` | `amountOf(meaning) ?? anyAmount(claim)`; for statement, past_due, failed, returned, cancelled the first usable amount of any meaning sets `templateDigest` and `ownerLocator` on the proposal | `amounts` array | **Y** when amounts differ in source, locator or digest | D |
| 29 | `decide.ts:659-662` `amountFields` | `anyAmount` for card amount | `amounts` array | Y | D |
| 30 | `decide.ts:907` | `amounts.find(past_due, 0, usd)` | `amounts` array | Y if two such | D |
| 31 | `displace.ts:54` | `watchRead.find` by `billId` | `watchRead` array | Y if dup | D |
| 32 | `displace.ts:59` | first host occurrence whose `replaces` contains the key | host `occurrences` array | **Y** when two occurrences claim one cycle | R7 (`X` then `Y` gives `to=X`; `Y` then `X` gives `to=Y`) |
| 33 | `displace.ts:73`, `:85-89` | `options`, `card.occurrences`, `card.options` in host occurrence order | host `occurrences` array | **Y** for order of emitted options | R7 (`[N1,N3]` vs `[N3,N1]`) |
| 34 | `displace.ts:60-61`, `:74-83` | `here` sorted by allocation id text; `byAttempt` order; the first attempt gets `end_hold`, `set_displaced` | allocation ids (text) | N for array order; but which attempt's proposal carries the hold-ending changes follows the smallest allocation id, not the attempt id | R7 (`z1`/`a1`: `att-2` first carrying `end_hold`; swapped ids swap it) |
| 35 | `replay.ts:41,43,48,49` | `units.find` first unit of the kind; `cands.find`; `cand.claims.find(kind)` | claims array in stored context | **Y** with two claims of one kind in an interpretation | R2 (second same-kind claim replays as the first: recorded `R9.ask`, replayed `R9.same_payment`, `same:false`) |
| 36 | `owner.ts:337` `entryEnded` | `emailPayments.find(linkedTo === paymentId && status !== 'accepted')` | `emailPayments`, sorted by (`paidOn`,`ref`) | N unless dup refs | D |
| 37 | `state.ts:210-214` | inherited amount/date from the last overlay of the payment in array order | `overlays` array | **Y** | R5 case 4: `[conf 6000, failed 7000]` gives 7000; `[failed 7000, conf 6000]` gives 6000 |
| 38 | `state.ts:34-37,56-71,185` | `cycleStateOrNew` and `move_cycle_state` take the first; updates hit every id match | arrays | Y if dup | D |

### 2b. Sites where the engine imposes a canonical order first (independent of supplied order when keys are unique)

| # | Site | What is imposed |
|---|---|---|
| 39 | `relate.ts:48-51` `occurrencesInOrder` | sort by `dueDate`, then `key` (text). Users [enumerated]: `relate.ts:79,109`; `decide.ts:915`; `owner.ts:184,193,217,254,264,489,541,592,658,719`. `resolveStatement` (`owner.ts:184-186`), `receiptCycle`, `homeCycle`, `newPaymentCycle`, `assignReceipt`, `previousOccurrence` and the earlier-open loop do not depend on host occurrence order when keys are unique |
| 40 | `relate.ts:57-60` `entriesInOrder` | sort by `paidOn`, then `paymentId`. Users: `owner.ts:234,491,593,660,721`. Pinned by `reviewCycle17` |
| 41 | `owner.ts:381-383` `billAttempts` | filter by bill, sort by `effectiveDate`, then `id` (text). Users: `owner.ts:389,424,564,565,572,619,657,706`. First-match reads over attempts (`owner.ts:424,438,448-459,564,580,582,706`) are order-independent when ids are unique (R11: all four array orders pick the text-smallest id: `@10:0` over `@9:0`, `att-a` over `att-b`) |
| 42 | `combine.ts:329` | `emailPayments` sorted by (`paidOn`,`ref`) |
| 43 | `combine.ts:218-232` | pairing of email payments to host payments: both lists sorted by (date, id), greedy first match |
| 44 | `combine.ts:293-298` `lastHeld` | maximum by (rank, id text); with equal `reversedAt` the **text-larger** id wins (R5 case 5b: `@9:1` beats `@10:1`) |
| 45 | `owner.ts:501`; `decide.ts:654`; `owner.ts:732` | `paymentIds` sorted by default text sort |
| 46 | `displace.ts:52`, `:60-61` | cycles by occurrence, allocations by id |

### 2c. Reviewed and order-insensitive [excluded]
`combine.ts:135` sums and `:154-156` add-back reductions (integers); `decide.ts:464` sum; `relate.ts:85` max-date reduce; `relate.ts:38-40` `billerSuffix` (a Set, answers only when exactly one value); `relate.ts:18` `some`; `decide.ts:263-272` reported-failure `some`; `decide.ts:965-969` Sets; `rules.ts:216-223` `firstMatch` over a static table; `decide.ts:85-86` `SEVERAL_PRECEDENCE.find` over a Set of kinds.

### 2d. Other `src/` consumers of engine state [enumerated]
`store/memory.ts:21` and `store/kernel.ts:264` list records in key text order (UTF-16); `store/kernel.ts:485-515` sorts raise-sets with default `.sort()`. These do not read engine state. `grep -rln "decide(\|replay(\|displace(\|applyChanges("` lists only `engine/*.ts` and `engine/__tests__/*`.

### 2e. Probe 3 correction
Probe 3's log printed different occurrences for a credit tied to two same-date attempts under different array orders. Probe 11 re-ran it with attempts and allocations permuted independently (four orders, two id pairs): the chosen attempt and occurrence are identical in all four (`owner.ts:381-383` imposes the order), so probe 3's difference came from how that probe paired allocations with positions, not from the engine [observed, `/tmp/ep-probe11.log`]. I do not cite probe 3 as order dependence.

**Coverage (B-M02).** Patterns over `src/engine/*.ts` (excluding the `rules.ts` table): `\.find\(`, `\.findIndex\(`, `\[0\]`, `\.at\(`, `\.pop\(\)`, `\.sort\(`, `\.reduce\(`, `new Map`, `new Set`, `\.slice\(`, `Object.fromEntries`, `\.reverse\(\)`, `\.flatMap\(`; 205 hits triaged. Also searched `src/store`, `records`, `core`, `ports`, `testing` for engine-state consumers (none). `src/app` is declarations only. Complete under those patterns; a read written without those constructs (an index loop with early `break`) would not appear [enumerated, with that limit].

---

## B-M03. Keys, uniqueness, provisional ids

### 3a. Per collection and key
"Store" is what the store keys a record by: `records/records.ts:254-274` `keyOf`, default `id`; `CycleState` by `occurrence`; `PendingManualPayment` by `operationId`. The store is a key-to-text map, so a stored kind cannot hold two records with one key [observed: `store/memory.ts:21`]. The engine's input arrays are **not** the store: a caller (S6, unbuilt) builds them, and the engine checks nothing.

| Collection, key | Guaranteed? | Evidence |
|---|---|---|
| `attempts`, `id` | Store: unique. Engine arrays: **not guaranteed**; a caller or fixture can supply two with one id. Provisional ids: unique within one `decide` call [derived: `N` is the proposal index, `M` a fixed 0 or 1], duplicated across chained calls | `records.ts:254-274`; `state.ts:10-12`; R8 |
| `allocations`, `id` | same | same |
| `overlays`, `id` | same. The engine's working key is `paymentId`: several overlays per payment are allowed; engine writes leave at most one failed and one non-failed per payment [derived from `state.ts:215`] | `state.ts:210-216` |
| `cycles`, `occurrence` | Store: unique. Engine: `find` takes the first; `updateCycle` cannot create a second (`state.ts:72-80`); supplied duplicates change results | R5 case 7 |
| `pending`, `operationId` | Store: unique. The engine never reads `operationId` [enumerated: `grep -n operationId engine/*.ts` empty]; it filters by `occurrence`, `state`, `result.paymentId` (`combine.ts:377-380`) | as cited |
| `bindings`, `bindingId`+`revision` | **Unresolved.** The store record `BillEmailBinding` has `id` and one `revision` field and is keyed by `id` (`records.ts:83-84`). The engine view `BindingRevisionView` (`engine/types.ts:15-37`) has `bindingId` and `revision` and holds several revisions of one binding (`current` flag; `owner.ts:88-89`). Nothing in `src/` builds the view; `S3NOTES:62` assigns earlier revisions' views to the caller ("FEAT-002 keeps revision history; S6 obligation"). Uniqueness of (`bindingId`,`revision`) and the `id` to `bindingId` mapping are not defined in built code | `owner.ts:88-89`; `S3NOTES:45,62` |
| host `billId` | **Not stated.** No uniqueness text in `ports/host.ts`, `context/CONTRACTS.md` or `context/HOST-REFERENCE.md` (`grep -in "unique\|distinct\|duplicate"` finds only `CONTRACTS.md:80`, an unrelated calendar list, and `:248`) [enumerated]. Reads take the first match (`owner.ts:93`, `displace.ts:54`, `combine.ts:272-277`). BillTap is unread, so the host's own guarantee is [unresolved] | as cited |
| host occurrences, `key`, `dueDate` | No uniqueness text. `occurrencesInOrder` sorts by `dueDate` then `key` (`relate.ts:48-51`), a total order only if (`dueDate`,`key`) pairs are unique; `.find` by key takes the first (`owner.ts:204,247-248`, `decide.ts:157`) | as cited |
| host payments, `paidOn`, `paymentId` | No uniqueness text. `entriesInOrder` sorts by `paidOn` then `paymentId` (`relate.ts:57-60`), total if `paymentId`s are unique within a cycle. Overlays attach by `paymentId` across the cycle (`combine.ts:331`) | as cited |
| `reportedFailures` | No key: `{billId, claim, observationId}` (`engine/types.ts:70-74`). Supply order is the order. The doc comment says S6 supplies them "while within 35 days of their effective date" (`engine/types.ts:60-65`) with no stated order. S6 unbuilt | R6 |
| `verdict.verifiedSigners`, (`domain`,`selector`) | Schema: array of `{domain, selector}` (`records/records.ts:56`); no uniqueness check; `acceptedSignerOf` takes the first accepted (`relate.ts:25`); the engine never reads `selector` [enumerated: `verifiedSigners` in `src/engine` appears at `relate.ts:18,25` only] | R5 case 6 |
| events, `eventIndex` | Design: "the event's position in the email as the parser lists events" (`HANDOFF:195`): unique by construction in the evidence seam (unbuilt) [specified]. Engine: not enforced. With duplicates the second event is dropped (`resolved` keyed by `eventIndex`, `decide.ts:113-116`) and excluded from `emailClaims` and `otherEvents` of both (`owner.ts:97`, `decide.ts:985`) | R2 |
| an interpretation's claims | No key. `eventKey` is `"<eventIndex>:<kind>"` (`decide.ts:83`), so **two claims of one kind in one interpretation share one `eventKey`**. Both are decided in the same outer iteration (`decide.ts:118`); on replay the first is found for both (`replay.ts:43`). `HANDOFF:195` gives the same shape | R2 |
| a claim's amounts, `meaning` | No uniqueness check (`records.ts:103-108`). `HANDOFF:195`: a payment claim carries exactly one amount, a statement may carry several of different meanings [specified]; nothing enforces it | R4 |
| a claim's identifiers, (`meaning`,`value`) | No uniqueness check (`records.ts:109`). `billerSuffix` collects `biller_account` values into a Set, so duplicates collapse and order is irrelevant (`relate.ts:36-41`); no other engine read of `identifiers` [enumerated] | none needed |

### 3b. Provisional ids `@N:M`
- **Generator.** `provisionalId(proposal, local)` returns `` `@${proposal}:${local}` `` (`state.ts:10-12`) [observed]. Used at `state.ts:92` (`create_attempt`), `:124` (`allocate`), `:202` (`put_overlay`), and in `refId` (`state.ts:20-22`) [enumerated].
- **N** is `proposals.length - 1` after the push, the proposal's index in the returned array (`decide.ts:122-123,131-132`). The `index` parameter of `decideUnit` is unused (`void index`, `decide.ts:530`); replay passes `0` (`replay.ts:62`). A speculative state for coverage uses `-1` (`decide.ts:425`), giving `@-1:0`; `refTo` does not recognize a leading `-` and returns `{id}` (`state.ts:15-18`; probe 1) [observed].
- **M** is a literal `0` or `1` [enumerated, `grep -n "local" engine/decide.ts`]: `create_attempt` 0 with `allocate` 1 (`decide.ts:746,750,853,859`); `allocate` 0 (`:728,847`); `put_overlay` 0 (`:329,339,739`, with `correctionChanges`/`entryCorrectionChanges` called with 0 at `:345-350`). M is never multi-digit in built code [derived].
- **Same input, same ids?** Within one call, yes: a pure function of the input arrays and their order, since N follows output order [derived]. In replay: replay does not re-run the proposals that created the ids; it reads the stored `ctx.state`, which already holds provisional ids of earlier same-call proposals (probe 3 log: stored `seen.attempts: ["@2:0"]`). Replay allocates no ids.
- **Across calls:** nothing makes them unique. Probe 8 chained two `decide` calls, feeding the first call's resulting state into the second; the state then held two attempts with id `@0:0` and two allocations with id `@0:1` [observed]. That matters only if provisional ids persist, which depends on S6.
- **How they become stored ids.** Specified, not built: "S6 renames it `${decisionId}:${local}`" (`engine/state.ts:9`; `S3NOTES:24,380-386`; `HANDOFF:299-308`; DD-12 in `DECISIONS`). `decisionId = sha256Hex(stableStringify({salt, subject, position}))` (`HANDOFF:301`), 64 lowercase hex characters. `src/app/` has no such code. Whether stored contexts (`Decision.inputs`, which contain provisional ids) are rewritten at rename time is not stated anywhere I read [unresolved].
- **Text order.** Ids compare as JavaScript strings (UTF-16 code units) wherever sorted: `owner.ts:383` (`cmp`), `combine.ts:219,221,298`, `displace.ts:61`. Probe 1, default sort of a mixed list: `@-1:0 < @0:0 < @0:10 < @100:0 < @10:0 < @1:10 < @1:2 < @2:0 < @9:0`; so `@10:0 < @2:0`, `@1:10 < @1:2`, `@100:0 < @10:0` [observed]. Against stored-style ids: digits (0x30-0x39) sort before `@` (0x40), which sorts before lowercase letters; a hex decision id starting `0`-`9` sorts before every `@N:M` id, one starting `a`-`f` after (probe 1: `0123abcd:0 < @... < ffff:0 < inst-1:...`) [observed]. Multi-digit N arises when one call returns ten or more proposals; no code bounds the count [derived]. Effect, R11: with equal date and amount a credit is tied to `@10:0` rather than `@9:0` (text, not creation, order).

**Coverage (B-M03).** Read: `records/records.ts`, `records/schema.ts`, `store/kernel.ts`, `store/memory.ts`, `store/port.ts`, `store/effects.ts`, `ports/host.ts`, `engine/types.ts`, `state.ts`, `decide.ts`, `owner.ts`, `relate.ts`, `combine.ts`; `context/CONTRACTS.md:55-165,240-260`; `HANDOFF` 195-197, 224, 288, 299-308; `DECISIONS` DD-12, DD-24, DD-47; `S3NOTES` 24, 45-62, 380-386. Searches: `grep -rn "provisionalId\|refTo\|refId" src`; `grep -rn "operationId\|verifiedSigners\|identifiers" src/engine`. Not found: any builder of `BindingRevisionView`, any code renaming provisional ids, any uniqueness contract for host keys [enumerated].

---

## B-M04. `stableStringify` (`core/digest.ts:150-224`)

**Behavior, read in full** [observed]:
- Object keys: `Object.keys(record).sort()` at every depth (default string sort = UTF-16 code units) (`digest.ts:213-218`); keys whose value is `undefined` are omitted (`:215`); each key written with `JSON.stringify(key)` (`:216`).
- Arrays: order kept; an `undefined` element or hole throws `TypeError`; an array with extra own keys or symbol keys throws (`:193-204`).
- `null` is `null`; booleans literal; strings via `JSON.stringify` (lone surrogates escaped as `\ud8xx`; control characters escaped) (`:165-177`).
- Numbers: non-finite throws (`:179-181`); written with `JSON.stringify`, so `-0` is `0`, `1.0` is `1`, `1e21` is `1e+21`, `1e-7` is `1e-7`, `0.1+0.2` is `0.30000000000000004`.
- Refused with `TypeError`: top-level `undefined`, `bigint`, `function`, `symbol` (`:186-188`); any object whose prototype is neither `Object.prototype` nor `null` (so `Date`, `Map`, `Set`, typed arrays, boxed numbers, class instances) (`:206-209`); objects with symbol keys (`:210-212`); cycles (`:190-191`). A repeated non-cyclic reference is written twice (`seen` is cleared after each object, `:221`). No whitespace.

**Reproduced** (probes 1 and 10) [observed]: `0` and `-0` both `0`; `[-0]` is `[0]`; `{a:undefined}` and `{}` both `{}`; `{a:null}` is `{"a":null}`; `NaN` throws; `2**53` and the literal `9007199254740993` both give `9007199254740992` (the literal is already that number before serialization); keys `b,a,10,9,é,Z,😀,￿` come out `10, 9, Z, a, b, é, 😀, ￿` (code-unit order); an own `__proto__` key (from `JSON.parse`) is written; enumerable getters are read; non-enumerable properties are ignored; null-prototype and frozen objects are accepted; 20000-level nesting throws `RangeError: Maximum call stack size exceeded` (not a `TypeError`); an object from another realm throws "only plain objects and arrays are accepted" while the same data built in-realm is accepted (an other-realm array is accepted, since `Array.isArray` is realm-independent).

**Do values that compare equal always serialize identically?** For the values the function accepts, yes in every case tried: `-0 === 0` both write `0`; `1` and `1.0` are one number; `{a:undefined}` and `{}` are one value by the function's own doc (`digest.ts:160-162`). Two caveats [observed]: (1) acceptance, not text, can differ for equal data across realms; (2) a number above 2^53 is already rounded before the function sees it. I found no pair of accepted, unequal values with equal text beyond the undefined-key case [observed for cases tried; not proved for all inputs].

**Callers** [enumerated, `grep -rn "stableStringify" src`]:
- Production: `store/kernel.ts:52` `identitySaltOf` serializes `{installationId, storeNonce, storeEpoch}`; `core/bankingCalendar.ts:110` serializes `{added, removed}` (two normalized date-string lists) for the calendar version string.
- Re-export: `core/index.ts:31`.
- Tests: `records/__tests__/codec.test.ts:108,264,279`; `core/__tests__/digest.test.ts:117-160`.
- Specified, not built: DD-12 uses it for the decision id `sha256Hex(stableStringify({salt, subject, position}))` and the content digest `sha256Hex(stableStringify({subject, outcome, ruleId, owner, changes}))` (`HANDOFF:299-308`). No code in `src/` computes either [enumerated: `contentDigest` appears only in the store port/kernel/tests as an input]. The content digest would serialize `owner` and `changes` arrays with their order and any provisional ids.

**Coverage (B-M04).** `core/digest.ts` in full; tests `digest.test.ts`, `codec.test.ts` (part); probes 1 and 10; `grep -rn "stableStringify\|sha256Hex\|contentDigest" src`.

---

## B-M05. Claim amounts; statement amounts

### 5a. Shape [observed]
`Claim.amounts` is an array of `{ amountCents?, currency: 'usd'|'unsupported', meaning: 'paid'|'due'|'statement_balance'|'minimum_due'|'balance'|'past_due'|'scheduled'|'credit', source: 'locator'|'template'|'generic', locatorId?, templateDigest? }` (`records/records.ts:103-108`); `ClaimView` takes the same (`engine/types.ts:41-44`). **Usable**, to `amountOf` and `anyAmount`: `currency === 'usd'` and `amountCents !== undefined` (`relate.ts:141-143,156-158`). For a statement to **set** an expected amount it must also be **qualifying**: `source === 'locator'`, or `source === 'template'` with the binding's `autoBasis.digest` equal to `templateDigest` (`decide.ts:288-291`); otherwise `generic`, which sets nothing (`decide.ts:295-302`). **Specified, not enforced:** a payment claim carries one amount; a statement may carry several, for example statement balance, minimum due and an explicit $0.00 past due (`HANDOFF:195`).

### 5b. Call sites of `amountOf` and `anyAmount` [enumerated, `grep -rn "amountOf(\|anyAmount(" src`, definitions at `relate.ts:141,156` excluded]

| Site | Use | `meanings` argument, in order |
|---|---|---|
| `decide.ts:245-246` | received facts | `['paid']`, else any |
| `decide.ts:265` | scheduled facts | `['scheduled']`, else any |
| `decide.ts:281` | `statementAmount`, target `minimum_due` | `['minimum_due']` ?? `['statement_balance','due']` |
| `decide.ts:284` | target `statement_balance` | `['statement_balance']` ?? `['due']` |
| `decide.ts:285` | no target | `['statement_balance']` ?? `['due']` ?? `['minimum_due']` |
| `decide.ts:446` | past-due facts | `['past_due']`, default 0 |
| `decide.ts:541` | `withSigner` | by kind `paid`/`scheduled`/`credit`, else none; then any |
| `decide.ts:659` | `amountFields` | any |
| `decide.ts:713` | auto changes | `['paid']` ?? any ?? 0 |
| `decide.ts:808` | card below balance | `['paid']` |
| `decide.ts:829` | scheduled changes | `['scheduled']` ?? any |
| `decide.ts:873` | statement changes, minimum | `['minimum_due']` |
| `decide.ts:936` | past-due changes | `['past_due']`, default 0 |
| `owner.ts:282-283` | `namesScheduled` | correction: any; scheduled: `['scheduled']` ?? any |
| `owner.ts:296-297` | `namesReceived` | correction: any; receipt: `['paid']` |
| `owner.ts:388` | `resolveReceived` | `['paid']` |
| `owner.ts:470` | reported-failure match | any |
| `owner.ts:557` | `resolveScheduled` | `['scheduled']` ?? any |
| `owner.ts:631` | `resolveCorrection` | any |
| `owner.ts:705` | `resolveCredit` | `['credit']` ?? any |

The order of the `meanings` argument never matters (`find` tests membership). In `amountOf(claim, ['statement_balance','due'])` (`decide.ts:281`) the array order of `amounts` decides between a statement balance and a `due` amount: R4 shows `[DUE 9000, SB 10000]` gives 9000 and `[SB 10000, DUE 9000]` gives 10000 under target `minimum_due` with no minimum.

### 5c. Statement amount to `expected` for a card tracked by statement balance [observed]
1. `statementFacts` calls `statementAmount(claim, bill)` (`decide.ts:295`; `:280-286`): for `cardTarget === 'statement_balance'` it is `amountOf(['statement_balance']) ?? amountOf(['due'])` (`:284`); a minimum alone gives `undefined`.
2. If found, `qualifies` gives `qualifying`, `qualifying_zero` (amount 0) or `generic`; if not found but any non-past-due amount exists, `generic` (`decide.ts:295-302`).
3. `statementChanges` recomputes `chosen = statementAmount(...)` (`decide.ts:872`); `sets` from facts (`:870-871`); when `sets`, the amount is defined and the balance is not stale, `change.expected = {amountCents, basis}` with `basis = 'minimum_due'` only if `cardTarget === 'minimum_due'` **and** `chosen.meaning === 'minimum_due'`, else `'statement'` (`:889-890`); `minimumDueCents` from `amountOf(['minimum_due'])` when it qualifies (`:873,891`).
4. `applyChanges` `apply_statement` sets `cs.expected` and deletes `cs.settledAmount` (`state.ts:142-150`).
5. `cycleFacts` turns `cs.settledAmount` (which takes precedence) or `cs.expected` into `facts.expected` (`combine.ts:350-357`); `combineFacts` computes `remainingCents = floor0(expected - counted)` (`combine.ts:160-163`).

**Other sites deciding which amount a statement stands for** [enumerated from the call-site table]: `decide.ts:541` sets `templateDigest`/`ownerLocator` from the first usable amount of any meaning for a statement (D); `decide.ts:873` (minimum); `decide.ts:907-913` (zero past due); `decide.ts:936`, `:446` (past due); `decide.ts:659` (cards for several-owner events); `relate.ts:160-185` `matchAmount` reads stored `expected`, `settledAmount`, `balanceAssertion` through the combined view, not the claim.

### 5d. Producers and tests
- Producers of claims in `src/`: none. The evidence seam, parser and `eventKey` computation are outside the roots; `grep -rn "amounts:" src` outside tests finds only the schema and one store-suite literal (`testing/storeSuite.ts:1412`) [enumerated].
- Test claims with more than one amount [enumerated by pattern `claim\('...', \[(loc|tpl|gen)\(...\), (loc|tpl|gen)\(` plus a read of the fixtures]: statement `[statement_balance 50000, minimum_due 3500]` (`decideStatements.test.ts:295`, with both targets at `:283-304`, pinning `3500/minimum_due` and `50000/statement`); `[statement_balance, past_due 0]` (`decideStatements.test.ts:151`); `[due 10000, past_due 0]` (`reviewCycle13.test.ts:53`, `reviewCycle6.test.ts:75`); a codec case `[statement_balance 12000, minimum_due 3500]` (`records/__tests__/codec.test.ts:74-77`). Every other test claim has one amount. No test supplies reversed order, two amounts of one meaning, or `statement_balance` with `due`.

### 5e. Reproduced matrix (probe 4) [observed]
`expected` for a qualifying statement:

| Amounts (in order) | no target | `statement_balance` | `minimum_due` |
|---|---|---|---|
| SB 10000, MIN 2500 | 10000 (statement), min 2500 | same | 2500 (minimum_due) |
| MIN 2500, SB 10000 | 10000 | 10000 | 2500 |
| DUE 9000, SB 10000 | 10000 | 10000 | **9000** (statement) |
| SB 10000, DUE 9000 | 10000 | 10000 | **10000** |
| MIN only | 2500 | `generic` (sets nothing) | 2500 |
| SB 10000, SB 7000 | 10000 | 10000 | 10000 |
| SB 7000, SB 10000 | **7000** | **7000** | **7000** |
| SB 0, MIN 2500 | 0 (`qualifying_zero`, closure) | 0 (closure) | 2500 (no closure) |
| generic SB, locator MIN | generic | generic | 2500 |
| SB `unsupported` or no cents, MIN | 2500 | generic | 2500 |

Order-dependent rows: same-meaning pairs in every mode, and `DUE`/`SB` under `minimum_due`. Target `statement_balance` never reads the minimum.

**Coverage (B-M05).** `records/records.ts:95-125`; `engine/decide.ts` (statement facts and changes, every `amountOf`/`anyAmount` site); `engine/relate.ts:140-219`; `engine/state.ts` (`apply_statement`); `engine/combine.ts:280-360`; fixtures `fixturesA.ts:140-185`, `fixturesB.ts:234`; tests named; `HANDOFF:195`; probe 4. Producers: `grep -rn "amounts:" src`, `grep -rln "meaning:" src`.

---

## B-M06. Units, kind rank, `compareUnits`, `effectiveDate`

`unitsOf` (`decide.ts:75-89`) and `KIND_RANK` (`owner.ts:68-71`: statement 0, past_due 1, failed 2, returned 2, cancelled 3, received 4, scheduled 5, credit 6) are described in B-M01. `compareUnits` orders by rank, then `eventIndex`; equal pairs stay in `flatMap` order (stable sort). **It never reads `effectiveDate`** (`decide.ts:91-97`) [observed].

**Format and comparison of `effectiveDate`.** A `CivilDate` string `YYYY-MM-DD`, four-digit zero-padded year 0001 to 9999, calendar-validated by `parseCivilDate` (`core/civilDate.ts:7,34-47`); the stored `Claim` schema enforces it (`records/schema.ts:61-63`) [observed]. The engine compares dates as text (`decide.ts:434`, `owner.ts:185,647`, `combine.ts:157`), valid because the form is fixed width [derived]. `decide()` does not validate the strings it receives [observed]. Instants are canonical `YYYY-MM-DDTHH:MM:SS.sssZ` (`core/time.ts:9-10,68-70`; schema `records/schema.ts:65-68`) and are also compared as text; `compareInstants` exists but no engine code calls it [enumerated].

**Trace: one interpretation holding `failed` and `returned` with different dates** (probe 2; an accepted attempt `att-1` with a live allocation) [observed]:

| Claim order | `failed` date | `returned` date | First decision | Second decision | Attempt ends |
|---|---|---|---|---|---|
| failed, returned | 10-05 | 10-06 | `failed`: `R6.failed.reopen`, `set_attempt_status(endedOn 2026-10-05)`, `reverse_allocation` | `returned`: `R6.already_ended`, `ignore`, `attach_evidence`; sees `att-1` failed on 10-05 | 10-05 |
| returned, failed | 10-05 | 10-06 | `returned`: `R6.failed.reopen`, endedOn 10-06 | `failed`: `R6.already_ended` | 10-06 |
| failed, returned | 10-06 | 10-05 | `failed`: endedOn 10-06 | `returned`: already ended | 10-06 |
| returned, failed | 10-06 | 10-05 | `returned`: endedOn 10-05 | `failed`: already ended | 10-05 |

So the date the attempt ends on, and which claim's `eventKey` carries the reopen, follow the claim array order, not the dates. Each decision replays to its own recorded rule in all four (`same:true`). **Separate events** (`eventIndex` 0 failed, 1 returned) run in `eventIndex` order whichever order the events array lists them (probe 2) [observed].

**Equal rank, different `effectiveDate`.** The other equal-rank case is two claims of one kind in one interpretation. Probe 2, two `received` claims (A: 10-07, 8999; B: 10-03, 1000): order A,B gives `R9.auto` for A (creates `@0:0`, allocates `@0:1`) then `R9.ask` for B; order B,A gives `R9.ask` for B then `R9.auto` for A. The claim run first is the one Auto applies; the second sees the first's attempt. Both carry `eventKey 0:received`; on replay the second decision rebuilds the **first** claim: recorded `R9.ask`, replayed `R9.same_payment`, `same:false`; in order B,A the second replays `R9.ask` against recorded `R9.auto`, `same:false` [observed].

**Duplicate `eventIndex`** (probe 2): `failed` in one event and `returned` in another, both `eventIndex 0`, produce exactly one proposal; the second event is silently dropped (`resolved` keyed by `eventIndex`, `decide.ts:113-116`) [observed].

**How unit order changes outputs.** Each unit sees the state the earlier ones wrote (`decide.ts:122-123`): the second unit's context lists `@0:0` and `@0:1` from the first, and in the failed/returned rows the first sees `att-1:accepted` and the second `att-1:failed:<date>` (probe 2 `ctxAttempts`) [observed].

**Surprise.** The only order is rank then event. For claims of equal rank with different `effectiveDate` the code has no rule beyond supply order [observed].

**Coverage (B-M06).** `decide.ts:1-135`, `owner.ts:60-115`, `state.ts`, `replay.ts`, `core/civilDate.ts`, `core/time.ts`, `records/schema.ts:55-70`; probe 2; tests `reviewCycle1`, `decideCorrections` (part). `grep -rn "effectiveDate" src/engine/decide.ts src/engine/owner.ts` for any sort on it: none in ordering.

---

## B-M07. Overlays

**Record** (`records/records.ts:119-122`): `id`, `billId`, `paymentId`, `evidenceIds`, optional `amountCents`, optional `effectiveDate`, optional `status` (`'confirmed'|'failed'`), optional `failedOn`, `decisionId` (`string|null`); `HANDOFF:197` lists the same fields. An overlay with no `status` is read as `confirmed` (`combine.ts:335`) [observed].

**`put_overlay`** (`engine/types.ts:200-208`: `local`, `billId`, `paymentId`, `status`, `failedOn?`, `evidenceIds`) is produced at `decide.ts:329` (`correctionChanges`: failed overlay for a linked email attempt's paired entry), `:339` (`entryCorrectionChanges`: failed overlay on the user's entry) and `:739` (`R9.user_payment`: confirming overlay, local 0) [enumerated, `grep -rn put_overlay src`, non-test]. It **carries no `amountCents` or `effectiveDate`**; `S3NOTES:520`: "confirming overlay of `R9.user_payment` carries no amount or date" [observed].

**Application** (`state.ts:200-218`): build the overlay (`:201-205`); copy `amountCents`/`effectiveDate` from every existing overlay of the payment, last value winning (`:208-214`); drop existing overlays of the payment whose failed-ness equals the new one's (`:215`); append (`:216`).

**`correctionFor`** (`combine.ts:47-58`): over the payment's overlays in array order, the last with an `amountCents` sets the amount and the last with a `paidOn` sets the date; status is irrelevant. **`overlayFor`** (`combine.ts:60-71`): the first `failed` overlay wins, otherwise the last overlay. `cycleFacts` maps `Overlay.effectiveDate` to `paidOn` and keeps `state.overlays` order (`combine.ts:331-342`). Users [enumerated]: `combine.ts:101-104,189-190`; `owner.ts:320,335`.

**Can overlays of one payment disagree?** Yes, from caller-supplied state:
1. Different `amountCents` or `effectiveDate` on two overlays of one payment. `put_overlay` never creates this itself (it copies the previous value and carries none of its own) but never reconciles two values already present, and it keeps up to two overlays per payment (one failed, one not) that may differ [derived]. Reproduced: probe 5 cases 1 and 2 give different remaining (3000 vs 4000) and entry date (10-09 vs 10-02) by array order; probe 9 shows that with overlays `[A(amount 6000), B(no amount)]` versus `[B, A]` the entry is held by BillTap in one order and counted as an email payment beside it in the other (`emailHeldByBilltap` differs) [observed].
2. Two failed overlays with different `failedOn`: `overlayFor` takes the first (probe 5 case 3).
`put_overlay` itself is order-sensitive: the inherited amount follows the last overlay carrying one, and a confirmed put over `[conf 6000, failed 7000]` leaves `[failed 7000, confirmed 7000]` (probe 5 case 4) [observed].

**Writers** [enumerated]:
- Engine: `put_overlay` through `applyChanges` only (above).
- Specified, not built: DD-27 / `HANDOFF:483-486` (linking a BillTap payment writes "an overlay confirming the user's entry with the email's evidence"); DD-30 / `HANDOFF:486-491` (a linked pair's failure writes a failed overlay "with the same date"; Undo or remove "removes the confirming overlay"). The user's own correction ("Update", 07 exercise 37; `HANDOFF:508`) is the only text I found that implies a source of overlay `amountCents`/`effectiveDate`; I found no code or design text naming the writer of those fields [unresolved].
- Store: overlays are stored by `id` through the generic `put`; there is no overlay-specific write path in `src/store` [enumerated; `CONTRACTS.md:147,157` is the only overlay text].

**Does `applyChanges` or other code keep them agreeing?** No [enumerated: `put_overlay` is the only code touching overlays besides readers]. The invariant that would exclude disagreement (at most one overlay carrying an amount or date per payment, or agreeing values) is **not stated** anywhere I read; `S3NOTES:672` says "the latest amount and date any of its overlays holds", which presumes disagreement is possible [observed].

**What `context/` and the design assign to S6 about persisting `put_overlay`** [observed]:
- `HANDOFF:405` lists `put_overlay` among `Change` kinds; `S3NOTES:380-386` (item 16): "S6 maps each to record writes ... New records are referred to as `{ local: n }` ... S6 gives them `${decisionId}:${n}`." A stored overlay's id would be `${decisionId}:${n}` (specified).
- `HANDOFF:288` and `context/CONTRACTS.md:157`: an `Overlay` write raises the occurrence of its user payment "once S6 gives overlays that link"; for now an overlay raises only its bill (`CONTRACTS.md:147`).
- Overlay lifecycle under linking and undo appears only as behavior in DD-27, DD-30 and the S6 test list (`HANDOFF:1030-1038`).
- **No S6 text** on read-back order, a uniqueness rule per `paymentId`, or the writer of `amountCents`/`effectiveDate` [trail cold].

**Coverage (B-M07).** `records/records.ts`, `engine/types.ts:195-215`, `engine/state.ts`, `engine/combine.ts`, `engine/owner.ts:315-340`, `engine/decide.ts:300-345,730-745`; `context/CONTRACTS.md:140-165`; `HANDOFF:195-197,283-290,400-410,478-510,1030-1040`; `DECISIONS` DD-27, DD-30; `S3NOTES:380-386,520,660-680`. Searches: `grep -rn "put_overlay\|overlay" src --include=*.ts` (non-test), `grep -n "overlay\|Overlay" context/*.md` and the three design copies. Probes 5 and 9.

---

## B-M08. Producers of inputs; consumers of output order

### Producers of `decide`, `replay`, `displace` inputs in `src/` [enumerated]

| Producer | Supplies | Orders arrays? |
|---|---|---|
| `engine/__tests__/fixturesA.ts` (`input`, `bill`, `occ`, `claim`, `interp`, `ev`, `cycle`, `attempt`, `alloc`), `fixturesB.ts`, `oracle.ts` | arrays as the test writes them; `claim()` copies `amounts` with `slice()` and keeps order (`fixturesA.ts:176-178`) | No sort, no de-duplication |
| each `engine/__tests__/*.test.ts` | literal arrays; chained reads re-feed state (`reviewCycle13.test.ts:25`) | Only the tests listed in B-M01 vary order |
| `core`, `store` | none: the store lists records in key text order (`store/memory.ts:21`, `store/kernel.ts:264`) but nothing converts store reads into `DecideInput` | n/a |
| `src/app/` | declarations only (`app/types.ts`) | n/a: S6 unbuilt |
| the seam / evidence layer, the binding-view builder, the `reportedFailures` supplier | **Not in the roots** [unresolved]. `engine/types.ts:60-65`: S6 supplies `reportedFailures`; `S3NOTES:62`: S6 supplies earlier binding revisions; `HANDOFF:195`: the evidence seam computes `eventKey` | unknown |

The only order a future S6 supplier would inherit from the store is key text order (UTF-16) per record kind [derived: `store/memory.ts:21`, `store/kernel.ts:264`, `CONTRACTS.md:158-161`]: `attempts`, `allocations`, `overlays` by `id`, `cycles` by `occurrence`, `pending` by `operationId`, if S6 passes `list` results through unchanged. Whether it will is unspecified.

### Consumers outside the engine that rely on order in outputs or stored contexts [enumerated]
- `store/kernel.ts:440-444`: a write is dropped as identical when its encoded **text** equals the stored text. Schemas write object keys sorted and keep array order (`records/schema.ts:105-115,185-193`). So a stored `Decision.inputs` (`records.ts:151`, type `json`) that differs only by array order is a different record [observed].
- `store/kernel.ts:206,422`: `contentDigest` equality decides `already_applied` versus `email_changed`; the digest is supplied by the caller, not computed in `src` [observed]. Specified: it covers `owner` and `changes` (`HANDOFF:305-307`); `changes` order follows `state.allocations` order at B-M02 sites 24 and 25 and carries provisional ids until S6 renames them [derived].
- `testing/storeSuite.ts` builds decisions and digests as literals; no use of engine output order.
- Tests comparing engine outputs for order: `reviewCycle17.test.ts` (`changes`, `cards`), `decideOwners.test.ts:177-182` (`candidates`, `changes`, `cards`); tests that sort before comparing: `reviewCycle17.test.ts:~91` (card `payments`), `displace.test.ts:97-99` (options) [observed].
- Display: no UI or display code in `src/` [enumerated].
- Specified, not built: the card builder and `cycleViews` ("S6's `cycleViews` adds cards and links to the same mapping", `combine.ts:279`), the `contentDigest`, and `Decision.inputs` replay. Their reliance on array order cannot be read from built code [unresolved].

**Coverage (B-M08).** `grep -rln "decide(\|replay(\|displace(\|applyChanges("` over `src`; `src/store/*.ts`, `src/records/*.ts`, `src/testing/*.ts`, `src/app/types.ts`, fixtures; `HANDOFF:299-308`, `S3NOTES:62,458`. Not readable: BillTap (host), S6.

---

## Cross-mission discoveries

1. **Canonical sorts exist for some collections and not others.** The engine sorts occurrences (`relate.ts:48-51`), host entries (`relate.ts:57-60`), attempts per bill (`owner.ts:381-383`), email payments (`combine.ts:329`), candidates (`owner.ts:103`) and displacement inputs (`displace.ts:52,60`), and the comments at `relate.ts:44-46` and `:53-56` say order never depends on the read. Claims, events with equal `eventIndex`, overlays, `allocations` (for `occurrenceOfAttempt` and the `reverse_allocation` loops), `reportedFailures`, `amounts`, `verifiedSigners`, host occurrence order inside `displace` (`displace.ts:59,73,85-89`) and `host.payments` order for the counted-payments array are read in supplied order [observed]. The principle quoted in the tests ("The same email, rules and stored verdict always give the same result", `reviewCycle17.test.ts:93`) is pinned only for the first group.
2. **Sort keys are text.** Every canonical sort compares ids as UTF-16 text, so provisional ids sort `@10:0 < @2:0` and stored hex ids sort before or after `@` ids by their first character (B-M03).
3. **`eventKey` is not a unit key.** `"<eventIndex>:<kind>"` repeats for same-kind claims of one interpretation; the `decided` set, replay and any store key built from it conflate them (B-M03, B-M06).
4. **Tie directions differ.** `lastHeld` breaks ties toward the larger id text (`combine.ts:298`) while the attempt, entry and allocation sorts break ties toward the smaller (`owner.ts:383`, `displace.ts:61`, `combine.ts:219`) [observed; R5 case 5b, R11].
5. **Overlay inheritance in `put_overlay` and `correctionFor` use the same "last carrying the value" rule** (`state.ts:210-214`, `combine.ts:47-58`): consistent with each other for any one array order, sharing its order dependence [observed].
6. **Chained `decide` calls reuse `@0:0`**; the engine has no rename step (B-M03).

## Contradictions and disconfirming cases
- Probe 3's occurrence difference for a credit tied to two attempts is contradicted by probe 11 (section 2e); I treat probe 3's difference as a probe artifact.
- `S3NOTES:672` and the comment at `state.ts:208-209` describe the overlay amount as what the user said, which presumes one value; `correctionFor` handles several by taking the last. No text says which is intended [unresolved].
- DD-47 and `HANDOFF:195` define `eventKey` per claim; I found no text anticipating two same-kind claims in one interpretation. The code accepts them and replay mishandles the second.

## Partial or `trail cold` missions
- **B-M03, partial.** S6's renaming of `@N:M` and whether stored `Decision.inputs` are rewritten (`trail cold`: no code, no design text beyond those cited); the binding-view builder and (`bindingId`,`revision`) uniqueness (`trail cold`); host key uniqueness (BillTap unread); the `left` path of `decide` (`decide.ts:127-133`) derived but not reproduced.
- **B-M07, partial.** S6 text on overlay persistence is limited to the cited lines; nothing on read-back order, per-payment uniqueness, or the writer of overlay `amountCents`/`effectiveDate` (`trail cold`).
- **B-M08, partial.** Producers in S6 and the seam do not exist in the roots; consumers of order in `contentDigest`, card building and display are specified at most.
- B-M01, B-M02, B-M04, B-M05 and B-M06 are answered against their contracts, with the limits in each coverage line.
