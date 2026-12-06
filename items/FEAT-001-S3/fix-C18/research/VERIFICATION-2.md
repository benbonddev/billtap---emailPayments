# Premise verification (fix C18, set 2)

- Checkout: `/home/claude/billtap---emailpayments-src` at `f91b06bc17197723cd85dcfa5470a7666c38262e` (`git rev-parse HEAD`; working tree clean, left untouched).
- Read: `src/engine/*.ts`, `src/records/records.ts`, `src/ports/host.ts`, `src/core/types.ts`, `src/store/{port,kernel,memory}.ts` (id allocation and list order), and the engine tests and fixtures named below. Not opened: the design folder, decisions, items or any report.
- Reproduction (granted): a disposable copy at `/tmp/vp2` (`git archive HEAD`), `npm ci`, then `npx jest src/engine/__tests__/probe.test.ts`, a probe file I wrote there that prints values and asserts nothing. Its outputs are quoted below as "probe".
- Isolation: procedural.

Built vs available: every behavior below is **built** (in the code at this commit, and exercised by the engine tests or the probe). Nothing in `src/` outside `src/engine/` and its tests calls `decide`, `replay` or `displace`. The only hits for those calls are inside `src/engine/` (`replay.ts` calls `decideUnit`). So no consumer path that builds an `EngineState` from the store exists yet. Whether a behavior is **available** depends on that unbuilt assembler.

---

## P12. Where `applyChanges` puts a new record, and what later decisions and their contexts see

**Status: answered** (one sub-point about tie-breaking is under P16 and the unasked questions)

**Answer.** `applyChanges` copies each collection with `slice()` and never modifies its input.
- **New records go at the end:**
  - `create_attempt` pushes onto `attempts`.
  - `allocate` pushes onto `allocations`.
  - `put_overlay` first removes that payment's overlays of the same failed/non-failed class, then pushes the new one at the end.
  - A cycle change for an occurrence with no `CycleState` pushes a new cycle at the end.
- **Updated records keep their position:**
  - An existing cycle is replaced at its index.
  - Attempt and allocation updates (`reschedule_attempt`, `attach_evidence`, `set_attempt_status`, `reverse_allocation`, `suspend_allocation`, `reallocate`) and `update_binding` rebuild the array with `map`, which keeps each record where it was.

**How later decisions see it.** `decide` applies each proposal's changes to the running state before the next unit is decided, using that proposal's index as the provisional-id prefix. So every later unit, in `decide`'s unit order, sees:
- the input records in the order the caller supplied them,
- then the records earlier proposals created, in proposal order.

**What the stored context holds.** Each decision's `inputs.context.state` is the state passed to that decision, before its own changes. It is narrowed to the candidate bills with `filter`, which keeps the order. So contexts store the same order: supplied records first, provisional records appended.

**Supplied order vs text order.** The store's `list` returns records in key text order. Appended provisional records do not follow that order. Probe: with a stored attempt `zz-stored` and allocation `zz-al`, the second decision's context holds attempts `["zz-stored","@0:0"]` and allocations `["zz-al","@0:1"]`, although `'@' < 'z'`.

**Citations**
- Copies the input collections: `src/engine/state.ts:49-54`.
- New records pushed at the end:
  - `create_attempt`: `state.ts:84-94` (`attempts.push(a)` at :93).
  - `allocate`: `state.ts:122-127` (`allocations.push`).
  - `put_overlay`: `state.ts:200-217`. The filter at :215 is `overlays.filter((x) => x.paymentId !== c.paymentId || (x.status === 'failed') !== failed)`, then `push` at :216.
- `updateCycle`: `state.ts:72-80`. It reads `cycleStateOrNew({ ...state, cycles }, key)`, then `findIndex`. If found, `cycles[i] = copy`. Otherwise `cycles.push(copy)`.
- Updates in place via `map`:
  - attempts: `state.ts:56-63` (`updateAttempt`);
  - allocations: `state.ts:64-71` (`updateAllocation`);
  - bindings: `state.ts:219-220` (`update_binding`). It matches `bindingId` only, so it sets `statementSeen` on every revision with that id.
