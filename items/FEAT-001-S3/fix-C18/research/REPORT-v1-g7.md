# Group 7 report (M17 instants, M18 allocation endings)

**Files:** I wrote `out/FOLLOWUP.md` and `out/RESULT.md` (verdict: partial). **`out/REPORT.md` was NOT written.** The Write tool refused it ("Subagents should return findings as text, not write report files"), and I did not work around that. The full report is below and is the content intended for `REPORT.md`.

Dispatch folder: `/home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/68-plan2-v1-g7/out/`

Revision read: `f91b06bc17197723cd85dcfa5470a7666c38262e`, for the source `src/` and `context/` roots under `/home/claude/billtap---emailpayments-src` and the design copies under `/home/claude/billtap---emailpayments-design`. The roots are untouched (`git status` is empty). Reproductions ran only in a disposable copy, `/tmp/ep-copy` (`npm ci --ignore-scripts`, then `npx jest` on one scratch file, `src/engine/__tests__/zzRepro.test.ts`). The runs show which branch an input reaches; no expected figure comes from the engine.

Paths below are relative to the source root's `src/` unless they begin with `context/`. Three `types.ts` files exist: `core/types.ts` (Instant, CivilDate, AnchoredInstant, Clock), `engine/types.ts` (DecideInput, Change, EngineNow), and `app/types.ts`.

All five cited lines hold their named symbols, so no re-location was needed:
- `owner.ts:579` is `older` in `resolveScheduled`.
- `combine.ts:293-298` is `lastHeld`/`rank` in `cycleFacts`.
- `decide.ts:325` and `decide.ts:841` are the `reverse_allocation` pushes.
- `relate.ts:94-98` is `occurrenceOfAttempt`.

**Boundary fact:** `app/` holds only `types.ts`. Nothing in `src/` calls `decide`, `displace` or `replay` outside tests (definitions at `engine/decide.ts:100`, `engine/displace.ts:49`). Every "source" of an instant therefore stops at the engine's argument.

---

## M17 · J · every instant and every comparison it enters

### 1. The instants (reach: enumerated)

Types and format:
- `Instant` is a string, "ISO 8601 UTC ending in 'Z'" (`core/types.ts:7-11`).
- Accepted input has 0 to 3 fraction digits (`core/time.ts:9`); canonical output has exactly 3 (`core/time.ts:10`).

