NOTE TO CALLER: the Write tool refused to create `out/REPORT.md`, `out/FOLLOWUP.md` and `out/RESULT.md` ("Subagents should return findings as text, not write report files"). I did not work around the refusal. Nothing was written under the dispatch folder `/home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/53-plan2-c5-g2/`. The three files' contents follow below, delimited by `===== out/<name> =====`, for you to persist. The two source repositories were not modified (`git status` clean). All probes ran on a disposable copy at `/tmp/ep-work/repo`.

Files I would have written: out/REPORT.md, out/FOLLOWUP.md, out/RESULT.md (not written; contents below).

===== out/RESULT.md =====
verdict: complete

All seven missions (M07 to M13) are answered against their type contracts. Sub-claims left open (each listed in FOLLOWUP.md):
- M08: whether two reversals of one attempt's allocations can occur in one `decide` call (same `reversedAt` value). Two probes did not produce it.
- M12 case 1: consequences for a user entry linked to a failed attempt that has no row. Derived from code, not run.
- M12 and M13: "what a user sees" ends at the engine's returned values and the declared app types. The application layer (S6) and BillTap are not in either repository. That absence is shown by the searches in each mission.

FOLLOWUP requests: F1, F2 (see FOLLOWUP.md below).

===== out/FOLLOWUP.md =====
F1. For `decide` in `src/engine/decide.ts`, enumerate every pair of proposals that one call can emit in which both contain `reverse_allocation` for allocations of the same `PaymentAttempt`. A reschedule that also allocates (`decide.ts:840-848`) followed by another reschedule or a correction counts. Cover the unit order (`KIND_RANK`, `owner.ts:68`), events with several scheduled claims naming one schedule, and the conditions under which `R8.pending`, not `R8.notice`, is chosen. Record whether the two `reversedAt` values are equal (every `reverse_allocation.at` in a call is `env.now.device`). Probes tried: two scheduled events naming one schedule, one allocating and one not; no pair found.

F2. For a `PaymentAttempt` with `linkedPaymentId` set and lifecycle `failed` or `cancelled`, whose last-held allocation (`combine.ts:293-298`) carries `suspendedAt`, run `cycleFacts` and `combineFacts` on the host occurrence that lists the linked user payment. Record whether the user payment counts, whether `pairEnded` (`combine.ts:99-101`) and `entryEnded` (`owner.ts:334-338`) see the pair, and what `statement add-back` (`combine.ts:155-156`) does. Also record which sequence of engine operations produces that attempt state (`pairOf`, `decide.ts:306-311`, returns undefined when the occurrence is absent from the host read).

===== out/REPORT.md =====
# REPORT: Group 2, allocation state and the allocation that last held a payment (M07 to M13)

## Basis

- Source read: `/home/claude/billtap---emailpayments-src/src` and `.../context` at revision `f91b06bc17197723cd85dcfa5470a7666c38262e` (HEAD of that checkout; `git status` clean before and after). Design copies in `/home/claude/billtap---emailpayments-design` were read only as statements of intent and are labelled "design" where cited. Design text is never offered as proof of behavior.
- Reproduction: the command grant was used on a disposable copy, `/tmp/ep-work/repo` (tree copied without `.git`, `npm ci --ignore-scripts`, scratch probe tests `src/engine/__tests__/probe*.test.ts` there only). Every claim marked `[probe]` was reproduced with `npx jest <probe file>`. The probes use the repo's own fixtures (`fixturesA.ts`, `fixturesB.ts`) and functions (`decide`, `displace`, `applyChanges`, `cycleFacts`, `occurrenceOfAttempt`, `decode`). No expected figure was taken from the code: each probe prints what the code returns, and the report states the rule being tested beside it.
- Scope facts that bound every answer (observed, enumerated): `src/engine/` is pure and is the only code that decides or classifies allocations. `src/app/types.ts` is declarations only (its header: "the application layer that behaves this way is S6's"). There is no `act`, `cycleViews`, `reevaluate`, `resume`, id renamer, merge writer or picker handler anywhere in `src/` (searches in each mission). `src/store/` stores and indexes records and enforces no allocation rule. BillTap (the host and its screens) is in neither root. "What a user sees" therefore ends, in this repository, at the engine's returned values and at the declared `EmailCycleView` and `Card` types.
- Abbreviations: R = `reversedAt`, S = `suspendedAt`, M = `mergedAt`; "unreversed" = `reversedAt` undefined (live, or S only, or M only, or S+M).

---

## M07 · Writers of `reversedAt`, `suspendedAt`, `mergedAt`

### The `Allocation` shape
- `src/records/records.ts:123-126`: `Allocation: obj({ id, billId, attemptId, occurrence, amountCents: cents, reversedAt: opt(instant), suspendedAt: opt(instant), mergedAt: opt(instant) })`. Type alias at `records.ts:226`. The three fields are independent optional instants; the schema has no cross-field rule. `[probe]` (probeDecode): `decode('Allocation', ...)` accepts all 8 combinations of the three fields.
- `src/records/schema.ts:67-69`: the `instant` schema accepts any ISO UTC text ending in `Z` with 0..3 fraction digits and returns it canonicalized (see M09).
- Design only (not proof): HANDOFF line 198, "a live allocation has none of the three".

### Writers (every one found)
Searches: `grep -rn "reversedAt\|suspendedAt\|mergedAt" src context` (non-test hits are only those listed here); `grep -rn "reverse_allocation\|suspend_allocation\|'reallocate'\|kind: 'allocate'"`; `grep -rn "mergedAt\|merged" src`.

| Field | Change kind and emitter | `applyChanges` branch | Value written and its source |
|---|---|---|---|
| none (creates a live allocation) | `allocate`, emitted at `decide.ts:728` (a receipt upgrades a scheduled payment counted on no cycle), `:750` (new Auto payment), `:847` (reschedule re-allocates), `:859` (new scheduled payment) | `state.ts:122-127` pushes `{id: provisionalId(proposal, local), billId, attemptId, occurrence, amountCents}`; no instant field | none |
| R | `reverse_allocation`, emitted at `decide.ts:325` (`correctionChanges`: a failure, return or cancellation tied to an attempt) and `decide.ts:841` (`scheduledChanges`: a notice that changes a scheduled payment). Both loop `state.allocations` with test `a.attemptId === id && a.reversedAt === undefined` | `state.ts:128-130`: `a.reversedAt = c.at`, unconditional overwrite | `c.at = env.now.device` at both sites, i.e. `DecideInput.now.device` (`types.ts:87-91,100`; `decide.ts:61`). Not an event date, claim date or another record's field. The claim's date goes to `PaymentAttempt.endedOn` (`state.ts:116-117`). |
| S | `suspend_allocation`, emitted only at `displace.ts:79`, one per allocation in `here`, which is the allocations on the displaced cycle that pass `live()` (`displace.ts:60`, `:37`) | `state.ts:131-133`: `a.suspendedAt = c.at`, unconditional | `c.at = input.now` = `DisplaceInput.now` (`displace.ts:18`) |
| M | none. No `Change` kind sets it (`types.ts:108-209` lists every kind), no `applyChanges` branch, no engine or store code constructs it. Non-test mentions: schema (`records.ts:125`), readers (M11), and `storeSuite.ts:1277` (`modify(... { mergedAt })` in a store test) | none | none. Design (DD-27, `FEAT-001-design-04_DECISIONS.md:102`) assigns the writer to the unbuilt application layer. |
| occurrence (not one of the three) | `reallocate`, emitted at `displace.ts:66` for the live `here` allocations of a cycle that a lineage `replaces` names | `state.ts:134-136`: `a.occurrence = c.occurrence` | does not touch R, S or M |