- `move_cycle_state` updates the target (in place or appended), then the source: `state.ts:184-198`.
- `end_hold` only touches a cycle that already holds hold fields: `state.ts:173-179`.
- The `decide` loop:
  - `state = applyChanges(state, proposal.changes, proposals.length - 1)` after each unit: `src/engine/decide.ts:121-123`;
  - the same for left-over units: `decide.ts:128-133`.
- Contexts: `contextOf` filters the state passed to `decideUnit` (`decide.ts:528`, `993-1002`, `inBills` at :970 uses `filter`).
- Hypothetical application: `correctionFacts` applies changes to a throwaway state with proposal index `-1`, used only for `combinedOf`: `decide.ts:429-430`.
- Store order:
  - `src/store/port.ts:35` says "in key order";
  - `src/store/kernel.ts:264` and `src/store/memory.ts:21` sort by key text.
- Test pinning `{ proposal, local }` refs across proposals: `src/engine/__tests__/reviewCycle1.test.ts:186-200`.

**Readers whose result depends on array position** (so the append position matters):
- `occurrenceOfAttempt`: the first live allocation in array order, else the last allocation in array order (`src/engine/relate.ts:94-98`).
- `overlayFor`: the first `failed` overlay in array order, else the last (`src/engine/combine.ts:60-70`).
- `correctionFor`: the last defined `amountCents` and, separately, the last defined `paidOn` (`combine.ts:47-57`). `put_overlay`'s copy loop works the same way (`state.ts:210-214`).
- `cycleFacts`:
  - `needsPlacing` and `withdrawnPayments` keep allocation array order (`combine.ts:299-328`, `366-376`);
  - `emailPayments` is re-sorted by date then ref (`combine.ts:329`).
- Changes emitted in allocation array order:
  - `reverse_allocation` from `correctionChanges` (`decide.ts:324-326`);
  - `reverse_allocation` from `scheduledChanges` (`decide.ts:840-842`).
- Readers that impose their own order, so position does not matter:
  - `billAttempts` sorts by date then id (`src/engine/owner.ts:381-384`);
  - `displace` sorts cycles by occurrence and allocations by id (`src/engine/displace.ts:52`, `:61`).

**Conflicting observations**
- The owner of an event is resolved once, at its first unit, against the state at that point (`decide.ts:113-116`). Later units of the same event reuse that resolution, but `refineUnit` re-resolves every claim except the primary claim, `past_due` and `statement` against the current state (`decide.ts:490-503`). `resolveStatement` does not read the state (`owner.ts:182-189`, `void state`), so the reused part does not depend on the appended records.

**Reach.** *Enumerated* for the change kinds in `applyChanges` (all 20 `case` arms read) and for the positional readers in `src/engine/`. *Derived* for the order stored in contexts (`filter` keeps order).

---

## P13. Writers, readers, replacers and removers of `CycleState.balanceAssertion`; what `apply_statement` does to it

**Status: answered**

**Answer.**
- **Written or replaced** only by the `set_balance_assertion` change. It overwrites unconditionally with `{ amountCents, statementDate, decisionId: null }`. `applyChanges` does no date comparison.
- **Emitted** at two sites only:
  1. `pastDueChanges`, when the past-due claim has a statement or sent date. That function runs only for outcome `reopen` or `alert` on a past-due unit, and both rules need `contradicts`. `contradicts` is false whenever the claim's date is older than `balanceRestsOn`. So in practice an older past due does not write one.
  2. `unclose`, which writes `0` as of `closedAsOf` when the cycle has a statement closure with a date and no assertion, or an assertion whose date is strictly older than `closedAsOf`. `unclose` is called by `correctionOutcome` on `reopen`, and inside `correctionFacts`'s throwaway state through `statementClosureAsBalance`.