| Instant | Where it enters or is written | Source | Format guarantee | What the engine does with it |
|---|---|---|---|---|
| `now.device` | `engine/types.ts:87-90,100`; `decide.ts:61`; `replay.ts:37` | Caller-supplied. The only device-time reader is `systemClock().now()` = `instantFromMs(Date.now())` (`core/systemClock.ts:15`), which is canonical | Typed `Instant`; not validated. No engine file imports `isInstant`, `canonicalInstant`, `compareInstants`, `instantToMs` or `parseInstant`; only `records/schema.ts` and `core/zoneCalendar.ts` do | Written, never compared. It becomes `at` of every `reverse_allocation` (`decide.ts:325,841`), then `reversedAt` (`state.ts:128-130`). Copied into `DecisionContext.now` (`decide.ts:992`) |
| `now.anchored` | `engine/types.ts:89`; `core/types.ts:24-30` | Caller (design: Google Date header plus monotonic elapsed) | | **Never read by any engine function.** Declared and carried into `DecisionContext.now` (`decide.ts:992`, `replay.ts:37`) only |
| `DisplaceInput.now` | `displace.ts:18` | Caller | Not validated | Written only: `suspendedAt` (`displace.ts:79` → `state.ts:131-133`), `displacedAt` (`displace.ts:81,101` → `state.ts:181-183`; `move_cycle_state.at` `displace.ts:67` → `state.ts:196`) |
| `observation.sentAt` | `engine/types.ts:94`; `owner.ts:27,81,101` | Observation's `sentAt` (`records/records.ts:98`, schema `instant`, canonicalized by `records/schema.ts:67-69`). The derivation is in neither code nor specs | Canonical if it came from a stored Observation; the engine input does not enforce it | Compared once (below). Written to `noticeSentAt` (`decide.ts:838,857`). Copied into the context (`decide.ts:982`, `replay.ts:30,41`) |
| `PaymentAttempt.noticeSentAt` | `records.ts:117`; set by `create_attempt` (`state.ts:92`, only the scheduled creation at `decide.ts:857`) and `reschedule_attempt` (`state.ts:100`, only if the notice has a `sentAt`) | The notice's `sentAt` | Canonical if stored | Read once, at `owner.ts:579`. `R9.auto` attempts (`decide.ts:745-749`) never carry it. A reschedule by a notice with no `sentAt` leaves the old value in place |
| `Allocation.reversedAt` | `records.ts:124` | `now.device` | Canonical if stored | Presence tests, and an ordering key at `combine.ts:296-297` |
| `Allocation.suspendedAt` | `records.ts:125` | `DisplaceInput.now` | Canonical if stored | Presence only (`relate.ts:96`, `combine.ts:300,368`, `displace.ts:37`). Never an ordering key |
| `Allocation.mergedAt` | `records.ts:125` | **No writer in `src/`.** No `Change` kind carries it (`engine/types.ts:108-209`). Readers: `combine.ts:296,303,317`, `relate.ts:96`, `displace.ts:37`. Test inputs only | Canonical if stored | Presence; fallback ordering key `reversedAt ?? mergedAt` (`combine.ts:296`). Design assigns the write to DD-27 `reevaluate` (handoff L483), which is app-layer and not built |
| `CycleState.displacedAt` | `records.ts:201` | `DisplaceInput.now` | | Presence test, `displace.ts:58` |
| `holdEndsAt`, `backupReminderAt` | `records.ts:200-201` | S4, not built (`state.ts:170-172`) | | Presence only (`decide.ts:479`, `displace.ts:46`, `state.ts:174`); removed by `end_hold` (`state.ts:176-177`); carried by `move_cycle_state` (`state.ts:27-30`) |
| `Verdict.verifiedAt`, `Observation.observedAt`, `PendingManualPayment.paidAt`, `firstShownAt` | `records.ts:57,98,128,117` | Verifier, store, app | | **Not read by the engine.** `DecideInput.observation` is a `Pick` that excludes `observedAt` (`engine/types.ts:94`). `combine.ts:377-379` reads no pending instant |
| Decision, card and effect timestamps (`decidedAt` `records.ts:151`, `MonitoringEvent.createdAt` `:204`, `ReadLogEntry.at` `:208`) | | S6, not built | | The engine produces none. `DecisionProposal`, `Effect` and `CardSpec` (`engine/types.ts:217-300`) have no instant field |
| `Freshness`, `homeZone`, calendar closures | `engine/types.ts:77-85,98-99` | app | | `Freshness` is `{sequence, fresh}`, no instant (`decide.ts:162`). `homeZone` is only carried. No engine file imports `ZoneCalendar`, so the engine never converts an instant to a civil date |

**Fields in the mission's list that are civil dates, not instants** (reach: enumerated):
- `statementDate` (`records.ts:187`; `engine/types.ts:175`).
- `closedAsOf` (`records.ts:198`; `engine/types.ts:191`).
- `balanceAssertion.statementDate` (`records.ts:199`).
- `effectiveDate` and `endedOn` (`records.ts:108,113,116`).
- Host `dueDate` and `paidOn` (`ports/host.ts:11,25`).
- `DisplaceInput.today` and `window` (`displace.ts:16-17`).

A claim with `dateMeaning` `'sent'` carries the sent date as a civil date (spec 02 L229; SYNC-04, spec 05 L298). `statementDateOf` accepts `'statement'` or `'sent'` (`relate.ts:257-259`).

Two time bases for "when an allocation ended" coexist and are never compared with each other:
- `endedOn` is a civil date from the claim (`decide.ts:321`). The combined view uses it for status and add-back (`combine.ts:323,153-156`).
- `reversedAt` is a device instant, used only as the ordering key at `combine.ts:296-297`.