- Direct construction of an `Allocation` outside `applyChanges`: none in non-test source (`state.ts:123-127` is the only literal). Stores build `Allocation` values by decoding persisted JSON. The store accepts any record through `put`; there is no Allocation-specific guard (`grep Allocation src/store` gives only `effects.ts:112,115` and `kernel.ts:431`).
- Does any writer clear a field? No. `updateAllocation` (`state.ts:64-71`) copies the record and the three branches only assign. The `delete` statements in `state.ts` (`:147,:161,:167-168,:177-178,:194`) are on `CycleState`. The store layer would not stop a caller from putting an allocation without a field; no test or guard covers that. Reach: enumerated for non-test `src/`.

### Combinations of the three on one allocation
Reach: derived from the writer table for engine-produced states. Stored and supplied shapes are unconstrained (the schema accepts all eight).

| R | S | M | Producible by the current code? | Producing sequence or excluding guard |
|---|---|---|---|---|
| - | - | - | yes | `allocate` |
| - | S | - | yes | `displace` on a live allocation (`displace.ts:60,79`) `[probe]` seq1 |
| R | - | - | yes | `reverse_allocation` on a live allocation |
| R | S | - | yes | S first (displace), then `reverse_allocation`. Both emitters filter only on `reversedAt === undefined` (`decide.ts:325,841`), so a suspended allocation is reversed too. `[probe]` seq1 (accepted payment, displaced, then a failure notice): the allocation ends with R `2026-10-24T09:00:00.000Z` and S `2026-10-02T09:00:00.000Z`. seq2 (scheduled payment, displaced, then a reschedule notice): `reverse_allocation` is emitted for the suspended allocation. |
| R first, then S | | | no | `displace` suspends only `live()` allocations (`displace.ts:37,60`), so a reversed allocation is never suspended afterwards. Excluded by that guard. |
| - | - | M | no writer in `src/` | stored or supplied only |
| R | - | M | M writer absent; the reversers do not test M (`decide.ts:325,841`), so a merged allocation would be reversed | supplied or tests only: `combined.test.ts:224-228` ("[S-44][EX-34][DD-30] the failed overlay on the user's entry ...") and `:475-491` ("[S-52][C4a][DD-30] R2b ...") build R+M |
| - | S | M | M absent. S-after-M is excluded in `displace` (`live()` tests M, `displace.ts:37`). M-after-S is unbuilt. | not producible today |
| R | S | M | not producible today (needs M) | |

Tests that pin writers: `displace.test.ts:109-111` ("[S-62] no allocation is reversed and no attempt changes lifecycle") and `:114-124`; `:172-182` ("[S-63] ... re-keys al-1 and al-2 to O3, still live and never suspended"); `decideCorrections.test.ts:20-22` (`expectEnded`: reverse at `now`); `reviewCycle7.test.ts:109-112`; `decideCombined.test.ts:99-104` ("[S-67][DD-30]"). No test pins "no writer clears a field" or the R+S combination. seq1 and seq2 are not covered by a test.

Surprise: the reverse emitters treat a suspended allocation as an ordinary unreversed one. The live test in `displace.ts:37` (three fields) differs from the "unreversed" test the reversers use (one field). See M11.

---

## M08 · Allocations of one attempt

Reach: derived from the full set of `allocate` emitters (enumerated, four) and the guard at each, for states built by the engine. Supplied and stored states are unconstrained (observed: no validator).

### Which operations add, which modify
- Add an allocation to an attempt: only `allocate` (`state.ts:122-127`). Emitters: `decide.ts:728`, `:750`, `:847`, `:859`.
- Modify an existing allocation: `reverse_allocation` (`state.ts:128`), `suspend_allocation` (`:131`), `reallocate` (`:134`). `updateAllocation` (`state.ts:64-71`) maps over every allocation whose `id` equals the given id, in place (array position unchanged).
- Nothing removes an allocation from the array in `applyChanges` (observed over every `case` branch).

### Counts per attempt
- Guard at each `allocate` emitter (derived):
  - `:750` and `:859` create a new attempt in the same proposal (`create_attempt` local 0, `allocate` local 1), so the attempt has no other allocation.
  - `:728` runs only when `res.places === true` (`decide.ts:727-729`). `places` is set only at `owner.ts:395-398`, under `!state.allocations.some(x => x.attemptId === a.id && x.reversedAt === undefined)`: the attempt has no unreversed allocation (a suspended or merged one counts as held).
  - `:847` runs after `decide.ts:840-842`, which reverses every allocation of the attempt that is unreversed in the state the decision read.
- Therefore, in states `applyChanges` builds from a state that satisfies it, an attempt has at most one unreversed allocation (invariant I1). Reach: derived over the four emitters. Nothing in the repository checks it. `grep -rn -i "exceed\|never exceed"` finds only prose; the spec line "an attempt's live allocations never exceed its amount" (`04-...md:125`) has no code counterpart.
- How many can lack all three fields at once: 0 or 1 (by I1). How many can carry S without R or M: 0 or 1, and then no live one exists (live and S-only are both "unreversed"). The pair "live + S-only" cannot be produced by the engine, so M11 sets S2 and S2b were built by supply, not by sequence.
- Two live allocations of one attempt (supplied): an accepted attempt gives two rows on one cycle (`[probe]` set 7b, same-cycle layout: `rows[accepted,accepted]`), or one row per cycle if split.
- Many allocations carrying R: unbounded; each reschedule or reallocation sequence adds one reversed allocation (seq2 gives `al-s` reversed+suspended plus a new live `@0:0`).

### Equal values
- Same `reversedAt` on two allocations of one attempt: every `reverse_allocation` of a call gets `env.now.device` (one value per `decide` call). By I1 each proposal reverses at most one allocation of an attempt, so a tie inside one call needs two proposals of the call that both act on the attempt after the first allocated a new one. Two probes (two scheduled events naming one schedule, probeTie and probeTie2) produced the first as `notice` with no `allocate`, so no tie was observed. This route is **unresolved** (follow-up F1). Across calls a tie needs two decisions with the same canonical-millisecond `now.device`. Nothing requires `now.device` to increase (M09), so no code excludes it: derived, not observed.
- Same `suspendedAt` on two allocations: yes. `displace` writes `input.now` to every live allocation on the displaced cycle (`displace.ts:79`), so allocations of different attempts always share it (`displace.test.ts:133-144`).
- Same `mergedAt`: no writer; unresolved by construction.