- **Moved** by `move_cycle_state`. The target receives the source's assertion only if the source has one; otherwise the target keeps its own. The source's assertion is deleted.
- **Removed** only by `move_cycle_state` (on the source). No other change deletes it.
- **What `apply_statement` does:** nothing. It sets `statementDate`, sets `expected` (and then deletes `settledAmount`), and sets `minimumDue`. `balanceAssertion` is untouched.
- **What the combined view does with both present:** `combineFacts` uses the balance before the expected amount. So a cycle that keeps an assertion after `apply_statement` sets `expected` computes `remainingCents` from the assertion. Probe: an assertion of 2500 as of 09-20, then `apply_statement` with statementDate 09-25 and expected 9000, gives `basis: "balance"`, `remainingCents: 2500` and `owedCents: 9000`.
- **Not written by the store.** No code under `src/store`, `src/records` or `src/app` writes or clears the field (grep: only the schema at `records.ts:199`).

**Citations**
- Schema: `src/records/records.ts:199`.
- Writer: `src/engine/state.ts:152-156`.
- `apply_statement` arm, which never names `balanceAssertion`: `state.ts:142-151`.
- Move: `state.ts:27-30` (`MOVED_FIELDS` includes `'balanceAssertion'`) and `:184-198`. The target copy is guarded by `if (value !== undefined)` at :190; the source deletion is at :194.
- Emitters:
  - `decide.ts:937-939`: `if (statementDate !== undefined) out.changes.push({ kind: 'set_balance_assertion', ... })`.
  - `decide.ts:635-645` (`unclose`), with the condition at :640-642.
- Callers of `unclose`: `decide.ts:956` (`correctionOutcome` on `reopen`); `decide.ts:398-401` through `:429`.
- Guard on past due: `pastDueFacts` returns `contradicts: false` when `olderThanBalance` (`decide.ts:456-461`). The rules needing `contradicts` are `src/engine/rules.ts:122-125` and `:140-145`.
- Readers:
  - `decide.ts:365-372` (`balanceAsOf`), which feeds `balanceRestsOn` (`:380-386`), `olderThanBalance` (`:392-395`) and `correctionFacts.dateKnown` (`:433-435`);
  - `decide.ts:640` (`unclose`);
  - `decide.ts:701-702` (`variableSettlement`: no assertion is a condition);
  - `src/engine/relate.ts:171-172` (`matchAmount` "statementBacked");
  - `src/engine/combine.ts:358-360` (`cycleFacts` → `balanceAsOf`), consumed at `combine.ts:148-159` (step 5, before `expected` at :160);
  - `src/engine/displace.ts:43-47` (`holdsEmailState`).
- Tests that pin it:
  - `src/engine/__tests__/reviewCycle10.test.ts:66-71`: an older past due does not replace a newer assertion;
  - `src/engine/__tests__/decideStatements.test.ts:218`, `:268`: past due writes the assertion;
  - `src/engine/__tests__/displace.test.ts:216`, `:238`: the move carries it with its `decisionId`.

**Conflicting observations.** None found against the answer. One adjacent fact: `apply_statement` deletes `settledAmount` but not `balanceAssertion` (`state.ts:145-148`), and `combineFacts` checks the balance first.

**Reach.** *Enumerated* (grep for `balanceAssertion` over `src/` outside tests, every hit read; every `case` in `applyChanges` read).

---

## P14. Readers that choose among several amounts of one claim, several overlays of one payment, several verified signers, or several claims of equal kind rank

**Status: answered**

### Several amounts of one claim

The base pickers:
- `amountOf(claim, meanings)` returns the **first entry in `claim.amounts` array order** whose `meaning` is in the list, with `currency === 'usd'` and `amountCents` defined. The order of the `meanings` list has no effect (`relate.ts:141-143`).
  - Probe: amounts `[due 300, statement_balance 200, statement_balance 100]` with `['statement_balance','due']` give 300.
  - Among several amounts of one meaning, the first wins.
- `anyAmount` returns the first usd amount with a value, of any meaning (`relate.ts:156-158`).

Callers and the rule each applies:

| Reader | Location | Rule |
|---|---|---|
| `receivedFacts` | `decide.ts:245-246` | `paid` else any (source, `paid` flag) |
| `scheduledFacts` | `decide.ts:265` | `scheduled` else any |
| `scheduledChanges` | `decide.ts:829` | `scheduled` else any |
| `statementAmount` | `decide.ts:280-286` | Priority chain by `bill.cardTarget`. `minimum_due` target: `minimum_due`, then first of {`statement_balance`, `due`} by array order. `statement_balance` target: `statement_balance`, then `due`. No target: `statement_balance`, then `due`, then `minimum_due`. |
| `statementFacts` fallback | `decide.ts:299` | Any non-`past_due` amount with a value (no currency filter) makes it `'generic'` |
| Statement `minimumDueCents` | `decide.ts:873`, `:891` | First `minimum_due`, then `qualifies()` |
| Zero past due | `decide.ts:907` | **First `past_due` amount that equals 0** (`find` with `amountCents === 0`) |
| `pastDueFacts` | `decide.ts:446` | **First `past_due` amount**, else 0 |
| `pastDueChanges` | `decide.ts:936` | **First `past_due` amount**, else 0 |
| `withSigner` | `decide.ts:540-544` | Kind's own meaning else any; gives `templateDigest`/`ownerLocator` |
| `amountFields` (card amount) | `decide.ts:658-661` | any |
| `autoChanges` | `decide.ts:713` | `paid` else any else 0 |
| `askCard` minimum check | `decide.ts:807-809` | first `paid` |
| `resolveReceived` | `owner.ts:388` | first `paid` only |
| reported failures | `owner.ts:470` | `anyAmount(f)` |
| `resolveScheduled` | `owner.ts:557` | `scheduled` else any |
| `resolveCorrection` | `owner.ts:631` | any |
| `resolveCredit` | `owner.ts:705` | `credit` else any |
| `namesScheduled` | `owner.ts:282-283` | any (correction) vs `scheduled` else any (scheduled claim) |
| `namesReceived` | `owner.ts:296-297` | any vs `paid` |

The three past-due rows use different pickers on the same claim. With `past_due` amounts `[100, 0]`, the zero-past-due path finds the 0, while `pastDueFacts` and `pastDueChanges` use 100. This is derived from the code; the probe did not run it.

### Several overlays of one payment

- `overlayFor` (`combine.ts:60-70`): the **first overlay with `status === 'failed'`** in array order. If there is none, the **last** overlay. Used by:
  - `combineFacts` (`combine.ts:103`, for `failed`, `failedOn`, `hasOverlay`, `amountChanged`);
  - `emailHeldByBilltap` (`combine.ts:189`);
  - `entryEnded` (`owner.ts:334-339`).
- `correctionFor` (`combine.ts:47-57`): **field by field, the last overlay defining `amountCents` and the last defining `paidOn`**. The result can combine two overlays. Used by:
  - `combineFacts` (`combine.ts:104-105`, `113`);
  - `emailHeldByBilltap` (`combine.ts:190`);
  - `entryNow` (`owner.ts:319-322`), which every relation test reads.
- `put_overlay` (`state.ts:206-216`) copies the last-defined amount and date from every overlay of the payment, whatever their status. It then removes overlays of the same failed/non-failed class and appends the new one.
- `cycleFacts` (`combine.ts:331-341`) keeps overlay array order, keeps only payments on that occurrence, and maps an undefined `status` to `'confirmed'`.
- Probe: overlays `[confirmed amt 50, failed paidOn 10-03, confirmed amt 70]`. `overlayFor` returns the failed one (no amount), while `correctionFor` returns `{amountCents: 70, paidOn: '2026-10-03'}`. In `combineFacts`, `amountChanged` reads `overlay?.amountCents` from the `overlayFor` pick, so it is `false`, while `amountCents` is 70 from `correctionFor` (`combine.ts:105`, `120`).

### Several verified signers

- `acceptSigner` (`relate.ts:15-19`): accepted when **any** of `verdict.verifiedSigners` has a domain in the binding's `signingDomains` (case-insensitive).
- `acceptedSignerOf` (`relate.ts:22-26`): the **first** signer in `verifiedSigners` array order that is accepted. It returns that signer's own spelling of the domain and is recorded as `acceptedSigner` (`decide.ts:537-538`).
  - Probe: signers `[b.example, A.example]` with binding `[a.example, b.example]` give `"b.example"`.
- `trustOf` (`decide.ts:140-147`): `verified_accepted` only when **every** candidate view accepts **some** signer (`views.every(acceptSigner)`). Different candidates may be satisfied by different signers.
- `verdict.decidingSignature` is never read by the engine (grep: only the schema, `records.ts:55`).

