# Research report: group g2 (four missions)

Repository read: `/home/claude/billtap---emailpayments-src/src` at revision `f91b06bc17197723cd85dcfa5470a7666c38262e`
(`git rev-parse HEAD` confirmed; `git status --short` is empty). Specs and contracts read from
`/home/claude/billtap---emailpayments-src/context` (same revision, read-only) and the fixed design copies in
`/home/claude/billtap---emailpayments-design` (`FEAT-001-design-08_HANDOFF.md` = "HANDOFF", `FEAT-001-design-04_DECISIONS.md` =
"DECISIONS", `FEAT-001-S3-DESIGN-NOTES.md` = "NOTES"). Commands run, under the grant, in a disposable copy at `/tmp/ep-copy`
(`git archive` of `src` plus build files, `npm ci`, one scratch jest file); the roots were not touched.

A process note: one early `grep` was run from the workspace root and printed lines from `items/` (outside the roots in
CONTEXT.md). I did not read those files on purpose, did not use what was printed, and every finding below rests on `src/`,
`context/` and the design copies only.

Words for reach: observed / enumerated / derived / excluded / unresolved. "Repository prose" below means design text, which
describes intent, not behavior.

---------------------------------------------------------------------------------------------------------------------------

## Mission 1 (type A/B): who builds `DecideInput.allocations` and `DisplaceInput`, in what array order, with which id scheme

### Answer

**1a. Nothing in `src/` outside tests builds either input.** (enumerated)
- `decide` is called only from tests: `src/engine/__tests__/fixturesA.ts` (builder at `:280`, `allocations: s.allocations ?? []`),
  `matching.test.ts`, `decideCombined.test.ts`. `displace(` is called only from `src/engine/__tests__/displace.test.ts` and
  `reviewCycle13.test.ts`. Both are exported by `src/engine/index.ts:19,24`.
- `src/app/` holds one file, `types.ts`, declarations only (`src/app/types.ts:1-3`: "the application layer that behaves this way is S6's").
  There is no `src/index.ts`. The only non-test import of `app/` is a type import in `src/engine/combine.ts:10`.
- The store never feeds the engine: `src/store/*` imports nothing from `src/engine` (grep of imports mentioning `engine` in `src/store` and `src/testing`: none).
- Design text assigns the job to S6 and says nothing more about how: NOTES section 0 item 3 and section 10 ("S6 ... maps
  `Change`s to records with `applyChanges`"); NOTES section 1's `DecideInput` sketch: `cycles, attempts, allocations, overlays, pending`
  are "of those bills" (the candidate bills). The code matches that scope on the way out: `src/engine/decide.ts:998` writes
  `allocations: inBills(state.allocations)` into the stored `DecisionInputs.context.state`.

**1b. Array order: no document states one; the engine reads it in some places and not in others.** (enumerated over every use of
`allocations` in `src/engine/*.ts`, 20 sites)

Order-sensitive readers (the array position decides something):
| Site | What depends on position | Evidence |
|---|---|---|
| `relate.ts:94-97` `occurrenceOfAttempt` | the first live allocation of the attempt; if none is live, the **last element** of the attempt's allocations, named in the comment "its latest one". No timestamp or id is consulted. | `src/engine/relate.ts:95-97` |
| `decide.ts:324-326` and `:840-842` | order of the `reverse_allocation` changes in a proposal follows array order (each `a.attemptId === ... && a.reversedAt === undefined`) | `src/engine/decide.ts:324,840` |
| `combine.ts:367-375` `needsPlacing` | order of the rows in `EmailCycleFacts.needsPlacing` follows array order; not sorted | `src/engine/combine.ts:367-375` |
| `combine.ts:299-325` `withdrawn` | order of `withdrawnPayments` follows array order; not sorted (`emailPayments` is sorted at `:329`) | `src/engine/combine.ts:285,299,364` |
| `state.ts:122-127` `allocate` | a created allocation is **pushed at the end** of the array | `src/engine/state.ts:123` |

Order-insensitive by construction (sorted by id string, so the **id scheme** decides):
- `displace.ts:60-61`: `here` sorted by `a.id` (UTF-16 code-unit comparison). `byAttempt` (a `Map`) is filled from that order
  (`:75`), so the **proposal order and which picker is "first"** (the one that carries `end_hold` and `set_displaced`,
  `:80-83`) follow the lowest allocation id of each attempt. `cycles` are sorted by occurrence key (`:51`).
- `combine.ts:293-297` `lastHeld`: ranks an attempt's allocations by `reversedAt ?? mergedAt` (live or suspended = `'￿'`
  = highest); ties are broken by `a.id > held.id`. It decides which allocation's cycle shows an ended or withdrawn payment's one
  row (`oneRow`, `:302`, used only in the withdrawn and failed/cancelled branches `:306-308`, `:321-322`).