### Combinations
- R with M: the engine cannot produce it (no M writer); the reversers would produce it from an M allocation. R with S: can coexist (M07). R with S with M: not producible today. Supplied and stored states can hold any of them.
- Order of S and R instants: S is written at displacement, R at a later decision, but no code compares them (M09).

### Position, id order, creation order
- `applyChanges` appends new allocations to the end (`state.ts:123`), modifies in place and never reorders. Within one `decide` call, array position among the allocations it creates equals creation order. Stored allocations precede them as supplied (`decide.ts:66-72` `stateOf` copies the arrays; `contextOf` filters keep order, `decide.ts:964-1004`).
- Supplied inputs: nothing sorts or validates them. `EngineState` arrays are `readonly Allocation[]` with no order contract (`types.ts:53-68`).
- The store returns lists "in key order" (`context/CONTRACTS.md` C3 Port paragraph; `kernel.ts:254-264` `currentAll` sorts by key text; the S7 note requires UTF-16 code-unit order). An allocation's key is its `id`, so allocations read from the store arrive in id text order, not creation order. For the store's own id form (`newId`: `${installationId}:${kind}:${counter}`, `kernel.ts:360-364`), text order differs from creation order once the counter reaches 10 (`"inst:Allocation:10" < "inst:Allocation:9"`, computed). Design (HANDOFF lines 222-224) says decision-created records take ids derived from the decision id and a local index; not built.
- Where order is used: `occurrenceOfAttempt` reads array position (M11 site A); `cycleFacts` ranks by instant then id text (site B); `displace` sorts `here` by id text (`displace.ts:61`) and orders pickers by the first allocation of each attempt in that list (`:75`). The same allocations can therefore give different answers at different sites (observed, M11 sets 5 and 7c).

Tests: `reviewCycle15.test.ts:68-80` ("a failed payment that had two allocations on its cycle": one row), `reviewCycle16.test.ts:128-148` ("a failed payment that moved between cycles": one row on the last holder), `reviewCycle12.test.ts:28-37`, `displace.test.ts:114-124`. None asserts I1.

---

## M09 · Instants: source, format and comparison

### The contract text
`context/CONTRACTS.md:53-57` (C1 `time.ts`): "accepted as ISO 8601 UTC ending in `Z` with 0 to 3 fraction digits; **written** in one canonical form, `YYYY-MM-DDTHH:MM:SS.sssZ` (what `toISOString` writes), so instants the module writes compare lexically. `parseInstant`, `isInstant`, `isCanonicalInstant`, `instantToMs`, `instantFromMs`, `canonicalInstant`, `compareInstants`. Years 0001..9999. **Obligation:** store and compare only canonical instants (convert with `canonicalInstant` at every boundary that receives one)." Also `CONTRACTS.md:116-117`: "**instants are always written canonically**" (codec). Clock: `CONTRACTS.md:97-99` ("every component receives time as an injected `Clock`").

### Where injected time enters
- `decide`: `DecideInput.now: EngineNow { device: Instant; anchored: AnchoredInstant }` (`types.ts:87-91,100`), copied by `envOf` (`decide.ts:61`). Only `device` is read: `decide.ts:325,841` (`at: env.now.device`). `anchored` is read by no engine code (`grep -n anchored src/engine/*.ts` finds only the type).
- `displace`: `DisplaceInput.now: Instant` (`displace.ts:18`), used at `:67,79,81,101`.
- `replay`: `ctx.now` from the stored `DecisionContext` (`replay.ts:37`); `contextOf` stores `env.now` (`decide.ts:992`). No clock read.
- Environment: none. No `Date`, `Date.now`, `performance` or `Math.random` in `src/engine/` (grep returns nothing); `scripts/check.mjs` rule R4 bans them outside `src/core/systemClock.ts`. The only clock implementation (`systemClock.ts:14-16`) returns `instantFromMs(Date.now())`: canonical, millisecond resolution, not monotonic. Nothing in `src/` builds an `EngineNow` from a `Clock`; that is the unbuilt S6.

### One value per decision?
- `decide`: every `reverse_allocation.at` of one call is `env.now.device`: one value per call (enumerated: two emitters). `noticeSentAt` (`decide.ts:838,857`) comes from `observation.sentAt`, a different source.
- `displace`: `suspendedAt` (`:79`), `displacedAt` through `set_displaced` (`:81,:101`; `state.ts:182`) and through `move_cycle_state` (`:67`; `state.ts:196`) are all `input.now`: one value per call. Design (S3 notes item 16): "`reversedAt`, `suspendedAt` take `now.device`".

### Any check that a decision's instant is later than stored ones?
Absent. Searches: (1) every comparison of an instant-typed value in `src/engine/`: only `owner.ts:579` (`cand.sentAt < a.noticeSentAt`, text compare) and `combine.ts:296-297` (the ranking); (2) `grep -rn "compareInstants\|instantToMs\|parseInstant\|isInstant\|isCanonicalInstant\|canonicalInstant" src` outside `src/core` and `src/records/schema.ts`: no hit in `src/engine/`; (3) `decodeDecisionInputs` (`replay.ts:67-81`) checks container shapes only. `[probe]` (probeInst): `applyChanges` with `reverse_allocation at: 'garbage'` stores `reversedAt: "garbage"`, and with `at: '2026-10-20T10:00:00Z'` stores that non-canonical text. The engine never canonicalizes or validates `at`, `now` or `sentAt`. Canonicalization happens only when a record is decoded or encoded (`schema.ts:67-69`; `[probe]` decode of `...00.5Z` returns `...00.500Z`).

### Formats accepted and produced
- Accepted by `parseInstant` (`time.ts:9,14-29`): `^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,3}))?Z$`; valid civil date; hour <= 23, minute <= 59, second <= 59 (no `:60`). Refused: offsets (`[probe]` `+00:00` is `bad_value`), lower-case `z`, 4 or more fraction digits (`[probe]` `bad_value`), missing `Z`.
- Produced: `instantFromMs` and `canonicalInstant` (`time.ts:52-70`), `systemClock`, `instantAt` (`CONTRACTS.md:89`).
- Validators and normalizers: `parseInstant`, `isInstant`, `isCanonicalInstant`, `canonicalInstant`, `compareInstants` (`core/time.ts`) and the record `instant` schema. No engine entry point calls any of them.