### Several claims of equal kind rank

- `KIND_RANK` gives `failed` and `returned` the same rank, 2 (`owner.ts:68-70`). Any two claims of the same kind also tie.
- **Unit order.** `unitsOf` sorts an interpretation's claims by rank (`decide.ts:79-83`), and `compareUnits` sorts by rank then `eventIndex` (`decide.ts:91-97`). Node ≥22 (`package.json` `engines`) has a stable `Array.prototype.sort`, so equal ranks keep the interpretation's claim order.
- **`eventKey`** is `${eventIndex}:${claim.kind}`. Two claims of one kind in one event get the **same eventKey**. Both are still decided: the `now` list is filtered once, before the loop (`decide.ts:118-124`).
- **`primaryClaim`** is the first claim after the stable rank sort (`owner.ts:112-114`). It decides the event's owner (`owner.ts:155-163`). `refineUnit` keeps the event's resolution only for the primary claim (identity `===`), past due and statement, and re-resolves the rest (`decide.ts:490-503`).
- **No single owner.** The unit's kind is the first present kind in `SEVERAL_PRECEDENCE` = failed, returned, cancelled, past_due, received, scheduled, statement, credit (`owner.ts:73-75`, `decide.ts:85-88`). This order differs from `KIND_RANK`. The card shows the first claim of that kind across candidates sorted by (billId, bindingId, revision) (`decide.ts:676`, `owner.ts:103`).
- **Other "first of kind" readers:**
  - `resolveCandidate` takes the first `past_due` (`owner.ts:161`);
  - `reportedFailuresOf(...).find` takes the first matching failure (`owner.ts:468-473`);
  - `scheduledFacts.cancelled` (`decide.ts:270-271`) and `resolveCorrection`'s same-email check (`owner.ts:691-692`) use `.some`, with identity `c !== claim`.
- **Replay picks the first unit of the recorded kind:** `units.find((u) => u.kind === ctx.claimKind && u.claim !== null)` (`replay.ts:43`), and in the fallback `cand?.claims.find((c) => c.kind === ctx.claimKind)` (`replay.ts:49`). `DecisionContext` records `claimKind`, not which claim (`types.ts:265-266`). Probe:
  - Two `failed` claims (6000 then 4000) in one interpretation, against attempts of 4000 and 6000 on one cycle.
  - `decide` returned two proposals, both with `eventKey "0:failed"`: `R6.failed.reopen` (existing_attempt `att-2`) and `R6.open.alert` (existing_attempt `att-1`).
  - `replay` of proposal 1 returned `R6.already_ended / ignore`, not `R6.open.alert / alert`.

**Conflicting observations.** None against the rules stated. The overlay disagreement (`overlayFor` vs `correctionFor`) and the replay result above are facts the code produces, not contradictions of the answer.

**Reach.** *Enumerated* for amount readers (every `amountOf`/`anyAmount`/`.amounts` use in `src/engine/` read), overlay readers (every `overlayFor`/`correctionFor`/`overlays` use), and signer readers (every `verifiedSigners` use). *Observed* (probe) for the replay case and one example per picker.

---

## P15. Can a state supplied to `decide`, `replay` or `displace` hold two records with one id, or two cycles or occurrences with one key; what does each reader do

**Status: partial.** What the readers do is answered. Whether a real supplied state can hold duplicates depends on an assembler that is not built.

### Can it?

- **The engine does not check.** `decide`, `stateOf`, `applyChanges`, `replay`, `decodeDecisionInputs` and `displace` do no dedupe or uniqueness check.
  - `decodeDecisionInputs` checks only that the state parts are arrays (`replay.ts:76-79`).
  - A grep of `src/engine` for `duplicate|unique|new Set(|new Map(` finds no guard.
  - The types are plain `readonly T[]` (`types.ts:53-68`; `displace.ts:9-19`).
- **`decide` adds no duplicates itself:**
  - Provisional ids `@<proposal>:<local>` are unique within one call. The proposal index is unique, and locals are 0/1 within a proposal per collection (`state.ts:10-12`; locals at `decide.ts:746-750`, `853-859`, `329`, `339`, `738-740`).
  - `updateCycle` updates the first cycle with the key, or appends one only when none exists (`state.ts:76-78`).