### 2. Every comparison, sort or window check an instant enters (reach: enumerated)

Method: grep of `reversedAt|suspendedAt|mergedAt|noticeSentAt|sentAt|displacedAt|holdEndsAt|backupReminderAt|closedAsOf|now\.|\.at\b` over `engine/*.ts` and `store/effects.ts`, then reading every hit in context.

| Site | Operation | Text or parsed | Property relied on | Tie behavior |
|---|---|---|---|---|
| `owner.ts:579` `older` | `cand.sentAt < a.noticeSentAt`, guarded by both being defined. It gates `changed` (`owner.ts:580-581`): a scheduled payment is rescheduled only by a notice that is not older | Text `<` | Both strings in the same fixed-width canonical form | Equal means "not older", so the later-processed notice may reschedule. Either side undefined also means "not older" (S3 notes A22: with either time unknown, a notice that states a change still changes it) |
| `combine.ts:296-297` `rank`/`lastHeld` | Per attempt, picks the allocation that "last held" it. Rank is `'￿'` if no `reversedAt` and no `mergedAt` (a suspended-only allocation ranks as live), else `reversedAt ?? mergedAt`. Replaces when `rank(a) > rank(held)` or, on equal rank, `a.id > held.id` | Text, then text on ids | Canonical instants; stored order equals true order of reversal; ids give a meaningful tiebreak | Greater **id string** wins. Run S3d: `a-9` beats `a-10`. Array order is irrelevant here |
| `relate.ts:94-98` `occurrenceOfAttempt` | No instant compared | none | `state.allocations` order | First allocation with no `reversedAt`, `suspendedAt` or `mergedAt`; else the **last array element** of the attempt's allocations |

Presence-only tests (`=== undefined`): `decide.ts:325,841,479`; `owner.ts:395`; `relate.ts:96`; `combine.ts:296,300,303,317,368`; `displace.ts:37,58,46`; `state.ts:174`.

No other instant is ordered, sorted, diffed or window-checked in the engine. Windows, watch periods, D+5 and the 35-day look-back are civil-date arithmetic (`relate.ts:180-222`, `owner.ts:218,632-649`).

Civil-date comparisons from the mission's list (text `<` or `>` on `YYYY-MM-DD`; `dayNumber` for distances):
- `decide.ts:370-371,385,394,434,456,464,640,883,916`
- `combine.ts:153-157,311`
- `relate.ts:191,193,220`
- `displace.ts:56`

`decide.ts:640` compares against `''` when `closedAsOf` is absent, relying on `''` sorting first.

### 3. Stamps within one call

- Every `reverse_allocation` in one `decide` call carries the same text, `env.now.device` (`env` is built once, `decide.ts:101`).
- Every `suspend_allocation` and `set_displaced` in one `displace` call carries the same `input.now`.
- So two allocations of one attempt ended in one call always tie exactly (derived; observed in run S1b).
- A later claim of the same call reads earlier stamps equal to its own `now.device` (`decide.ts:123`, `state.ts:49-225`).
- Across calls the engine guarantees nothing. Whether production shares one `now.device` per run is unresolved: there is no caller in `src/`.

### 4. Governing texts (verbatim or silent)

**Clock monotonicity**
- Spec 05 L44: "The virtual clock only moves forward." This is about the test clock only.
- Spec 06 L59: "anchored time is that value plus elapsed monotonic time." It also says: "When skew exceeds 5 minutes, the run proceeds on anchored time and the bill sheet says the phone's clock looks wrong; local notifications still follow the device clock."
- SYNC-29 (spec 05 L323): "The phone's clock is set three days ahead during autopay settlement" → "The run uses anchored time; nothing settles or is assumed early."
- MN-47 (spec 05 L484): "A wrong phone clock never ends a settlement or a hold early."
- `Clock.now()` is "Device time only" (`core/types.ts:32-36`; handoff L154). `systemClock` reads `Date.now()` (`core/systemClock.ts:15`). `monotonicMs()` is separate and unused by the engine.
- **Silent** on whether record timestamps (`reversedAt`, `suspendedAt`, `noticeSentAt`) are non-decreasing across calls, or on correcting a wrong device clock before stamping a record. Searched `monoton|backward|clock|skew|non-decreasing` over `context/**` and the three design files.