### Does text order always agree with time order among accepted formats?
No. Counter-examples among accepted non-canonical forms (computed):
- `"2026-10-20T10:00:00.5Z" > "2026-10-20T10:00:00.51Z"` as text, while 500 ms < 510 ms.
- `"2026-10-20T10:00:00Z" > "2026-10-20T10:00:00.001Z"` as text, while earlier by 1 ms.
- `"...00.5Z" > "...00.50Z"` as text, though equal in time.
Among canonical forms (fixed width, years 0001..9999, three fraction digits) text order equals time order: derived from the fixed-width format; `core.test.ts:48-56` pins the canonical form and `compareInstants('...59Z','...59.001Z') < 0`.
Effect `[probe]` (probeInst): a failed attempt with al-1 R `...00.5Z` on O1 and al-2 R `...00.51Z` on O3 (al-2 reversed later) has its one row on O1, so the ranking picked the earlier instant. Every stored record goes through `decode`, which canonicalizes (observed), so non-canonical text reaches the engine only through supplied states and through the in-memory state `applyChanges` builds from a non-canonical `now`.

Tests: `core.test.ts:48-56,77`; no engine test uses a non-canonical instant.

Surprise: `EngineNow.anchored` is carried through `DecisionInputs` but read by no engine code, and no engine code validates that an instant it receives is accepted by `parseInstant`.

---

## M10 · Record ids: generation and text order

### Generators and forms
- Provisional: `provisionalId(proposal, local)` = `` `@${proposal}:${local}` `` (`state.ts:10-12`). Used at `state.ts:86` (`create_attempt`), `:124` (`allocate`), `:202` (`put_overlay`) and by `refId` (`:20-22`). These are the only three record kinds the engine creates; `CardSpec` and `Effect` have no id field (`types.ts:217-241`).
- `proposal`: `decide` passes `proposals.length - 1`, the proposal's index in the call (`decide.ts:123,132`). `correctionFacts` passes `-1` for a throwaway state (`decide.ts:429`), giving ids such as `@-1:0` that never leave that function.
- `local` values emitted: create_attempt 0 with allocate 1 (`decide.ts:746,750`; `:853,859`); allocate 0 (`:728`; `:847`); put_overlay 0 (`:739`; `:329` via `startLocal` 0 from `:348`; `:339` via `local` 0). Enumerated: no proposal contains two creations with the same `local`, across record kinds.
- References: `refTo(id)` maps `@N:M` back to `{proposal, local}` (`state.ts:15-18`, regex `^@(\d+):(\d+)$`; a stored id or `@-1:0` becomes `{ id }`). `refId` resolves `{local}` with the current proposal index. Test: `reviewCycle1.test.ts:189-203` ("[S3 notes item 16] a later proposal refers to a record an earlier one created as { proposal, local }").
- Stored forms: `StoreWriter.newId(kind)` gives `${installationId}:${kind}:${counter}` (`port.ts:48-49`, `kernel.ts:360-364`; used in `storeSuite.ts:1262`). Design says decision-created records take ids derived from the decision id and a local index (`FEAT-001-design-04_DECISIONS.md` DD-12; HANDOFF 222-224; S3 notes item 16: `${decisionId}:${n}`): specified, not built.

### Where a provisional id is replaced
Shown absent. Searches: `grep -rn "provisional\|renam\|decisionId}:" src --include=*.ts` (non-test) finds only the `state.ts:9-12` comment ("S6 renames it") and the `index.ts:22` export; `grep -rn "provisionalId" src`; `grep -rn "refTo\|refId"` finds only `decide.ts` and `state.ts`. No code maps `@N:M` to a stored id. The engine returns changes that refer to `{local}` or `{proposal, local}`, plus `allocationId` strings that may name a provisional id (S3 notes A6 (9): "which S6 maps (obligation)"). Design intent only.

A provisional id does leave the call inside returned data. `[probe]` (probeIds): for an email with a receipt then a credit, the second proposal's `inputs.context.state.attempts` is `["@0:0"]` and `.allocations` is `["@0:1"]`, because `contextOf` records the state the decision saw, which includes the earlier proposal's applied changes (`decide.ts:123,964-1004`). So `DecisionInputs` can contain unreplaced provisional ids.

### Uniqueness
- Within one `decide` call: unique per (proposal index, local) by the enumeration above; derived. `updateAttempt` and `updateAllocation` act on every record with the matching id (`state.ts:56-71`), so a duplicate would be modified together (derived; the engine produces no duplicate).
- Across calls: not unique. Each call restarts at proposal 0 (`@0:0`, `@0:1`, ...). `[probe]` two identical calls give identical output (probeIds: SAME true). Nothing in the repository feeds one call's returned state into another: `applyChanges` is used only inside `decide` (`decide.ts:123,132,429`) and exported at `index.ts:22`.
- Against stored ids: no check. A stored id beginning with `@` is not excluded (`records.ts` ids are `str`).

### Same input, same provisional ids; replay
- `decide` is deterministic in its input (`[probe]` SAME true). Provisional ids are produced only by `applyChanges` (`state.ts`), never by `decideUnit`, which ignores its `index` argument (`decide.ts:530` `void index`).
- `replay` calls `decideUnit(unit, ctx.state, env, 0)` (`replay.ts:59`), returns only `{outcome, ruleId, facts}` (`:60`), and reaches `applyChanges` only inside `correctionFacts` with `-1` (`decide.ts:429`). It neither reproduces nor compares provisional ids. The replay check in `fixturesA.ts:302-317` compares outcome and rule id. Replay on a stored context holding `@0:0` ids works (`[probe]` REPLAY: `auto R9.auto`, `ask R4.credit.ask`).

### Text order (computed)
- `"@1:10" < "@1:2"`, `"@10:0" < "@2:0"`, `"@9:0" > "@10:0"`: multi-digit parts compare as text, not as numbers. Creation order is `@1:2` then `@1:10`; text order is the reverse.
- Provisional against stored: `@` is U+0040. `"@0:0" > "0abc:Allocation:1"` and `> "9x:..."` (stored ids starting with a digit sort before every provisional id), but `"@0:0" < "Abc:..."`, `< "abc:..."`, `< "inst-1:..."` (stored ids starting with a letter sort after). Whether a provisional id sorts before or after a stored one depends on the first character of the installation id; nothing fixes it.
- Stored: `"inst:Allocation:10" < "inst:Allocation:9"`.
- Where the engine compares ids as text: `combine.ts:297` (`a.id > held.id`, the last-held tie), `combine.ts:91-92` (`byDateThenId`, email refs and payment ids), `displace.ts:52,61`, `owner.ts` `billAttempts` (`cmp(a.id, b.id)`), `relate.ts:49-59`. The tie at `combine.ts:297` decides which allocation "last held" a payment.

Tests: `reviewCycle1.test.ts:189-203`; `fixturesA.ts:302-317` (replay of outcome and rule only).

---

## M11 · Every site that classifies or chooses an allocation

