# Report: group gA (missions F1, F2), plan2-research-questions-fix

verdict: complete

Not delivered as a file: `out/REPORT.md`. The Write tool refused it, saying subagents return findings as text, so the report is below. `out/FOLLOWUP.md` and `out/RESULT.md` were written, and RESULT.md says REPORT.md is missing. I did not work around the refusal.

Revision read: `/home/claude/billtap---emailpayments-src` at `f91b06bc17197723cd85dcfa5470a7666c38262e` (`git log -1` agrees). Isolation was procedural, not enforced. I ran only read-only grep, sed and git log; no `npm` command was run.

Short names:
- `D` = design `FEAT-001-design-04_DECISIONS.md`
- `H` = design `FEAT-001-design-08_HANDOFF.md`
- `N` = design `FEAT-001-S3-DESIGN-NOTES.md`
- `spec/NN` = `context/specs/BillTap-Email-Payment-Detection/NN-*.md`
- `ctx/` = `context/`
- `src/` = `/home/claude/billtap---emailpayments-src/src/`

Reach words are the fix contract's: observed, enumerated, derived, excluded, unresolved.

## F1. Sentences ordering record timestamps across calls, or saying what happens when the device clock goes backward after a write

**Answer: no such sentence exists** in the specs, design copies or `ctx/`. Nothing says that a later write's `reversedAt`, `suspendedAt`, `mergedAt`, `displacedAt` or Decision timestamp (`decidedAt`) must be later than, or not earlier than, an earlier write's. Nothing says how equal or out-of-order values are treated, or what a writer or reader does when the clock reads earlier than a stored timestamp.

Reach for the absence: **enumerated by search.** I searched all of `spec/00..07`, `spec/README`, `ctx/CONTRACTS.md`, `SCOPE.md`, `HOST-REFERENCE.md`, `SETUP.md` and the three design files. I read around every hit but did not read the design files line by line, so a sentence with none of the search words could be missed.

Nearest hits, each classified (all observed):

**(a) Source of record timestamps, not their order.**
- `spec/06:57`: every record timestamp comes from an injected clock.
- `spec/02:25`: record IDs and timestamps come from injected sources.
- `D:90` (DD-15): record timestamps come from the injected `Clock`.
- `H:445` (C4a): "Any user answer through `act` … device (record timestamps)".
- `H:154`: `Clock` is "device time only". Also `H:104` and `ctx/CONTRACTS.md:35,41,97-99`.
- `N:386-387`: `reversedAt` and `suspendedAt` take `now.device`. `N:52` gives `DecideInput.now`.
- `N:485-488` (A6): `displace` writes `suspendedAt` and `displacedAt` from `now`.
- **Wording contradiction:** `D:80` (DD-05) says `Clock` is for "run budgets and local-notification times only". That conflicts with `D:90`, `H:445` and `N:386-387`, where the same device instant stamps record fields. Neither side says which governs.

**(b) Wrong device clock versus Google time (skew), not backward after a write.**
- `spec/06:59` (anchored time) and `spec/06:32`.
- `spec/04:153`, `H:149-153` (`skewMs`), `H:202` (`clockSkewMs`), `spec/01:149`, `spec/07:166`.
- `spec/05:323` SYNC-29: the clock is set three days ahead.
- `spec/05:484` MN-47: a wrong phone clock never ends a settlement or hold early.
- No catalog row sets the clock back.

**(c) Closest to an ordering statement.**
- `spec/05:44`: "The virtual clock only moves forward." This is in the Testing chapter and describes the test fake. It is not a production rule.
- `ctx/CONTRACTS.md:53-57,117`: instants are written canonically "so instants the module writes compare lexically", and only canonical instants are stored and compared. This is a format guarantee, not an ordering rule.
- `H:698-699`: monitoring events are delivered in `seq` order, not by `at`.
- `D:83` and `D:92` (DD-08, DD-17): one store queue, one writer at a time. These order writes, not stored instants.

**(d) Wording that implicitly reads timestamp order without defining it.**
- `N:725-726` (A29 (3)): the allocation "that last held it there (live, else the one reversed last)".
- `N:742-743` (A30 (3)): "the allocation last held it across all its allocations".
- These are the only design wording needing an order over `reversedAt` across calls. They do not say what makes a reversal "later", do not name `mergedAt` or `suspendedAt`, and give no tie rule.
- Other ordering wording is about email sent time or civil date and ID, not record timestamps: `N:653-658` (A22 (3), `sentAt` and `noticeSentAt`), `spec/03:21`, `spec/03:159`, `N:753-757` (A31 (3)) and `N:360`.