**Which clock stamps records**
- Spec 06 L57: "Every timestamp on a record comes from an injected clock, so replays and tests produce identical records."
- DD-15: "Record timestamps come from the injected `Clock`; decision inputs store the device instant, the `AnchoredInstant` and every deadline computed."
- S3 notes item 16 (L386-387): "Instants a change needs (`reversedAt`, `suspendedAt`) take `now.device` (C4a: event-time writes use the device)." Note A6 gives the same for `displace`'s `now`.
- Handoff C4a row 1 gives "anchored at ingest" for claim-driven transitions and does not say which instant `reversedAt` takes. This is a text-versus-text gap; the code follows S3 notes item 16. Fixtures set `now.device` equal to `now.anchored` (`__tests__/fixturesA.ts:22`), so no test distinguishes them.

**Formats**
- `context/CONTRACTS.md:53-57`: "accepted as ISO 8601 UTC ending in `Z` with 0 to 3 fraction digits; **written** in one canonical form, `YYYY-MM-DDTHH:MM:SS.sssZ` ... so instants the module writes compare lexically. ... **Obligation:** store and compare only canonical instants (convert with `canonicalInstant` at every boundary that receives one)."
- `CONTRACTS.md:117`: "instants are always written canonically".
- Handoff L103 and L137 say the same.
- Gap: `Decision.inputs` is schema `json` (`records.ts:151`, `schema.ts:175-190`), and `decodeDecisionInputs` (`replay.ts:67-81`) checks shape only. Instants stored inside `inputs.context` are therefore not canonicalized by the codec.
- No engine argument passes through a canonicalizing boundary; the obligation sits with a caller that does not exist in `src/`.

**`sentAt`**
- Spec 03 L21: "Each claim keeps three times: when the payment or statement took effect, when the email was sent, and when BillTap observed it. Arrival order never decides what happened to the money."
- Spec 04 L92 lists the fields. **Silent** on how `sentAt` is derived, whether it is covered by the signature, and what happens when it is absent or in the future.

**Text-comparison consequence** (observed, run S5): `'2026-10-20T15:00:00Z' < '2026-10-20T15:00:00.000Z'` is `false` and the reverse is `true`. A non-canonical spelling sorts after the canonical spelling of the same moment. Canonical against canonical is exact to the millisecond.

**Tests:** `reviewCycle8.test.ts:75-96` pin "older notice never reschedules" and "newer notice does", using canonical instants. No test pins equal `sentAt` and `noticeSentAt`, or a non-canonical `sentAt`.

### What an ordering or obligation can rely on being monotonic
- Text-comparable: only instants that passed the store's `instant` schema (derived).
- Monotonic across calls: none. Whatever the caller passes becomes the stamp, and the device wall clock can jump.
- Unique within a call: none.
- `noticeSentAt` is non-decreasing per attempt by construction only when every rescheduling notice has a `sentAt`.

**Coverage (M17):**
- Read in full: `core/time.ts`, `core/systemClock.ts`, `core/types.ts` (1-60), `records/records.ts`, `records/schema.ts` (1-110, 175-190), `engine/{types,state,combine,relate,displace,replay,rules,decide,owner}.ts`, `ports/host.ts`, `store/port.ts`, `app/types.ts` (125-196).
- Partly read: `store/effects.ts`, `store/kernel.ts` (instant, ID and list-order regions).
- Greps over `src/`: instant helper names; the stamp field names; `anchored`; `homeZone|ZoneCalendar|freshness`; `decide(|displace(|replay(`.
- Tests: `reviewCycle8`, `reviewCycle15`, `reviewCycle16`, `combined.test.ts` 836-880, `fixturesA.ts`, and a grep of `__tests__`.
- Specs: grep of `monoton|backward|clock|skew|Date header|sentAt|internalDate|observedAt|instant|canonical` over `context/**` and the three design copies.
- Not read: civil-date helper bodies (`civilDate`, `zoneCalendar`, `bankingCalendar`, `digest`); `testing/storeSuite.ts` beyond a grep.