### Sites and their exact tests
Searches: non-test `grep -rn "reversedAt\|suspendedAt\|mergedAt" src`; `grep -rn "occurrenceOfAttempt\|lastHeld\|needsPlacing\|\.allocations" src/engine`. `decide.ts`, `owner.ts`, `state.ts`, `replay.ts`, `facts.ts`, `rules.ts` were read for allocation uses.

- **A. `occurrenceOfAttempt`** (`relate.ts:94-98`): allocations of the attempt in array order; `live` = first with R, S and M all undefined; result = `(live ?? allocations[allocations.length-1])?.occurrence`. Tie rule: array position (first live; else last). No instant or id is compared. Callers: `relate.ts:102`, `decide.ts:844`, `owner.ts:406,429,450,567,586,645,671,680,712`.
- **B. Last-held ranking** (`combine.ts:293-298`): per attempt, `rank(x)` = `'￿'` if R and M are undefined (S ignored), else `x.reversedAt ?? x.mergedAt ?? ''`. The held allocation has the greater rank (text compare); ties go to the greater `id` text (`a.id > held.id`). Array position is not consulted.
- **C. Row loop on a key** (`combine.ts:299-328`): skip any allocation with S (`:300`) or on another occurrence; `live` = R and M undefined (`:303`); `oneRow` = this allocation is B's choice (`:304`). By attempt lifecycle: `withdrawn` gives a `withdrawnPayments` row only if `oneRow` (`:305-307`); `scheduled` counts toward `scheduled` only if `live` (`:308-312`); other sources: `accepted` gives a row unless R is set, or M is set and the attempt has no `linkedPaymentId` (`:317`); a merged allocation of a linked attempt is a row with `linkedTo` (`:320`); `failed` and `cancelled` give a row only if `oneRow` (`:322-325`). Attempts with `source === 'scheduled'` and lifecycle `accepted`, `failed` or `cancelled` give no row (`:313`).
- **D. `needsPlacing`** (`combine.ts:366-376`): when the key's host occurrence has `state === 'open'`: every allocation with S set, the same `billId`, `occurrence !== key`, whose attempt exists and has lifecycle `accepted`. R and M are not tested.
- **E. `displace`** (`displace.ts:37,43-47,58-61`): `live` = R, S, M all undefined; `holdsEmailState` counts any live allocation on the cycle; `here` = live allocations on the displaced cycle sorted by `id` text; one picker per attempt in order of first appearance in `here`. With no live allocation but other email state, the cycle only has its hold ended and is marked displaced (`:97-103`). With neither, it is skipped (`:58`).
- **F. Reversal filters** (`decide.ts:325`, `:841`): reverse every allocation of the attempt with `reversedAt === undefined` (S and M ignored).
- **G. Receipt-places test** (`owner.ts:395`): a scheduled attempt whose receipt confirms it is "counted on no cycle" only if no allocation has `reversedAt === undefined` (S-only and M-only count as held). Then `assignReceipt` places it and `allocate` is emitted (`decide.ts:727-729`).
- **H. `withoutPayment`** (`owner.ts:363-365`): drops every allocation of the attempt; no classification.
- **I. Store cycle-removal guard** (`kernel.ts:431`): any allocation naming the cycle blocks removal, whatever its fields.
- `state.ts`, `replay.ts`, `facts.ts`, `rules.ts`: no classification (`state.ts` writes fields only).

### Table
Observed `[probe]` (probeM11). The attempt is `accepted` unless the cell says otherwise. al-1 is on O1 and, where there are two, al-2 on O3 ("split" layout). Array order as listed. T1 < T2. "np" = needsPlacing row for the attempt; "-" = nothing; "wd" = withdrawn row. "Last held" = site B's choice.