**(e) Timestamps kept out of identity.** `D:87` (DD-12) and `H:306`: the content digest excludes timestamps. C3a (`H:283-287`) says `firstShownAt` and similar bookkeeping raise no revision.

**(f) Where the four fields are defined.**
- `H:198`: the three `Allocation` fields, "a live allocation has none of the three".
- `spec/04:126`: only `reversedAt`.
- `N:485-488`: `displacedAt`, a `CycleState` field written by `set_displaced`.
- `H:200`: `Decision.decidedAt`.
- No definition relates any two of them.

**Surprise:** the only stated order premise for time (`spec/05:44`) belongs to the test fake. Production time is stated only as "device time only".

## F2. What the design copies say a DD-27 link commit writes

Everything below is **specified** by D, H and N. **Built:** the repository has no link writer (see the `src/` section). **Available:** no consumer can reach a link, because no code performs one. Reach: enumerated for the design copies; derived for `reevaluate` having no implementation.

**1. The writes** (`D:102` DD-27, repeated at `H:480-484`): one commit records `PaymentAttempt.linkedPaymentId`, sets the email allocation's `mergedAt`, and writes an overlay confirming the user's entry with the email's evidence.

**2. Which record gets which field.**
- `mergedAt` goes on the **email payment's `Allocation`** (`D:102`, `H:483`; declared at `H:198`).
- `linkedPaymentId` goes on the **email payment's `PaymentAttempt`** (`D:102`, `H:482`; declared at `H:196`). Its value is the user's BillTap `PaymentId` (`H:140`).
- The **user's payment** gets the `Overlay` (`H:197`), not a `linkedPaymentId`.
- C3a (`H:283-287`): `PaymentAttempt`, `Allocation` and `Overlay` writes raise `emailRevision` and `cycleRevision`. `H:287` lists "merge" among `Allocation` writes.
- Before the commit, `combineCycle` counts the pair once (`D:102`, `D:105`, `N:358-360`).
- After it, merged rows carry `linkedTo` (`N:351-352`, `H:670`), the email payment "counts for nothing" and the user's entry counts once (`H:672-673`, `N:589-590` A17 (6)).
- Undoing the merge when the user's entry disappears (`D:105` DD-30 (4), `H:490-491`) says only "the merge ends"; no text says which field is cleared or written.

**3. Must the user payment be on the same occurrence as the merged allocation?**
- No sentence states it in terms of occurrence keys or the allocation's `occurrence` field.
- The only stated condition is "on one cycle" (`D:102`, `H:480-482`) or "on the same cycle" (`H:1029`). "Cycle" is the module's word for an occurrence.
- N's same-payment relations (`N:277-290`) cover receipt ingest, including "'Same cycle' is the matched attempt's cycle", not the link commit. N says S6 links "with the engine's same-payment test" (`N:25-26`, `N:459-460`).
- Not specified: which allocation is merged when an attempt holds allocations on several occurrences (`N:725-726` and `N:742-743` show this can happen), and whether a suspended allocation can be merged. `N:685-687` (A26 (1)) says a suspended or merged allocation "is still placed, by its picker or merge".
- Related exclusion: an `i_paid` manual payment is never linked or merged with an email payment counted at decision time (`D:136` DD-34, `H:739-750`). A later email payment can still confirm that user's entry.

**4. Which Change kind or store write carries it.**
- **No `Change` kind carries the link or the merge.**
  - The kinds list is `H:403-406`. N's exact list is `N:378-386`, plus amendment kinds `reschedule_attempt`, `move_cycle_state`, `clear_closure` and `set_displaced`.
  - Only `put_overlay` matches the overlay part.
  - `reallocate` re-keys an occurrence and is not described as a merge.
- `set_attempt_status` writes `linkedPaymentId` in one stated case that is **not** the link commit: the DD-30 failure, return or cancellation path (`N:478-480`, A4), on a failed attempt.
- N places the link commit in the app layer: `N:23-27` ("Left to S6") and `N:458-460` (S6 links "with the engine's same-payment test").
- C4a classes the link as an event in `reevaluate` with time "none" (`H:448`).
- Store writes go "through `transact` only" (`H:840`), and `H:251` says identities are "[] for a non-decision write". No text says whether the link commit carries a `CommitIdentity`, which `expected` guards it passes, or whether it uses `guardedCommit` (`H:855` only says `reevaluate` links the host payment later).
- **The instant for `mergedAt` is not specified.** The C4a row says "none". `N:386-387` lists `reversedAt` and `suspendedAt` as taking `now.device` and does not list `mergedAt`.

**5. Related settle-table statement.** `H:507`: "a link (DD-27) merges an email payment into P" means P still settles.

### `src/` at `f91b06b`