- **A stored id cannot equal a provisional id when the store made it.** The store makes `${installationId}:${kind}:${counter}` (`src/store/kernel.ts:360-364`, `port.ts:48-49`), which cannot match `^@\d+:\d+$` because the kind segment is not digits (`state.ts:16`). An id not made by the store (a fixture, or the unbuilt S6 `${decisionId}:${local}` rename noted at `state.ts:9`) is not constrained by the engine.
- **The store keys records by `id`, or for `CycleState` by `occurrence`** (`records.ts:254-274`). One store holds at most one `CycleState` per occurrence key, across all bills, and one record per id per kind.
- **Host occurrence keys are opaque strings** (`src/core/types.ts:17-18`), and the port types do not require them to be unique within a bill or across bills (`src/ports/host.ts:6-33`, `35-56`).
- **Bindings repeat `bindingId` by design**, one per revision (`types.ts:15-21`). Readers match on bindingId + revision, or bindingId + `current` (`owner.ts:88-89`).
- **Nothing outside `src/engine` builds an `EngineState`.** So whether S6 will supply duplicates is *unresolved*.

### What each reader does with a duplicate

**Duplicate attempt ids**
- `.find` returns the **first**:
  - `pairOf` (`decide.ts:307`), `autoChanges` (`decide.ts:717`), `correctionFacts` (`decide.ts:427`, `436`), `displace` (`displace.ts:78`).
- `cycleFacts` builds `new Map(state.attempts.map(...))`, so the **last** wins (`combine.ts:283`).
  - Probe: attempts `dup` (accepted) then `dup` (failed). `cycleFacts` shows the payment as `status: "failed"`, while `find` gives `"accepted"`.
- `billAttempts` keeps both (sort by date then id; ties keep input order) (`owner.ts:381-384`).
- `updateAttempt` maps over **every** record with the id (`state.ts:57-62`). Probe: `set_attempt_status` turned both into `cancelled`.

**Duplicate allocation ids**
- `updateAllocation` updates all of them (`state.ts:65-70`).
- `cycleFacts` counts each (`combine.ts:299-328`).
- `lastHeld` keeps the earlier of two with equal rank and equal id, because the tie-break `a.id > held.id` is false (`combine.ts:293-298`).

**Duplicate overlay ids**
- No engine reader looks overlays up by id. They are matched by `paymentId` (`state.ts:210-215`, `combine.ts:47-70`, `331-341`).

**Two `CycleState`s with one occurrence**
- `.find` returns the first: `cycleOf` (`relate.ts:62-64`), `cycleFacts` (`combine.ts:282`), `cycleStateOrNew` (`state.ts:34`).
- `updateCycle` updates only the first (`state.ts:76`). Probe: `set_balance_assertion` changed the first cycle and left the second untouched; `cycleFacts` read the first, so `expected` was absent.
- `displace` sorts cycles by occurrence and processes **each** one, so both can emit moves or pickers (`displace.ts:52-104`).

**Two host occurrences with one key**
- Within one bill:
  - `bill.occurrences.find` takes the first (`decide.ts:248`, `495`; `owner.ts:400`, `410`; `relate.ts` callers).
  - `occurrencesInOrder` keeps both in input order when due dates tie (`relate.ts:48-51`).
  - `windowOpens` and `watchEndsFor` use `findIndex`, the first, and the next index can be the twin (`relate.ts:79-81`, `109-112`).
- Across bills:
  - `findOccurrence` returns the first bill's occurrence (`combine.ts:272-277`), so `combinedOf` reads that bill's payments.
  - `cycleStateOrNew` gives a new cycle the first bill's `billId` (`state.ts:36-43`).
  - `contextOf` keeps only candidate bills' host and records (`decide.ts:965-1002`). A twin key in a non-candidate bill is in `decide`'s state but not in the stored context. Whether that changes a replay result is derived from the code; the probe did not run it.

**Duplicate host bills (one billId)**
- `state.host.find` returns the first (`owner.ts:93`, `relate.ts:102`, `displace.ts:54`).