---

## M18 · D · operations that end or move an attempt's allocations

### 1. Enumerated operations (reach: enumerated)

Method: every `Change` kind (`engine/types.ts:108-209`), plus every site that emits `reverse_allocation`, `suspend_allocation` or `reallocate`, or touches `mergedAt`, over all of `src/`.

| Operation | Emitted at | Stamp | Applied | Trigger and claim kind | Condition |
|---|---|---|---|---|---|
| `reverse_allocation` (correction) | `decide.ts:324-326` (`correctionChanges`), reached via `linkedCorrectionChanges` (`decide.ts:345-350`, only when `res.link==='one'` with an attempt tied) from `correctionOutcome` (`decide.ts:953-961`) | `env.now.device` | `state.ts:128-130` | `failed`, `returned`, `cancelled`. Rules: `R6.failed.reopen`, `R6.failed.correct`, `R6.cancelled.reopen`, `R6.cancelled.accepted`, `R6.cancelled.correct`, `R6.open.alert` (`rules.ts:104-145`). The same proposal sets the attempt `failed` or `cancelled` with `endedOn` = claim date (`decide.ts:319-323`, `state.ts:114-121`) | Reverses **every** allocation of the attempt with `reversedAt` undefined, including suspended ones |
| reschedule: `reverse_allocation` plus `allocate` | `decide.ts:840-848` after `reschedule_attempt` (`:836-839`) | `env.now.device` | `state.ts:96-103,122-130` | `scheduled` claim, outcome `pending` or `notice` (rules `R8.pending`, `R8.notice`) | Needs `res.reschedules` (a stored attempt with lifecycle `scheduled`, named by schedule ID or confirmation number, not `older`, amount or date differs: `owner.ts:578-581,606`), verified accepted trust, and a usable amount (`decide.ts:834`). Reverses every non-reversed allocation. A new live allocation is made only if `single && facts.current` (`decide.ts:846-847`); with several candidate cycles it makes none |
| `suspend_allocation` | `displace.ts:79` | `input.now` | `state.ts:131-133` | Watch read (DD-09), no claim kind | Per displaced occurrence and attempt, each live allocation on that occurrence. The first picker also carries `end_hold` and `set_displaced` |
| `reallocate` | `displace.ts:66` | none on the allocation; the paired `move_cycle_state` stamps `displacedAt` on the old cycle (`displace.ts:67`, `state.ts:196`) | `state.ts:134-136` | Lineage successor found | Each live allocation on the displaced occurrence |
| merge (`mergedAt`) | **none in `src/`** | | | Design: DD-27, app layer | Schema and test inputs only (`combined.test.ts:228,243,287,299,478,491,709,849,990`; `decideCombined.test.ts:30`; `reviewCycle3.test.ts:112`; `storeSuite.ts:1277`) |
| `allocate` (creates, does not end) | `decide.ts:728,750,847,859` | | `state.ts:122-127` pushes at the end with id `@proposal:local` | `received` (places or new), `scheduled` | context only |

These claim kinds never end an allocation: `statement`, `past_due`, `credit`, `received` (`decide.ts:600-606,760-825,933-951`).

### 2. Same-attempt combinations in one call

**Unit order used** (M01 was not supplied; I read the code):
- `compareUnits` orders by `KIND_RANK`, then `eventIndex` (`decide.ts:91-97`).
- `KIND_RANK` (`owner.ts:68-70`) is statement 0, past_due 1, failed and returned 2, cancelled 3, received 4, scheduled 5, credit 6.
- Each claim is decided against the state the earlier ones left (`decide.ts:100-135`).
- A repeated unit key is skipped (`decide.ts:118,120`).