| Set | A `occurrenceOfAttempt` | B last held | C rows (accepted / failed / withdrawn / scheduled) | D np (accepted attempt) | E `displace` | F reversers | G receipt-places |
|---|---|---|---|---|---|---|---|
| S1 one live (al-1) | O1 | al-1 | row O1 / row O1 / wd row O1 / scheduled on O1 | - | suspends al-1, one picker | reverses al-1 | held (not placed) |
| S2 live al-1 (O1) + suspended al-2 (O3), array [al-1, al-2] (supplied; excluded by I1) | O1 (first live) | al-2, the suspended one (both rank `￿`, greater id) | row O1 / none anywhere / none anywhere / scheduled on O1 | on O1 | suspends al-1 only | reverses both | held |
| S2b suspended al-1 (O1) + live al-2 (O3), array [al-1, al-2] | O3 (first live) | al-2 (live) | row O3 / row O3 / wd row O3 / scheduled O3 | on O3, the cycle that also holds its row | suspends the live one (al-2) | reverses both | held |
| S3 suspended only (al-1) | O1 (last allocation) | al-1 | none / none / none / none | on O3, not on O1 | nothing to suspend; only the cycle-state move (hold ended, displaced) if the cycle holds other email state, else skipped | reverses al-1 (becomes R+S) | held (the picker places it) |
| S4 one allocation with R=T1 and S=T2 | O1 | al-1 (rank T1; S ignored) | none / none / none | on O3, although reversed | not live: nothing | already reversed: nothing | counted as reversed (a scheduled attempt would be placed by its receipt) |
| S5 al-1 R=T1 (O1); al-2 R=T1 + S=T2 (O3); array [al-1, al-2] | O3 (array-last) | al-2 (tie on T1, greater id) | none / none / none | on O1 (al-2's own cycle excluded) | nothing | nothing | reversed |
| S5b same, array [al-2, al-1] | O1 (array-last) | al-2 | as S5 | as S5 | as S5 | as S5 | as S5 |
| S6 al-1 R=T1 (O1); al-2 M=T2 (O3) | O3 (array-last) | al-2 (T2 > T1) | none* / row O3 / wd row O3 | - | nothing | reverses al-2 (becomes R+M) | al-2 unreversed: held |
| S6b al-1 R=T2 (O1); al-2 M=T1 (O3) | O3 | al-1 (T2) | none* / row O1 / wd row O1 | - | nothing | reverses al-2 | held |
| S7a al-2 R=T1 (O3), al-1 R=T2 (O1), array [al-2, al-1] | O1 (array-last) | al-1 (T2) | none / row O1 / wd O1 | - | nothing | nothing | reversed |
| S7b two live, array [al-2, al-1] (split) | O3 (first live in array) | al-2 (greater id) | rows on O1 and on O3 / one row O3 / wd row O3 | - | suspends both, one picker, amount summed | reverses both | held |
| S7c al-9 (O1) and al-10 (O3), both R=T1, array [al-9, al-10] | O3 (array-last) | al-9 (text "al-9" > "al-10") | none / row O1 / wd row O1 | - | nothing | nothing | reversed |

`*` An accepted merged allocation is a row only when the attempt has `linkedPaymentId`; then al-2 gives an accepted row with `linkedTo` on O3 (`combine.ts:317-320`; `combined.test.ts:240-243,475-491`), whichever allocation B chose.

### Where the sites disagree on one payment (observed)
1. A vs B/C: S5, S5b and S7c. `occurrenceOfAttempt` follows array position; the row follows instant then id text. S7c gives O3 from A and a row on O1 from B/C.
2. B vs C: a suspended-only allocation ranks as the latest in B (S is ignored), so when it is the last held, C drops the payment's row from every cycle. S2 (failed or withdrawn), S3, S4 and S5 give "none anywhere" for ended payments. S2 against S2b shows a row or no row depending only on which allocation has the greater id.
3. C vs D: an accepted attempt whose allocation has R and S is not a row (C skips S) but is listed in needsPlacing on other cycles (D does not test R): S4, S5.
4. E vs F: displace suspends only fully live allocations; the reversers reverse suspended ones too.
5. F/G vs A: G treats S-only as held and R+S as not held; A treats both as not live.
6. M: D does not test M; A, B and C treat it as ended (B ranks it by its instant, below live).

Producibility `[probe]` (probeSeq):
- seq1 (accepted attempt, displaced, then a verified failure notice): the allocation is R+S, the attempt is `failed`, and there is **no row on any of the three cycles** (STATE 2: `e` empty for 10-15, 11-15, 12-15).
- seq2 (scheduled attempt displaced, then a reschedule notice, then a receipt that confirms it): an accepted attempt with a reversed+suspended allocation on the displaced key and a live allocation `@0:0` on 11-15. 11-15 lists the payment both as an accepted row (`att-s:accepted`) and in `needsPlacing`; 12-15 lists it in `needsPlacing` (STATE 3).

Tests that pin sites: `reviewCycle15.test.ts:68-80` and `reviewCycle16.test.ts:128-148` (B/C: one row on the last holder), `combined.test.ts:594-601` ("[S-55] B: an earlier $60.00 displaced to needsPlacing ... no row for it"), `displace.test.ts:133-144,285-292` (D), `reviewCycle12.test.ts:28-37` (G: "a displaced payment is left to its picker, never placed twice"), `combined.test.ts:240-243`, `reviewCycle3.test.ts:108-112` (merged counts only as the entry it merged into). No test covers S2, S4, S5, S7b, S7c, seq1 or seq2.

---

## M12 · Consumers of the chosen allocation, the ended row and the needs-placing list

Reach: enumerated for `src/` (callers found by `grep -n "occurrenceOfAttempt\|watchEnds(\|cycleFacts(\|combinedOf(\|combineFacts(\|emailHeldByBilltap(\|isOpen(\|needsPlacing\|withdrawnPayments" src`), then observed for the three cases below by `decide` runs `[probe]` (probeM12, probeM12b). Layers above `src/engine` are not in the repository.

### Consumers of `occurrenceOfAttempt` (chosen allocation)
| Caller | What it does with the occurrence |
|---|---|
| `relate.ts:102` `watchEnds` | end of the watch period for an attempt (`watchEndsFor`, `:106-116`); occurrence absent from the host read gives the 35-day cap; used by `owner.ts:621,710` |
| `decide.ts:844` | the cycle a rescheduled payment leaves; `endHold(state, oldOcc)` |
| `owner.ts:406,429,567,586,671,680,712` | `res.occurrence` of a resolution (receipt, withdrawn payment, ended notice, known notice, correction, several-corrections options, credit). It becomes `CandidateResolution.occurrence`, then `DecisionProposal.occurrence` and `owner`, `cards[].occurrences`, `effects[].occurrence`, `changes[].occurrence` |
| `owner.ts:450` | `laterCycle(...)` comparison cycle |
| `owner.ts:645` | `watched(a.effectiveDate, occ)` for a correction |

### Consumers of `cycleFacts` (rows, ended and withdrawn rows, `needsPlacing`)
| Consumer | Reads | Visible result |
|---|---|---|
| `combineFacts`/`combinedOf` (`combine.ts:95-180,385-389`) | `emailPayments` (counted rows; `pairEnded` from rows with `linkedTo`, `:99-101`; add-back, `:155-156`), `withdrawnPayments` and `needsPlacing` (only in `stillSettles`, `:256-258`), `scheduled` | `CombinedCycle` (`owedCents`, `remainingCents`, `settled`, `countedPayments`, `flaggedPayments`, `notYetScheduledCents`, `totalsCents`, `basis`), exported as `combineCycle` (`index.ts:21`) for BillTap's reader. `needsPlacing` never changes `remainingCents`; it can only turn off a settled-by-own-payment result (`:258`) in the non-reconciled, no-statement branch. |
| `combinedOf` callers | `isOpen` (`relate.ts:67-71`, used by `assignReceipt` `owner.ts:264,542`, `decide.ts:252,916`), `windowOpens` (`relate.ts:83`), `matchAmount` (`relate.ts:169`), `isClosed` (`decide.ts:416`), `correctionFacts` coverage (`:430`), `pastDueFacts` (`:452`) | decide rule facts, so outcome, rule id and changes. The cycles a `two_cycles` picker offers are `assignReceipt`'s open cycles (`owner.ts:261-270`; card at `decide.ts:775-779`). |
| `holdsPayment` (`owner.ts:224-226`) | any `accepted` row on the cycle | `receiptCycle`, so where a receipt goes |
| `liveEntries`, `entryEnded` (`owner.ts:232-236,334-338`) | ended rows with `linkedTo` | a user's entry counts as failed only through its overlay or a pair row; used by `heldPayment`, `resolveReceived` step 4 and `correctionFacts.ended` (`decide.ts:438`) |
| `heldPayment` (`owner.ts:358`) | accepted rows, except the confirmed payment | `other_accepted` relation, so an `another_payment_email` card whose `attempts` are those refs (`decide.ts:786,793`) |
| `acceptedOn` (`decide.ts:648-650`) | accepted rows | `which_payment_failed` card `attempts` when none is tied (`decide.ts:611`) |
| `emailHeldByBilltap` callers (`decide.ts:311` `pairOf`; `owner.ts:659`) | accepted unlinked rows and `linkedTo` | `set_attempt_status.linkedPaymentId` and `put_overlay` on the entry (`decide.ts:317-331`); the `pairedTo` set |
| `cycleFacts` export (`index.ts:21`) | the whole `EmailCycleFacts` | declared consumer: S6's `cycleViews` (`src/app/types.ts:98-102`: `EmailCycleView.needsPlacing`, `withdrawnPayments`, `emailPayments`), which adds card tokens; not built. A test builds that view by hand (`fixturesB.ts` `toView`). |

`cycleRevisions` and `hostFingerprints`: the engine mentions neither (`grep -rn "cycleRevisions\|hostFingerprints" src` gives `records.ts:155`, `kernel.ts:324`, store tests). In the store, `effects.ts:112-118` raises the `cycleRevision` of every occurrence named by an `Allocation` before or after a change (R, S, M and reallocation all count: `storeSuite.ts:1249-1280` "[S-24]"), and the finalizer may stamp `cycleRevisions` on cards written in the commit (`kernel.ts:320-324`). What keys a card's `cycleRevisions` is S6's (design only, HANDOFF lines 201, 346).

### Per-case handling (observed `[probe]` unless marked derived)
Case 1: an ended payment with no row on any cycle. Producible by seq1 (accepted, displaced, failure notice); also by M11 sets S2, S3, S4, S5 with a failed or withdrawn attempt.
- `combineFacts`: no row, so `countedPayments`, `pairEnded` and add-back do not include it; no "failed" row exists on any cycle (probeSeq STATE 2). Its amount is not added back after a statement (`:155-156` reads rows only; derived).
- `pairOf` (`decide.ts:306-311`): `findOccurrence(state, occurrence)` is undefined for a displaced key the host read no longer lists, so a later correction records no `linkedPaymentId` and no overlay on a paired user entry (derived from `:309-310`).
- `entryEnded`/`liveEntries`: a user entry linked to the attempt reads as standing because no pair row exists (derived from `owner.ts:334-338`).
- `occurrenceOfAttempt` still returns the attempt's last allocation's occurrence, so owner resolution still finds the attempt. Probe D (failed attempt, R+S allocation on a displaced key, a later receipt) gives `ask R9.ask`, card `receipt_after_return`, `occurrences: ["bill-A@2026-10-15"]` (the displaced key), `attempts: [{id:'att-1'}]`.
- Final output in this repository: the absent row in `EmailCycleFacts` and `CombinedCycle`, and the outcome and card above. The user-facing list (`EmailCycleView.emailPayments`) is S6's; nothing in the repository renders it.

Case 2: an allocation carrying both R and S.
- `occurrenceOfAttempt`: not live; chosen only as the last in array order. Probe F (accepted attempt, R+S allocation on the displaced key, receipt with the confirmation number) gives `auto R9.same_payment`, `changes: [attach_evidence]`, `occurrence` = the displaced key, effect `payment_confirmed@<displaced key>`.
- `cycleFacts`: skipped on its own cycle (C); ranked by R (B); listed in `needsPlacing` of the other open cycles when the attempt is `accepted` (D), e.g. probeSeq STATE 3.
- `combineFacts`: `needsPlacing` enters only `stillSettles` (`:258`); it does not change counted amounts.
- Final output: the `needsPlacing` entry of `EmailCycleFacts` (declared `EmailCycleView.needsPlacing`, `app/types.ts:100`).

Case 3: a chosen allocation whose occurrence is a displaced key or a key the host read no longer lists.
- `findOccurrence` is undefined, so `combinedOf` returns undefined (`combine.ts:385-388`) and `isOpen` is false (`relate.ts:67-71`). `windowOpens` of the following cycle ignores it. `matchAmount` sees `remaining` 0 (`relate.ts:170-176`), giving `above` or `below` rather than `equal`.
- `resolveReceived.at` (`owner.ts:404-421`): `hostOcc` is undefined, so `confirmChecks` is skipped (`:372`) and `early` is false. Probes:
  - A (accepted, S-only on a displaced key whose cycle state has `displacedAt`; receipt with the confirmation number): `auto R9.same_payment`, `attach_evidence` only. The proposal's `occurrence`, `owner.existing_attempt` and the effect `payment_confirmed` carry the displaced key.
  - B (accepted, live on a key the host read no longer lists): identical.
  - E (S-only, key still listed by the host): identical.
  - C (S-only, a verified failure notice): `alert R6.open.alert`, `set_attempt_status` and `reverse_allocation`, `occurrence` the displaced key.
  - probeM12b: a scheduled attempt with its allocation on an unlisted key (live, or S-only) and a receipt with its confirmation number gives `ask R9.ask`, card `another_payment_email`, `occurrences: [<unlisted key>]`, and no change; the attempt stays `scheduled`. Cause: `matchAmount` against the missing occurrence returns `above` (`relate.ts:176`), so the Auto row's equal-amount condition fails.
- Final outputs in this repository: `DecisionProposal.occurrence`, `owner.occurrence`, `cards[].occurrences`, and `effects[].occurrence` (a `monitoring_event` naming an occurrence the host does not list). `Decision.occurrence` as persisted by S6 is unbuilt.
- The occurrences a displacement picker offers are the open occurrences of the watch read (`displace.ts:73,86`), chosen by host `state === 'open'`, not by `isOpen`.

Tests: `displace.test.ts:133-144`, `combined.test.ts:594-601`, `reviewCycle12.test.ts:28-60`, `reviewCycle16.test.ts:128-148`. The decide-level cases 1 and 3 and the R+S needsPlacing listing are not covered by a test.

Surprise: the displacement picker's offered occurrences and the cycles that needs-placing rows attach to both use host `state === 'open'`, while the receipt `two_cycles` picker uses `isOpen` (combined view not settled).

---

## M13 · From a suspended allocation to being placed

Reach: path observed and read; the placing decision itself is absent from the source (shown by the searches below).

### The path in order
1. Trigger: `displace(input)` is called with a watch read (`displace.ts:49`). No code in the repository calls it (`grep -rn "displace(" src` non-test: the definition and the export at `index.ts:25`). Design: run by an application watch read.
2. Selection (`displace.ts:53-58`): cycles sorted by key text. Skip if the bill is absent from the read, `deleted` or `canceled`. Skip if `dueDate < today` or outside `window`. Skip if the read lists the key. Skip if `displacedAt` is set or the cycle holds no email state (`holdsEmailState`, `:43-47`, which counts a live allocation).
3. Lineage (`:59-71`): if some read occurrence has `replaces` naming the key, the live allocations are `reallocate`d to it and the cycle state moves (`move_cycle_state`); nothing is suspended.
4. Otherwise (`:72-96`): `here` = live allocations (R, S, M undefined) on the key, id-sorted. One proposal per attempt: `suspend_allocation` for each (`at: input.now`); the first proposal also carries `end_hold` and `set_displaced` (`:80-83`). Card `displaced_payment`: `occurrences` and `options` = occurrences of the read with `state === 'open'` (`:73`); actions `pick`, `reject`; `amountCents` = sum of the attempt's allocations here; `paidOn` = attempt `effectiveDate`; `verified` = `attempt.source === 'reported'`; `attempts: [{id}]`; outcome `ask`, result `asked`, rule `DD-09.displaced`; subject `{cycle, occurrence, prompt: 'displaced_payment', attemptId}` (`:85-95`). Observed: probeM11 `displace` rows for S1 and S7b.
5. State change: `applyChanges` (`state.ts:131-133,181-183`): allocation S set; cycle `displacedAt` set; `end_hold` deletes `holdEndsAt` and `backupReminderAt` (`:173-180`). The attempt's lifecycle and amount are unchanged (`displace.test.ts:109-124`).
6. Appearing as an item to place (`combine.ts:366-376`): `cycleFacts(key)` for a host occurrence with `state === 'open'` adds `needsPlacing` rows for every allocation with S, the same bill, a different occurrence, and an attempt with lifecycle `accepted`. So the item appears on every other open occurrence of the bill in the host read, not on the displaced key (`a.occurrence !== key`), and this holds when the displaced key is listed again later (`displace.test.ts:285-292`). It does not appear for a scheduled, failed, cancelled or withdrawn attempt (observed: probeM11 S3 with those lifecycles gives no np), although a picker card is still raised for a scheduled one (`displace.ts:77` does not test lifecycle). On its own (displaced) cycle the payment counts nowhere: C skips S (`combine.ts:300`).
7. Consumers of the item: `EmailCycleFacts.needsPlacing` (`combine.ts:37`), `stillSettles` (`:258`), and the declared `EmailCycleView.needsPlacing` with a `card` token (`app/types.ts:100`). Nothing built reads it beyond `combineFacts`.

### What a placing decision writes
Absent from the source. Searches: `grep -rn "'pick'\|displaced_payment\|\bact(" src` non-test gives only the card-kind and action lists, `CardAction`, the `displace` card, `DecisionSubject` and the `Decision` subject schema (`records.ts:141,145`). No function handles a `pick`. No `Change` kind clears `suspendedAt`: only `reallocate` exists, which sets `occurrence` only (`state.ts:134-136`) and which `displace` emits only for live allocations. Receipts do not place it: `owner.ts:392-395` and the comment at `:393-394` ("A suspended allocation is placed by the DD-09 picker, never by a receipt"); `[probe]` probeM12b and `reviewCycle12.test.ts:28-37` (no `allocate`).
Design (not proof): HANDOFF lines 469-475, "suspension ends only by the user's picker answer ... whose answer re-allocates it under the chosen cycle's matching rules, never by Auto"; S3 notes A26 (1). If the answer were applied by the existing `applyChanges`, `suspendedAt` would stay set after a `reallocate` (no branch clears it). Whether S6 would write a record without the field is open; the store accepts either (M07).

### How the item stops appearing (from the code)
- The attempt's lifecycle leaves `accepted` (failure, cancellation or withdrawal; `combine.ts:371`).
- `suspendedAt` is cleared: no writer exists (M07).
- The host occurrence is not `open` (`combine.ts:366`) or is absent from the read (no `found`).
- The occurrence is the one it was displaced from (`:368`).

### An allocation that also carries R or M
- With R (R+S): excluded from rows (S skip) and, for an accepted attempt, still listed (D ignores R). seq2 `[probe]`: an accepted attempt with an R+S allocation and a live allocation elsewhere is listed as needing placing on the cycle where it also counts as an accepted row, and on a further open cycle. Producing sequence: scheduled payment, displaced, reschedule notice (`decide.ts:841` reverses the suspended allocation), receipt that upgrades it.
- With M (M+S): not producible today (M07; `displace` excludes merged allocations, `displace.ts:37`). D would list it if supplied, since M is not tested.

Tests: `displace.test.ts:81-160` (S-62), `:281-292` (S-64 i, j), `combined.test.ts:594-601` (S-55 B), `reviewCycle12.test.ts:28-37`. Not covered: the R+S listing, and a scheduled suspended payment's absence from `needsPlacing`.

---

## Cross-mission discoveries
1. Three sites choose "the" allocation of an attempt by three different rules: array position (A), instant then id text with S ignored (B), and "no field set" (E, A's live test). They disagree on observed sets (M11 table).
2. An accepted-then-displaced-then-failed payment (seq1) has no row on any cycle. A displaced-rescheduled-confirmed one (seq2) is both a counted row and a needs-placing item. Both come from decisions the engine itself makes in sequence, not from supplied shapes.
3. `reversedAt` instants come from a call-wide `now.device` (M09) and the ranking compares them as text (M09, M11). Two reversals in one call would tie; the tie falls to id text, and provisional ids (M10) interleave with stored ids according to the installation id's first character.
4. `mergedAt` is read at five sites and written by none (M07); every merged-allocation behavior in the code rests on supplied fixtures.
5. Provisional ids survive in the `DecisionInputs` of later decisions in one call (M10 probe), while `replay` neither recreates nor compares ids.

## Partial or `trail cold` missions
None is cold. Open sub-claims:
- M08, same-call equal `reversedAt`: no sequence found in two probes. The observation that would settle it is an exhaustive search for two proposals in one `decide` call that both emit `reverse_allocation` for one attempt (F1).
- M12 case 1, pair consequences (`pairOf`, `entryEnded`, add-back) for a failed attempt with `linkedPaymentId` and no row: derived from code, not run (F2).
- M12 and M13, final user-visible output: the application layer and BillTap are outside the repositories; named as declared types only.

## Coverage
Read in full: `src/engine/{types,state,displace,relate,combine,replay,index}.ts`; `decide.ts` lines 1-135, 156-262, 300-360, 413-460, 490-1007; `owner.ts` lines 1-110, 215-260, 315-739 (allocation uses grepped across the whole file); `src/records/{records,schema}.ts` (Allocation, instant, Card); `src/core/{time,systemClock,types}.ts`; `src/store/{effects.ts, kernel.ts (list, put, newId, finalizer), port.ts}`; `src/app/types.ts`; `context/CONTRACTS.md` (C1, C2, C3 paragraphs); design `FEAT-001-S3-DESIGN-NOTES.md` items 12 and 16, A6, A26, and `FEAT-001-design-08_HANDOFF.md` lines 198-201, 222-224, 466-476, 748-751 (design only). Tests read: `displace.test.ts`, `combined.test.ts` (cited ranges), `reviewCycle{1,3,12,15,16}.test.ts`, `decideCorrections.test.ts`, `fixturesA.ts`, `fixturesB.ts`, `core.test.ts` (time). Searches: `reversedAt|suspendedAt|mergedAt`; `reverse_allocation|suspend_allocation|reallocate|kind: 'allocate'|set_displaced|move_cycle_state`; `provisional|renam|decisionId}:|refTo|refId`; `occurrenceOfAttempt|watchEnds(|cycleFacts(|combinedOf(|combineFacts(|emailHeldByBilltap(|isOpen(`; `needsPlacing|displaced_payment|'pick'`; `cycleRevisions|hostFingerprints`; `Date|performance|anchored|compareInstants|parseInstant|isInstant|canonicalInstant` in `src/engine`; callers of `displace(|decide(|replay(|applyChanges(`.
Probes run on `/tmp/ep-work/repo`: probeM11 (M11 table), probeM12, probeM12b, probeSeq (seq1, seq2), probeInst (instants and decode), probeIds (provisional ids), probeDecode (all eight field combinations), probeTie and probeTie2 (no tie found).

Memory: nothing used from the user's memory store; nothing new worth saving.