**Conflicting observations.** First-wins (`find`) and last-wins (`new Map`) are both used for attempts in one decision path (probe above).

**Reach.**
- *Enumerated* for the absence of an engine guard (all entry points and `decodeDecisionInputs` read).
- *Derived* for "`decide` creates no duplicate".
- *Observed* (probe) for attempts and cycles.
- *Unresolved* for whether a supplied state will contain duplicates.

**What would settle the open part:** the S6 code that builds `DecideInput`/`DisplaceInput` from `store.list` and `host.listOccurrences`, and a statement from the host about whether occurrence keys are unique across bills.

---

## P16. Where provisional ids (`@N:M`) and stored ids are compared or sorted together, and how they order as text

**Status: partial.** The sites and the ordering are answered. Whether `decide` can produce the `lastHeld` tie is not established.

### How they order

Strings are compared with `<` and `>`, which compare UTF-16 code units. `@` is U+0040:
- it sorts **after** digits (U+0030-0039), `:`, `-` and other ASCII below U+0040;
- it sorts **before** `A-Z`, `_` and `a-z`.

Proposal numbers are not zero-padded, so they do not sort as numbers past 9. Probe sort:

`["0abc","@-1:0","@10:0","@1:0","@1:1","@2:0","A:x","Zed","att-1","inst-1:PaymentAttempt:3"]`

So `@10:0` < `@1:0` < `@2:0`. Locals within one proposal are only 0 and 1, so they order correctly.

Where store-made ids (`${installationId}:${kind}:${n}`) fall relative to `@` depends on the first character of `installationId`, which nothing constrains (`kernel.ts:360-364`; `core/types.ts:51`). Their own counters also sort as text (`...:10` < `...:2`).

### Where they are sorted or compared together

Only in `decide`'s running state and in contexts, which mix supplied and provisional records:

1. **`billAttempts`** sorts by `effectiveDate`, then id as text (`owner.ts:381-384`, `cmp` at :107-109). The id breaks ties between attempts of one date. This order decides:
   - which attempt `.find` returns in `resolveReceived` (withdrawn `:424-427`, `numbered[0]` `:437-438`, failed `:459-461`), `resolveScheduled` (`:564`, `:580-584`) and `resolveCredit` (`:706-710`);
   - which attempt `at(same[0])` uses when several match (`:454-456`);
   - the `attemptIds` order and `occurrences[0]` in `resolveCorrection` (`:619-687`).
2. **`byDateThenId`** (`combine.ts:91-92`) sorts by date, then id as text:
   - `cycleFacts.emailPayments` by `paidOn`, then `ref` (`combine.ts:329`);
   - the greedy pairing order in `heldByBilltap` (`combine.ts:216-230`). This decides which email payment pairs with which BillTap entry when dates tie.
3. **`lastHeld`** in `cycleFacts` (`combine.ts:293-298`): among one attempt's allocations, the higher rank wins (live = `'￿'`, else the `reversedAt`/`mergedAt` instant). On a tie, the **greater allocation id as text** wins. This decides which allocation is "the one row" for an ended or withdrawn payment (`combine.ts:304-307`, `321-326`).

### Equality-only comparisons (no ordering)

All provisional ids reach these as strings (`refId`), and they are unique per call:
- `updateAttempt` and `updateAllocation` (`state.ts:58`, `66`);
- the `allocationId` of reverse/suspend/reallocate (`state.ts:128-136`);
- `x.attemptId === a.id` (`owner.ts:395`, `relate.ts:95`);
- `e.ref !== except` (`owner.ts:358`);
- `attemptsById` (`combine.ts:283`).

### Not mixed

- `displace` sorts allocation ids (`displace.ts:61`), but its input is the caller's stored records; nothing passes provisional records to it.
- The store sorts keys (`kernel.ts:264`, `485-515`; `memory.ts:21`), which only ever hold stored ids.
- `entriesOn` and the `paymentIds` sorts (`decide.ts:654`; `owner.ts:501`, `732`) sort host payment ids.

### Related facts