Observed by run (`/tmp/ep-copy`, scratch test): `occurrenceOfAttempt` for one attempt with two reversed allocations (al-a on O1
reversed 10-01, al-b on O3 reversed 10-02) returns `O3` in the order [al-a, al-b] and `O1` in the order [al-b, al-a]. So the
"latest" is the array's last element, not the latest by instant.

What the repository's two candidate sources would give a caller (derived, from the store code):
- `StoreReader.list` returns "every record of the kind ... in key order" (`src/store/port.ts:37-38`); the kernel and memory
  backend sort by key string with `<` (`src/store/kernel.ts:264`, `src/store/memory.ts:21`; the CONTRACTS.md C3 text says the
  same). The key of an Allocation is its `id`. So a caller that builds `allocations` from `r.list('Allocation', ...)` gets **id-string
  order**, not creation order.
- Under the store scheme (`1c` below) id-string order is lexicographic on the counter text, so `...:Allocation:10` sorts before
  `...:Allocation:9`. Under the design's decision scheme the id starts with a SHA-256 hex digest, so id order has no relation to creation order.
  Either way `relate.ts:97`'s "last element" is not "latest" unless the caller sorts by something else first.
- No document in `context/` or the design copies says how the caller must order `allocations`. NOTES A31 (3) states a class rule for
  other collections ("the host's order of a cycle's entries never decides which payment a claim is about"; `entriesInOrder`,
  `occurrencesInOrder`, `billAttempts` sort at `relate.ts:48-60`, `owner.ts:381-384`); the code at `relate.ts:94-97` and the two
  unsorted lists above are not covered by that sorting. (observed in code; the design text is silent on allocations)
- The array is stored verbatim inside each decision's inputs: `decide.ts:998` (filter keeps order) into `DecisionInputs.context.state`;
  `replay.ts:77` only checks that `allocations` is an array. So the order the caller supplied is what replay re-runs on.
- Changes order enters the decision digest by the design: HANDOFF "Commit identity" says `contentDigest` is
  `sha256Hex(stableStringify({subject, outcome, ruleId, owner, changes}))`. No digest is computed in `src/` (grep `contentDigest`: only the
  record schema `records.ts:151`, port `port.ts:15`, test helpers). So whether allocation array order reaches a digest is **unresolved**
  until S6 exists; it would, if `changes` is serialized as an array (derived).

**1c. Allocation id schemes: three exist, only one is implemented outside the engine, and none is a caller of the engine.**
1. Engine-internal provisional id `@${proposal}:${local}`: `src/engine/state.ts:9-11` (`provisionalId`), used when `allocate` is applied
   (`state.ts:123`) and parsed by `refTo` (`state.ts:15-18`, regex `^@(\d+):(\d+)$`). Within one `decide` call, later claims see these
   ids in `state` (`decide.ts:100-130` loop, `applyChanges` between claims), and `decide.ts:998` writes that state, with its `@p:l` ids, into
   the stored `DecisionInputs.context.state`.
2. The design's committed scheme `${decisionId}:${localIndex}` ("S6 renames it", `state.ts:9`; NOTES section 6 item 16; HANDOFF
   "Commit identity" and the decision-ID text: "Records a decision creates take IDs `${decisionId}:${localIndex}`"; DECISIONS DD-12).
   **Not implemented anywhere in `src/`**: the string `decisionId}:` appears only in the comment at `state.ts:9` (grep).
3. The store's `${installationId}:${kind}:${counter}` from `writer.newId(kind)` (`src/store/port.ts:48`, `src/store/kernel.ts:360-364`).
   HANDOFF (decision-record paragraph before "Schema version 1") reserves it for "every other new record" (records not created by a decision).
   Callers of `newId('Allocation')`: only `src/testing/storeSuite.ts:777,1261,1463`; no engine or app code.
   So the design text allots Allocation-from-`allocate` to scheme 2 and the store port's Allocation counter to nothing except tests.

Contradiction/gap: the three schemes also differ in how `id` compares. `'@'` (0x40) sorts after digits and before lowercase hex letters,
so a provisional id and the renamed id of the same allocation sort differently against other ids (derived: affects only the two id
comparators in 1b, for states that mix provisional and stored ids, which happens only inside one `decide` call and in the stored
`context.state` of a later claim of the same email).