| Combination | Reachable? | Reach and evidence |
|---|---|---|
| correction × correction, same attempt | **No second reversal** | Observed (run S6) and derived. After the first, the attempt is `failed` or `cancelled`, so the second sees `ended` (`decide.ts:436-438`), rule `R6.already_ended` (`rules.ts:94-97`), whose only change is `attach_evidence` (`decide.ts:587-589`). Run S6 gave `0:failed` → `status failed` plus `reverse al-s`, then `1:returned` → `R6.already_ended` with `attach_evidence` |
| correction × reschedule, same attempt | **No** | Observed (S7, S8) and derived. A reschedule needs lifecycle `scheduled` (`owner.ts:580`). After the correction, a notice naming the attempt resolves to `R8.same_payment` (`owner.ts:564-571`). S7 lists the scheduled event first, and S8 puts both claims in one event; both gave `R8.same_payment` with `attach_evidence` |
| **reschedule × reschedule, same attempt** (two events of one email, same schedule ID, differing amounts or dates) | **Yes** | Observed (run S1b). Same email means equal `sentAt` and equal `now.device`. `older` is false when equal (`owner.ts:579`), and after the first reschedule updates the attempt the second still differs, so it reschedules again. Within one event the second claim is skipped by key (`decide.ts:118`), so two events are needed |
| displace internals, same attempt on two displaced occurrences | Yes as an input shape; engine-built only if an attempt has live allocations on two occurrences | Derived. All four `allocate` sites leave at most one live allocation per attempt in engine-built states (`decide.ts:727` gate via `owner.ts:395`; `:750`; `:859`; reversal at `:840-847`). No validator found that forbids more in stored state |
| `decide` × `displace` | No | Excluded. Separate functions, not composed in `src/` |

**S1b input:**
- Attempt `att-s`: amount 10000, date 2026-11-05, scheduled, schedule ID `SCH-1`, with allocation `al-s` live on `bill-A@2026-11-07`.
- One open occurrence, a verified signer, `now.device` 2026-10-25T15:00:00.000Z.
- Event 0: scheduled 11000 on 2026-11-03, `SCH-1`. Event 1: scheduled 12000 on 2026-11-04, `SCH-1`.

**S1b result:**
- Proposal 0: `reschedule_attempt`, `reverse al-s at T`, `allocate local 0 … 11000`.
- Proposal 1: `reschedule_attempt`, `reverse @0:0 at T`, `allocate local 0 … 12000`.
- Allocations afterwards: `al-s` reversed at T, `@0:0` reversed at T (identical text), `@1:0` live.
- So two allocations of one attempt end at the same instant.
- The second reversal targets a provisional allocation id by plain string (`allocationId: a.id`, `decide.ts:841`); only attempts have `RecordRef`s (`engine/types.ts:104-106`).

**Variant (first S1 run, two open cycles both with opened windows):**
- Event 0 reversed `al-s` and allocated nothing (`facts.owner==='several'`).
- Event 1 reversed nothing, because nothing was left to reverse.
- A mixed input (event 0 landing in one window, event 1 in two) should give a reversed `@0:0` at the same T as `al-s` with no live allocation. I derived this and did not run it.

**Across calls (observed, run S2): displace, then a failure claim.**
- A displaced payment has `suspendedAt` and no live allocation. A later verified `failed` claim ties to it through `occurrenceOfAttempt`'s last-element fallback (`relate.ts:98`, `owner.ts:671`).
- `correctionChanges` reverses it, because its filter checks only `reversedAt` (`decide.ts:325`). The allocation ends with both `suspendedAt` and `reversedAt` set.
- `cycleFacts` then gives **no row for that failed attempt on any cycle**. The second loop skips suspended allocations (`combine.ts:300`), and `needsPlacing` keeps only `accepted` attempts (`combine.ts:371`). In run S2 both occurrences' `emailPayments` were `[]`.
- S2 input: one open occurrence `bill-A@2026-11-15`; stored cycle `bill-A@2026-11-07` with `displacedAt`; attempt `att-1` (10000, accepted, reported) whose only allocation is on `bill-A@2026-11-07` with `suspendedAt` set; event: verified `failed`, 10000, 2026-11-02.