Observed:
- **There is no writer of `mergedAt` and no link-commit code.**
  - Reads of `mergedAt`: `src/engine/displace.ts:37`, `src/engine/relate.ts:96`, `src/engine/combine.ts:296,303,317`.
  - Codec declarations: `src/records/records.ts:116,125`.
  - Test fixtures building merged allocations: `src/engine/__tests__/combined.test.ts` (several lines), `decideCombined.test.ts:30`, `reviewCycle3.test.ts:112`, `displace.test.ts:182`.
  - One store-suite step writes `mergedAt` directly through a helper (`src/testing/storeSuite.ts:1277`) to test revision accounting; it is not a product writer.
- The engine `Change` union (`src/engine/types.ts:108-209`) has no merge or link kind. `applyChanges` sets `reversedAt` (`src/engine/state.ts:129`), `suspendedAt` (132), `displacedAt` (182, 196) and `linkedPaymentId` only inside `set_attempt_status` (119).
- `src/engine/decide.ts:308-323` produces that `linkedPaymentId` for corrections.
- `reevaluate` and `resume` are only declared at `src/app/types.ts:184-185`. `src/app/` holds only `types.ts`.
- The engine pairs a user payment with an email payment only within one host occurrence's payments and that occurrence's email rows (`src/engine/combine.ts:187-219`). This is a code observation; the design text does not state it.

Surprises:
- `linkedPaymentId` has a second design and engine writer (the DD-30 correction path) that writes it on a **failed or cancelled** attempt, while DD-27 records it on an **accepted** one. The combined view treats both as the same link (`src/engine/combine.ts:210-213,319-325`).
- `src/engine/combine.ts:317` skips a merged allocation only when its attempt has no `linkedPaymentId`.

## Cross-mission discoveries

1. **A code reader of timestamp order has no design sentence behind it** (observed).
   - `src/engine/combine.ts:288-299` picks each attempt's "last held" allocation.
   - The rank is `'￿'` when there is neither `reversedAt` nor `mergedAt`, otherwise `reversedAt ?? mergedAt`. The larger string wins, and ties go to the larger allocation `id` (line 297). `suspendedAt` is not in the rank.
   - The only design wording is `N:725-726` and `N:742-743`, which name neither `mergedAt` nor the tie rule.
   - Other readers of `reversedAt` and `suspendedAt` (`displace.ts:37`, `relate.ts:96`) test presence only.
2. **All timestamps `src/` writes today come from an input instant, not a clock read** (enumerated).
   - `reverse_allocation` uses `env.now.device` (`src/engine/decide.ts:325,841`).
   - Displacement uses `input.now` (`src/engine/displace.ts:67,79,81,101`).
   - Nothing writes `mergedAt`.
3. **`compareInstants` is exported but not used by the one ordering site** (observed). It is at `src/core/time.ts:73` and `src/core/index.ts:23`. `src/engine/combine.ts:296-297` compares the canonical strings with `>`, which `ctx/CONTRACTS.md:53-57` allows.

## Partial or `trail cold` missions

None. Two points stay open; each is unspecified in D, H and N and only a design author or a ruling can settle it:
- F1's absence claim rests on keyword sweeps plus targeted reads. A full read of D, H and N would settle it.
- For F2: the instant for `mergedAt`, which allocation is merged when an attempt holds several, and the commit's `CommitIdentity` and guard use. `decisions/` and `AUTHORITY.md` were outside this group's reading list and were not opened.

## FOLLOWUP (also in `out/FOLLOWUP.md`)

1. **Type D:** for `reversedAt`, `suspendedAt`, `mergedAt` and `displacedAt` of one occurrence's `Allocation` and `CycleState`, find every operation that writes, clears or reads each field. For each reader, say whether it tests presence, compares to another record's value, or compares to a clock. Start at `src/engine/combine.ts:288-330`.
2. **Type J:** find every site that decides which of several allocations of one `PaymentAttempt` is current, last-held or live. State whether the tests agree for every presence combination of the three fields and for equal timestamps.
3. **Type B:** document the exact shape of Instant values the module writes, and every place `src/` compares two instants and the producer of each compared value.
4. **Type C:** establish whether `decisions/DECISIONS.md`, `decisions/IN-FORCE.md`, `AUTHORITY.md` or `context/SCOPE.md` rule on timestamp ordering, clock regression after a write, the `mergedAt` instant, the allocation chosen by a DD-27 link, or whether the link commit is in the current slice.

## Memory

Nothing new to save.

## Files written

- `/home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/27-plan2-c1f-gA/out/FOLLOWUP.md`
- `/home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/27-plan2-c1f-gA/out/RESULT.md`
- `out/REPORT.md` was not written (refused by the harness); its content is in this message.