**1d. `DisplaceInput` fields and their sources** (`src/engine/displace.ts:9-19`): `cycles`, `allocations`, `attempts` (stored records),
`watchRead` (host bills), `window`, `today`, `now`. NOTES section 7 item 19 lists `{ bills, cycles, allocations, attempts, watchRead,
window, today }`; the code has no `bills` and adds `now` (NOTES A6). No source in `src/` for `window` or `today`: HANDOFF C4a row
"Displacement (DD-09)" says "event (a watch read) with today's civil date", time used "device date". Which zone turns the device instant
into the civil date is not stated in anything read (HANDOFF line for `i_paid` names the home zone for a different purpose); `ZoneCalendar.civilDate(at, zone)`
exists as a port (`src/core/types.ts:39-41`). (unresolved: zone for `today`)

### Coverage
`src/engine/*.ts` (all 20 `allocations` uses, listed via `grep -n allocations`), `src/store/{port,kernel,memory,effects}.ts`, `src/app/types.ts`,
`src/records/{records,schema}.ts`, `src/testing/storeSuite.ts` (newId and Allocation uses), `src/engine/__tests__/{fixturesA,displace}.test.ts` (callers), greps for
`decide(`, `displace(`, `DecideInput`, `DisplaceInput`, `newId`, `provisionalId`, `decisionId}:`, `contentDigest`, `S6`; HANDOFF commit-identity and C3 text; DECISIONS DD-12; NOTES sections 0, 1, 6, 7, 10 and A6, A31. Git history not needed.

### Surprises
`occurrenceOfAttempt`'s "latest" is array position while A31 states the "order never decides" rule for neighboring collections; the store's
natural read order is id order.

---------------------------------------------------------------------------------------------------------------------------

## Mission 2 (type C/J): is `DisplaceInput.now` the device or the anchored instant, and which caller supplies it

### Answer
**In the code: neither; the type is a bare `Instant` string and no caller exists.** (enumerated) `src/engine/displace.ts:18`
`readonly now: Instant;` (`Instant = string`, `src/core/types.ts:11`). It is not `EngineNow` (`{ device, anchored }`, `src/engine/types.ts:87-90`).
Only test callers exist (`displace.test.ts:41-43` passes `RUN_AT = '2026-10-20T16:00:00.000Z'` beside `TODAY = '2026-10-20'`; the
test comment at `:3-4` says the instant written is not asserted).

**In the design text: the device instant, by inference from three passages; none names `displace.now` as device.** (derived)
- NOTES section 6 item 16: "Instants a change needs (`reversedAt`, `suspendedAt`) take `now.device` (C4a: event-time writes use the device)."
- NOTES A6: "`displace` also takes `now` (the instant written as `suspendedAt` and `displacedAt`)" (no clock named).
- HANDOFF C4a rows: Displacement is "event" with time used "device date"; "Any user answer through `act` | event | device (record timestamps)".
- DECISIONS DD-15: "Record timestamps come from the injected `Clock`" and `Clock` is "device instants" (DD-05).
- The engine itself uses the device instant for its own `reverse_allocation`: `src/engine/decide.ts:325,841` write `env.now.device`.