- `refTo` recognizes only `^@(\d+):(\d+)$` (`state.ts:15-18`).
- The throwaway state in `correctionFacts` uses proposal `-1`, which makes overlay id `@-1:0` (`decide.ts:429`; `state.ts:202`). `refTo` would read that as a stored `{ id }`.
- That state only feeds `combinedOf` (`decide.ts:430`). It is not returned, not stored in a context, and overlays are never sorted by id. So `@-1:0` does not reach a proposal (*derived*).
- A test pins that later proposals refer to new records as `{ proposal, local }`, never `{ id: '@…' }` (`reviewCycle1.test.ts:186-200`).

### Conflicting observations

`lastHeld` needs equal rank to fall back to id order. Every `reverse_allocation` in one `decide` call is stamped with the same `env.now.device` (`decide.ts:325`, `841`). So two allocations of one attempt reversed in one call have equal rank. I did not establish or reproduce a `decide` path that does this, or that leaves two live allocations of one attempt.

**Reach.**
- *Enumerated* for the sort and compare sites (grep over `src/` for `.sort(`, `localeCompare`, `byDateThenId`, `cmp(`, and `id <`/`id >`; every hit read).
- *Observed* for the text order (probe).
- *Unresolved* for whether a tie at site 3 is reachable from `decide`.

**What would settle the open part:** a `decide` input with one attempt whose allocations get reversed twice in one call (or are both live), traced through `cycleFacts`'s `lastHeld`. For sites 1 and 2: whether a stored and a provisional attempt can share an `effectiveDate`/`paidOn` on one bill. Nothing in the code prevents it.

---

## Questions the set did not ask

1. **Which claim does a decision record, and which does replay rebuild, when one event's interpretation carries two claims of the same kind?**
   - `eventKey` is `${eventIndex}:${kind}` (`decide.ts:83`), and `DecisionContext` stores `claimKind` only (`types.ts:265-266`).
   - `replay` takes the first unit of that kind (`replay.ts:43`, `49`).
   - Probe: two `failed` claims gave two proposals with the same subject `0:failed`. The second replayed to `R6.already_ended/ignore` instead of `R6.open.alert/alert`.
   - No engine test was found that puts two claims of one kind in one interpretation. The search looked for adjacent same-kind `claim('<kind>'` lines in `src/engine/__tests__`.
2. **In what order will the S6 assembler supply each `EngineState` collection?** Several readers' results depend on array position:
   - `occurrenceOfAttempt`'s fallback to the last allocation (`relate.ts:97`);
   - `overlayFor` first-failed/last and `correctionFor` last-wins (`combine.ts:47-70`);
   - the order of emitted `reverse_allocation` changes (`decide.ts:324-326`, `840-842`).

   The store lists by key text (`kernel.ts:264`), while `decide` appends provisional records after supplied ones (`state.ts:93`, `123`, `216`).
3. **Can one `decide` call leave two allocations of one attempt with equal `lastHeld` rank, and which allocation does `cycleFacts` then treat as the payment's one row?** All reversals in a call share `env.now.device` (`decide.ts:325`, `841`); the tie-break is `a.id > held.id` (`combine.ts:297`).
4. **Should one cycle hold `expected` from a newer statement and a `balanceAssertion` from an older one?** After `apply_statement`, the cycle keeps an older `balanceAssertion` and gains an `expected` from a newer statement (`state.ts:142-151`). `combineFacts` then reads the balance first (`combine.ts:148-168`). Probe: `basis: "balance"`, `remainingCents: 2500`, `owedCents: 9000`. The related unasked fact: is any path supposed to clear or supersede an assertion other than `set_balance_assertion` and `move_cycle_state`?
5. **Do the three past-due amount pickers agree when a claim carries more than one `past_due` amount?** The first `past_due` (`decide.ts:446`, `936`) is a different pick from the first zero `past_due` (`decide.ts:907`).
6. **Does `update_binding`, which matches on `bindingId` only (`state.ts:219-220`), intend to set `statementSeen` on every revision of the binding, earlier revisions included?**
7. **Are occurrence keys unique across bills?** `CycleState` is keyed by occurrence alone in the store (`records.ts:257-258`). `findOccurrence` and `cycleStateOrNew` take the first bill with a key (`combine.ts:272-277`, `state.ts:36-43`). Answering this needs the host contract.