**Precedence caveat:** the only re-ordering path I found is the re-resolution filter at `decide.ts:118`.
- When an event's units change shape on re-resolution (`unitsOf` returns a single `:owner` unit for several cycles or candidates, `decide.ts:75-89`), all of that event's undecided units are decided at the first unit's turn, not at their own rank.
- I found no input using it to put a reschedule ahead of a correction of the same attempt, but I did not search beyond reading `decide.ts:100-135`. Status: unresolved.

### 3. The "latest allocation" rule of each reader

| Reader | Live test | When none is live | Tie at equal instants |
|---|---|---|---|
| `relate.ts:94-98` `occurrenceOfAttempt`. Used at `decide.ts:844`; `owner.ts:406,429,450,567,586,645,671,680,712`; `relate.ts:102` | No `reversedAt`, `suspendedAt` or `mergedAt` | **Last element** of the attempt's allocations in `state.allocations`. No instant is read | Array position decides. A stored state's array is the store's `list` "in key order" (`store/port.ts:35-36`; `store/kernel.ts:264`; `store/memory.ts:21`), i.e. id text. In-call allocations are pushed at the end (`state.ts:123-127`) |
| `combine.ts:293-298` `lastHeld`. Feeds `oneRow` (`:304`) for failed, cancelled and withdrawn rows | No `reversedAt` and no `mergedAt` (**a suspended allocation counts as live-ranked**) | Greatest `reversedAt ?? mergedAt`, text compare | Greater **id** (`a.id > held.id`, text). Array order irrelevant |

Observed runs. State: attempt `att-1` cancelled, two reversed allocations, one on each of two open occurrences O1 and O2. I report which cycle each reader names.
- Same instant, ids `a-1` (O1) and `a-2` (O2): `combine` row on O2; `occurrenceOfAttempt` O2. They agree.
- Same instant, ids swapped (`a-2` on O1, `a-1` on O2): `combine` O1; `occurrenceOfAttempt` O2. **They disagree.**
- Same as the first, with array positions swapped: `combine` O2; `occurrenceOfAttempt` O1. **They disagree.**
- Ids `a-9` (O1) and `a-10` (O2), same instant: `combine` row on O1, because text order puts `a-9` above `a-10`.
- Different instants, with the O1 allocation stamped later: `combine` O1; `occurrenceOfAttempt` O2. **They disagree.** This is the out-of-order clock shape.

**Tests** pin only "live beats reversed" and "later distinct `reversedAt` wins": `reviewCycle15.test.ts:68-84`, `reviewCycle16.test.ts:132-151`, `combined.test.ts:836-880`. No test has equal `reversedAt` on one attempt, or a suspended allocation that is later reversed.

**Id format:**
- Decision-created records take ids "derived from the decision ID and a local index", and the decision ID is "a digest" (DD-12).
- Store ids are `${installationId}:${kind}:${counter}` with an unpadded counter (`store/port.ts:48`, `store/kernel.ts:360-364`).
- Decide's ids are provisional `@p:l` (`state.ts:10-12`), renamed by S6, which is not in `src/`.
- So the id format the tiebreak compares is not determinable from the code, and nothing in `src/` guarantees that id text order follows creation order.

**Coverage (M18):**
- Read in full: `engine/{decide,owner,relate,combine,state,displace,replay,rules,types}.ts`, `records/records.ts`.
- Partly read: `store/{port,kernel,memory}.ts`, at the regions named above.
- Greps over `src/`: `reverse_allocation|suspend_allocation|reallocate|mergedAt|'withdrawn'|newId|decide(|displace(`.
- Tests: `reviewCycle8`, `reviewCycle15`, `reviewCycle16`, `combined.test.ts` 836-880, and a grep of `displace.test.ts`.
- Design: S3 notes L14-20, 380-390, 483-488, 649-660, 722-748; handoff L405-462, 480-486; the DD-09, DD-12 and DD-15 rows.
- Runs: scenarios S1, S1b, S2, S3a-d, S4, S5, S6, S7, S8 in the scratch file. `npm run typecheck` was not run.