**Who supplies it:** nothing in `src/`. The text says displacement runs inside `reevaluate` (DECISIONS DD-26: "a watch read, the link ..., displacement,
the cycle-level decisions ...") which is S6 (NOTES section 0 item 3, section 10). `reevaluate` is not in `src/`.

**Where the value goes and who observes it** (state map; all in `src/`):
| Trigger | Before to after | Who observes |
|---|---|---|
| `suspend_allocation { at }` (`displace.ts:79`) applied by `state.ts:131-133` | `Allocation.suspendedAt` set to `now` | `live()` tests only definedness (`displace.ts:37`, `relate.ts:96`, `combine.ts:300,368`). No reader compares or orders by its value. |
| `set_displaced { at }` (`displace.ts:81,101`; `state.ts:181`) | `CycleState.displacedAt` set | only `cs.displacedAt !== undefined` (`displace.ts:58`) |
| `move_cycle_state { at }` (`displace.ts:67`; `state.ts:184-`) | old key gets `displacedAt = at` | same |
| store writes of those records | the record changes raise bill and occurrence revisions (`effects.ts:115-117`) | the store only |
So within `src/` the **value** of `now` has no observer; its source cannot change an outcome here. The one place a source mix would show is
`combine.ts:296` (`rank` compares `reversedAt ?? mergedAt` as text), and it does not read `suspendedAt` or `displacedAt`.
Instants are compared as text and must be canonical (`src/records/schema.ts:65-67`, `src/core/time.ts:1-5`).

### Coverage
`displace.ts`, `state.ts` (all `case` arms touching `at`), `decide.ts` (`now.device`/`now.anchored` greps: two uses, both device), `types.ts:80-92`,
`core/types.ts`, `effects.ts`, `combine.ts:296`; HANDOFF C4a table and time-rule paragraph; DECISIONS DD-05, DD-15, DD-26; NOTES section 0, 6, A6.

### Surprises
No engine function reads `now.anchored` at all (`grep -n "now\.anchored\|\.anchored" src/engine/*.ts`: no hits); the field exists in `EngineNow` only to be stored in inputs.

---------------------------------------------------------------------------------------------------------------------------

## Mission 3 (type C/B/D): `Allocation.mergedAt`: who writes it, what the design says it means, when it is set

### Answer
**Writers in `src/`: none.** (enumerated) `grep -rn mergedAt src`: the schema field (`src/records/records.ts:125`), four readers, and
test/fixture writes. No `Change` kind sets it (`src/engine/types.ts` Change union, `:109-209`: `create_attempt, reschedule_attempt,
attach_evidence, set_attempt_status, allocate, reverse_allocation, suspend_allocation, reallocate, set_settled_amount, apply_statement,
set_balance_assertion, set_closure, clear_closure, set_hold, end_hold, set_displaced, move_cycle_state, put_overlay, update_binding`);
`applyChanges` has no arm for it (`state.ts:122-209`). The only non-fixture write is the store-contract test
`src/testing/storeSuite.ts:1277` (a write-effect check: a `mergedAt` change raises the bill and that occurrence's revision, asserted at `:1278-1279`).
Neither is `PaymentAttempt.linkedPaymentId` written by any DD-27 path: its only engine writer is `set_attempt_status` carrying a
`linkedPaymentId` taken from an existing pair on a failure (`decide.ts:305-323`, `state.ts:119`).
No `link_user_payment` change kind exists in `src/` (grep).

**Readers in `src/`** (each treats `mergedAt !== undefined` as "not live" and one as an end-time):
- `relate.ts:96` (not live for `occurrenceOfAttempt`);
- `displace.ts:37` (`live()`: a merged allocation is not suspended or moved);
- `combine.ts:296` (`rank`: an allocation with `mergedAt` and no `reversedAt` ranks at its `mergedAt` instant, as an ended allocation would);
- `combine.ts:303` (`live` for the scheduled branch: merged is not live);
- `combine.ts:317` (accepted branch: `reversedAt` set, or `mergedAt` set while the attempt has no `linkedPaymentId`, yields no row; a merged allocation of a linked attempt gives a row with `linkedTo`, which
  `heldByBilltap` then removes from counting, `combine.ts:207-211`).
- `owner.ts:395` does not test `mergedAt`: it tests only `reversedAt === undefined`, so a merged (or suspended) allocation counts as "already placed" there.

**What the design text says it means and when it is set** (repository prose, so claims about intent, not behavior):
- DECISIONS DD-27: when `reevaluate` finds a user payment and an accepted email payment on one cycle passing the same-payment test, "one commit
  records `PaymentAttempt.linkedPaymentId`, sets the email allocation's `mergedAt` (it counts nothing from then on; distinct from reversed and
  suspended), and writes an overlay confirming the user's entry with the email's evidence"; amounts or dates beyond the test: it asks. Rejected alternative:
  deleting or reversing the allocation (reads as a failure).
- HANDOFF C2 `Allocation` row: `mergedAt Instant? (DD-27); a live allocation has none of the three` (reversedAt, suspendedAt, mergedAt). Write-effect table:
  Allocation changes "allocate, reverse, suspend, merge" raise the bill and the allocation's occurrence. "Linking a BillTap payment (DD-27)" paragraph
  repeats DD-27 and adds "not a pair DD-34 excludes".
- DECISIONS DD-30 (4) / HANDOFF: "when the user's entry disappears from BillTap, the email payment's merge ends and it counts again". No mechanism is stated
  (no field is named as cleared). In code `heldByBilltap` holds any accepted email payment with `linkedTo` regardless of whether the host still lists that payment
  (`combine.ts:209-212`; read, not run), and no Change clears `mergedAt` or `linkedPaymentId`. (unresolved: how the merge ends)
- NOTES section 0 item 3: the link commit is S6's, in `reevaluate`, "S3 exports the same-payment test it uses" (`samePaymentAsAttempt`, exported `engine/index.ts:16`).
  NOTES section 5 item 12: "merged ones are rows with `linkedTo`". A17 (6): "A merged allocation counts only as the user's entry it merged into." A26 (1): a
  suspended or merged allocation "is still placed, by its picker or merge, never again by a receipt." Section 10 (S6): "links (DD-27) with the engine's same-payment test."
- Which clock writes the instant: HANDOFF C4a row "Link of a BillTap payment to an email payment (DD-27) | event (`reevaluate`) | **none** | unaffected". The
  design names no clock for the field. (unresolved) By DD-15's "record timestamps come from the injected `Clock`" it would be a device instant.
- The meaning of the instant's value: no text says what `mergedAt`'s value is for beyond being defined. The only code that uses the value is `combine.ts:296`, where it
  orders ended allocations against `reversedAt` (device instants, `decide.ts:325`).

A state the engine itself reaches: an allocation can carry both `reversedAt` and `mergedAt` (a linked pair that later fails: `decide.ts:322-326` reverses
allocations that are not yet reversed, with no check of `mergedAt`); the fixtures build exactly this (`combined.test.ts:228`, `:491`).

### Coverage
All `mergedAt` hits in `src` (greps), `records.ts`, `state.ts`, `types.ts` Change union, `decide.ts:300-330`, `combine.ts:95-130,195-230,276-330`, `owner.ts:388-400`,
`displace.ts`, `relate.ts`, `effects.ts`, `storeSuite.ts:1252-1290`; git log `-S mergedAt -- src` (field first appears in the S2 store commits `00919ef`/`ba885c9`;
later commits add readers: `728ec58`, `807dc37`, `91631f5`, `7eb1f59`); HANDOFF C2, C3a, C4 link paragraphs, C4a; DECISIONS DD-26/27/30/34; NOTES 0, 5, 10, A12, A17, A26.
Not read: items under `items/` (outside roots).

### Surprises
Four readers and a test write exist for a field nothing in the engine writes; the design assigns the writing to an S6 commit that also needs a `Change`/record-write
shape the engine's `Change` union does not have.

---------------------------------------------------------------------------------------------------------------------------

## Mission 4 (type A/I): how a `displaced_payment` card's `pick` is applied to the suspended allocation

### Answer
**No handler exists in `src/`; the design text says what the answer must achieve but not which record operations do it.** (enumerated)
- `pick` appears as a `CardAction` (`src/app/types.ts:28`: `{ kind: 'pick'; occurrence }`) and in `actions: ['pick','reject']` of three cards: `displace.ts:86`,
  `decide.ts:681` (`two_bills`), `decide.ts:776` (`two_cycles`). No code consumes an action. `act` is only declared, as an interface method (`src/app/types.ts:188`); no implementation exists (grep `act(` over non-test `src`: that one hit).
- Design text: DECISIONS DD-09 (2): each suspended payment raises a cycle-picker card "whose answer re-allocates it under the matching rules of the chosen cycle, never by
  Auto". HANDOFF: same sentence; stamps for this card kind: "the attempt's `revision`; `hostFingerprints` of the offered occurrences"; "two payments displaced
  from one occurrence get two pickers, each placing its own payment". The HANDOFF's Change-kind list includes both `reallocate` and `allocate`; no text ties a card answer to one of them.
  The action is mapped in 07 "Every button has one action": "Two open cycles; two bills on one sender | A cycle or a bill; 'Neither' | `pick`; `reject`" (the picker for displaced payments
  is not in that table). DD-09 also lists "reversing allocations" as a rejected alternative ("would read as a failed payment"). `reject` on this card has no stated effect in anything read.
- The displaced card carries `options` = the bill's open occurrences, `attempts: [{ id }]`, `amountCents` = the sum of the attempt's live allocations on the displaced cycle, and
  one decision per attempt, subject `{ kind: 'cycle', occurrence, prompt: 'displaced_payment', attemptId }` (`displace.ts:72-97`). An attempt with several allocations on that cycle gets one card and
  one `pick` for the whole sum.

**What the existing engine vocabulary does if each candidate is applied** (observed by run in `/tmp/ep-copy`, scratch test on the S-62 shape: one accepted payment, one allocation `al-1` suspended
on the displaced cycle, open occurrences O1 and O3; `applyChanges` and `cycleFacts` only; reproducible from the code below):
- State after `displace`: `al-1` has `suspendedAt`; `cycleFacts` of both O1 and O3: no payment rows, `needsPlacing = [att-1]` (`combine.ts:367-375`).
- Candidate A, `reallocate al-1 -> O3` alone (`state.ts:134-136` sets only `occurrence`): `al-1` is still suspended. O3: no rows, no `needsPlacing` (filtered by `a.occurrence !== key`); O1: still `needsPlacing = [att-1]`.
  The payment counts on no cycle (the row loop skips suspended allocations, `combine.ts:300`). No code path clears `suspendedAt`: grep `suspendedAt` in non-test `src` shows one writer (`state.ts:132`) and readers only.
- Candidate B, `reverse_allocation al-1` then `allocate` (new `@9:0` on O3): O3 shows the payment as a row and also lists it in `needsPlacing`; O1 lists it in `needsPlacing`. The `needsPlacing` filter tests
  only `suspendedAt !== undefined` (`combine.ts:368`), not `reversedAt`, so a reversed and still-suspended allocation keeps listing while the attempt is accepted.
- No Change in the union clears `suspendedAt`; `move_cycle_state` and the lineage `reallocate` (`displace.ts:64-67`) act on live allocations only (`here` is filtered by `live`, `displace.ts:60`).

Other readers of a suspended allocation that a pick's result meets: `occurrenceOfAttempt` falls back to the last array element (`relate.ts:96-97`), which for a suspended allocation is its displaced cycle; `owner.ts:395` treats any non-reversed allocation (suspended included) as placed, so a
later receipt does not place it (NOTES A26 (1) states this as intended); `displace.ts:58-60` ignores suspended allocations, so a displaced cycle is not displaced again (`displacedAt` also set).

Reach: observed for the two candidates and the readers listed; the design's "matching rules of the chosen cycle" (what checks run at pick time, which the engine would apply) is **unresolved**: no function in `src/` takes a chosen occurrence for an existing attempt and re-runs the receipt checks (`assignReceipt`, `heldPayment` etc. are internal to `decide` flows keyed to a new claim, `owner.ts:388-` ).

### Coverage
`src/engine/displace.ts`, `state.ts` (full), `combine.ts:276-380`, `relate.ts:90-100`, `owner.ts:388-400`, `decide.ts` `pick` hits, `src/app/types.ts`, `src/records/records.ts:35` (card action literals);
greps: `pick`, `suspendedAt`, `reallocate`, `act(`; `displace.test.ts` (S-62, S-63 behaviors); HANDOFF C4 act order, stamps table, card kinds, DD-09 passage; DECISIONS DD-09, DD-22; NOTES section 7, A6, A26; 07 spec "Every button has one action".

### Surprises
`reallocate` exists in the Change union and is produced only for lineage moves of live allocations; nothing produces or consumes it for a suspended one, and the `needsPlacing` filter ignores `reversedAt`.

---------------------------------------------------------------------------------------------------------------------------

## Cross-mission discoveries
- Missions 1 and 4 meet at the allocation id: `displace` orders pickers by allocation id string (`displace.ts:60-61`), and a picker's decision subject carries only `attemptId`, so the allocation id
  scheme affects which picker holds `end_hold`/`set_displaced` but not the card identity.
- Missions 2 and 3 meet at `combine.ts:296`: it is the one place where `mergedAt` and `reversedAt` instants are compared as text, so a different clock for `mergedAt` than the device instant used for `reversedAt` (`decide.ts:325`) would be compared directly.
- All four stop at the same boundary: no S6 layer in `src/` (`src/app/types.ts` only). The statements about S6 in this report come from design text and code comments, not code.

## Partial or `trail cold` missions
None is cold. Open items inside answered missions, each with the observation that would settle it:
- Zone used to turn the device instant into `today` for `displace` (M1d): a statement in the design or the S6 code of `reevaluate`.
- Clock for `mergedAt` and `displace.now` (M2, M3): an explicit ruling or S6 code; the design text only implies device.
- How "the merge ends" when the user's entry disappears (M3): a ruling naming the field(s) cleared, or a test of `combineCycle` with a linked email payment whose `linkedTo` payment is absent from the host read.
- What `pick` does and what `reject` does on the displaced card (M4): S6's `act` or a ruling.
- Whether allocation array order reaches `contentDigest` (M1): S6's digest code.