---

## Contradictions and disconfirming cases checked
- Candidate "two corrections double-reverse": disconfirmed (S6).
- Candidate "reschedule and correction on one attempt in one call": disconfirmed in both event orders (S7, S8).
- Candidate "two reschedules on one attempt in one call": confirmed (S1b).
- Doc against doc: handoff C4a row 1 says "anchored at ingest" for claim-driven transitions; S3 notes item 16 stamps `reversedAt` and `suspendedAt` with `now.device`. The code follows item 16.
- Doc against code: `combine.ts:289-292` comments "live if any, else the one reversed last". The code ranks a suspended allocation as live (`:296`) but skips it when building rows (`:300`), which the comment does not mention.
- Doc against code: `relate.ts:93` says "its live allocation, else its latest one", but the code defines latest as array position. No document defines "latest" more precisely (spec 03 L21 and S3 notes A29(3): "the allocation that last held it ... live, else the one reversed last").

## What surprised me
- `now.anchored` is declared, stored and replayed, but no engine code reads it.
- `mergedAt` has readers and test fixtures but no writer anywhere in `src/`.
- Two events in one email can reschedule one attempt twice, and the second reversal targets a provisional allocation created earlier in the same call.
- The two "latest allocation" readers disagree for several same-instant and out-of-order shapes.
- A failure arriving after displacement reverses the suspended allocation, and the payment then appears on no cycle.

## Cross-mission discoveries
- Unit ordering (M01 territory): the re-resolution filter at `decide.ts:118` can decide an event's remaining units at its first unit's turn.
- Displacement: `move_cycle_state` and `set_displaced` stamp `displacedAt` with `input.now` (`state.ts:193-197`). The guard at `displace.ts:58` is a presence test, and a lineage move leaves `from` with `displacedAt` set and its email fields cleared.
- Combined arithmetic: a failed attempt's only row is the one `lastHeld` chooses. The balance add-back reads `endedOn` (a civil date), not the stamp, so a mis-chosen cycle changes which cycle adds the amount back, not the date test.

## Partial missions (nothing is `trail cold`)
- **M17:** the production source of `now.device` and `observation.sentAt`, and whether one `now.device` is shared across a run. There is no caller in `src/`; searched `src/` for callers and `sentAt|internalDate` over `src/` and `context/**`. The derivation of `Observation.sentAt` is silent in the specs. The settling observation would be the app-layer ingest code, which does not exist at f91b06b.
- **M18:** the production id format of decision-created allocations (settled by the S6 renaming code or the DD-12 encoding). Also the re-resolution path at `decide.ts:118` for same-attempt reach (settled by a run whose event re-resolves to different units while naming an attempt a correction ends).

## FOLLOWUP.md contents (written to `out/`)
1. J: who supplies `now.device`, `now.anchored`, `observation.sentAt` and `DisplaceInput.now` and `today`; whether one value is shared per run; whether it is canonicalized.
2. J: how `Observation.sentAt` is derived, whether it is signature-covered, and what is stored when it is absent, unparseable or later than `observedAt`.
3. D: every writer of `Allocation.mergedAt` and the instant it stamps; the format of decision-created allocation ids and whether text order relates to creation order.
4. I: whether anything limits an attempt to one live allocation, or permits several, and which operations create more than one.
5. D: trace every consumer of "attempt failed, only allocation both suspended and reversed" to the final surface.

## RESULT.md
`verdict: partial`, listing the two partial areas above and the five follow-up lines.

**Files written:**
- `/home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/68-plan2-v1-g7/out/FOLLOWUP.md`
- `/home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/68-plan2-v1-g7/out/RESULT.md`
- Not written: `out/REPORT.md`, because the Write tool refused it. The caller can save the text above if the file is wanted.

**For memory:** nothing new about the user came from this task.
