# S2 code review (gate `code-review-S2`)

Method: implement-slices-fable's per-slice gate, a fresh blind Opus reviewer running
`agent-os/kit/skills/review-with-risk/SKILL.md`, dispatched with the minimal handoff. Judge independence:
same-model. S2 is treated as keystone (every later slice writes through this store), so the skill allows two
cycles; D-004 raises the ceiling by eight, to ten.

## Cycle 1: candidate `ba885c9`

Verdict: P0 0, P1 1, P2 3, P3 3. Overall residual risk MEDIUM. Returned verbatim below; dispositions after it.

````text
# Risk Review: FEAT-001-S2, records, store contract and memory store

**What the change does:** It adds the C2 record model and its strict codecs. It also adds the C3/C3a store contract as one shared `StoreKernel`, which the memory store and the planned S7 SQLite store both run on, plus the port and public type declarations and the executable `describeEmailStore` suite.

**What I reviewed:** branch `item/FEAT-001-S2` at `ba885c9`. I read every listed file in full, plus `src/store/__tests__/memory.test.ts` and `src/records/__tests__/codec.test.ts`. I checked the work against `08_HANDOFF.md` C2, C3, C3a and S2, and against `items/FEAT-001-S2/build/S2-DESIGN-NOTES.md`. There is no `context/REVIEW.md`.

**Baseline:** `jest src/store src/records` passes (98 tests), and `npm run typecheck` and `npm run check` both exit 0. I confirmed each finding marked "demonstrated" with a throwaway Jest probe kept in the scratchpad (`/tmp/claude-0/-home-claude/6323970c-3468-5bb3-b4bd-a660c9cbf42b/scratchpad/probe/`). The repository was not modified.

**Findings:** 1 P1, 3 P2, 3 P3.

---

### [P1] Removing a record and putting it back in the same transaction resets its revisions to 0
**Impact:** The revisions the store manages can go backwards. This applies to `CycleState.cycleRevision`, `planRevision` and `planDigest`, and to `PaymentAttempt.revision`. If a card was stamped at an earlier revision, the counter can climb back to that number later. `act` step 3 would then treat the stale card as fresh again. One example is a stale `payment_row` Undo being accepted. Choice 8 says "put and then put back" is dropped; remove-then-put-back is not dropped.

**Evidence:**
- `src/store/kernel.ts:263-268`: after `remove`, `currentText` returns `undefined` (the working entry is `null`). `withManaged(kind, record, undefined)` then writes the starting values (0 and `''`).
- `kernel.ts:309`: the identical-write check compares full text, so the record is kept as a change.
- `src/store/effects.ts:60-63, 111-112, 96`: `changedFields` ignores the managed fields, so the set of changed fields is empty. `onlyBookkeeping` of an empty set is `true`, so nothing is raised.
- Demonstrated: a `CycleState` and a `PaymentAttempt` at revision 4 were each removed and put back unchanged. The commit raised nothing and both were stored at revision 0. With changed content, they come back at 1.

**Fix direction:** Carry managed fields from the committed record, not the working view, when a key was removed earlier in the transaction. Or treat remove-then-put as an update of the stored record.

**Confidence:** high

---

### [P2] Removing a cycle together with its dependent records in one commit always throws
**Impact:** A commit cannot erase a `CycleState` along with its allocations, pending payments or money-changing decisions. The removed children's occurrence gets raised, and the raise requires the `CycleState`, which this same commit just removed. FEAT-002's data controls (erasure, Disconnect) and any cleanup of a deleted occurrence would have to split the work across commits in a set order. A money-changing `Decision` for a removed cycle can never be updated again (for example, superseding it).

**Evidence:**
- `effects.ts:102-104` and `:116-118`: an Allocation or PendingManualPayment change raises the `occurrence` read from its before side, so a removal raises it too.
- `kernel.ts:337-341` throws `a write raises occurrence …, which has no CycleState`.
- Choice 9 does not consider removal.
- Demonstrated: removing the allocation, attempt and cycle of bill B1 in one transaction rejects, and nothing is committed.

**Fix direction:** Skip the raise for an occurrence whose `CycleState` is removed in the same commit. Keep the throw only when the cycle never existed.

**Confidence:** high

---

### [P2] The guard against building a store without the module's finalizer can be bypassed through `StoreKernel`
**Impact:** C14-2 promises that no store can run without the module's finalizer, which `npm run check` rule R7 enforces. `StoreKernel` is a new exported, constructible class that implements `EmailStore`. R7 only matches `MemoryEmailStore` and `SqliteEmailStore` and their subclasses, and the kernel is their base class. Any file under `src/` can call `new StoreKernel(backend, { finalize: noop })`. Cards would then never be stamped or marked stale, and the check would still pass.

**Evidence:**
- `src/store/kernel.ts:93` exports `class StoreKernel`.
- `scripts/check.mjs:55-56, 404-424`: R7 matches only `STORE_CLASSES`, by type.
- Demonstrated: in a copy of the repo, adding `src/app/sneaky.ts` containing `new StoreKernel(...)` gives `check: ok`. In the same copy, adding `Math.random` to that file is flagged, which confirms the file is scanned.

**Fix direction:** Add `StoreKernel` to `STORE_CLASSES`, or make the kernel impossible to construct directly (an abstract class or a module-private factory).

**Confidence:** high

---

### [P2] The finalizer cannot tell which cards were written in the transaction
**Impact:** C3 "Finalizer" requires it to stamp every card written in the transaction with the post-commit revisions, and to mark stale every open card whose stamps moved. `RaisedRevisions` is this slice's own shape (the handoff only names it), and it lists no written records. The `StoreWriter` the finalizer receives shows only the working view, so a card created in this commit looks the same as a committed one. S6 cannot build the finalizer as specified without changing this port. A natural workaround is "stale if the stamps differ from the current revisions". That would mark brand-new cards stale, because the app writes them before the post-commit revisions exist.

**Evidence:**
- `src/store/port.ts:53-62` (the `RaisedRevisions` fields) and `:69`.
- `kernel.ts:354-359` passes only the raised revisions.

**Fix direction:** Add the keys of the `Card` records written in the commit (or all changed record keys) to `RaisedRevisions` before S6 starts.

**Confidence:** medium. S6 might choose some other convention, but none is specified.

---

### [P3] Key order inside map fields counts as a content change
**Impact:** Re-putting a `Card` whose `cycleRevisions` or `hostFingerprints` lists the same entries in a different order raises the bill's `emailRevision`. The same applies to `Decision.inputs` and `positionCandidates` (stored as JSON) and to `params`. This causes spurious `email_changed` reruns and extra `onChange` events, though no wrong data.

**Evidence:**
- `kernel.ts:309` compares encoded text. `effects.ts:55` compares each field as JSON text.
- `schema.ts:104, 172` keep the input's key order.
- Demonstrated: re-putting a card with its `cycleRevisions` keys swapped moved B1's revision from 1 to 2.

**Fix direction:** Sort keys in the `dict` and `json` schemas when encoding (`stableStringify` already exists).

**Confidence:** high

---

### [P3] A `__proto__` key in a map field is silently dropped or corrupts the decoded value
**Impact:** In a `dict` field, a `__proto__` entry disappears and decode still returns `ok`. In a JSON field, the entry replaces the object's prototype, and the decoded `Decision` then fails to re-encode (`SchemaError: wrong_type at $.inputs`). The codec is meant never to drop data silently. This is unlikely in practice: keys are occurrence IDs and engine inputs.

**Evidence:** `schema.ts:104, 172` assign `out[k]` on a plain `{}`. Demonstrated with both a `Card` and a `Decision`.

**Fix direction:** Build the output objects with `Object.create(null)` or `Object.defineProperty`, or refuse the key with `bad_value`.

**Confidence:** high on the mechanism, low on how likely it is.

---

### [P3] Misusing a writer either loses writes silently or hangs the store
**Impact:**
- A `StoreWriter` kept after its transaction ends still accepts `put` and `newId`. Its writes go into a working map nobody will commit, and nothing throws (demonstrated).
- A writer call made without `await` inside `fn` can land after the writes have been collected, depending on timing.
- A call to `store.read` or `store.transact` from inside `fn` or the finalizer waits behind its own transaction in the queue. That hangs the store's queue permanently instead of failing.

C3 forbids awaiting other ports, but nothing detects these mistakes, and S3 and S6 will write many `fn`s.

**Evidence:** `kernel.ts:240-292` (the writer has no "closed" state) and `:104-111` (one shared queue, no re-entry check).

**Fix direction:** Mark the writer closed once `fn` returns and after the commit, and throw on later use. Throw when the store is called while it is already inside a transaction.

**Confidence:** medium

---

## Test gaps
- `remove` is never exercised in `describeEmailStore`: no plain remove, no remove-then-put (P1) and no removal cascade (P2). S7's SQLite store inherits these gaps.
- Nothing tests the finalizer. Two things are missing:
  - That a finalizer throw rejects `transact` and commits nothing (choice 15).
  - That `RaisedRevisions` is correct. `recordingFinalizer` is defined at `storeSuite.ts:55` but never used, even though S6 depends on these values.
- `nextEventSeq()` and `raiseStoreEpoch()` have no tests: it is unchecked that they persist on commit, roll back on a throw and change `identitySalt`. DD-48 requires event sequence numbers to be never lowered and never reused.
- `close()` is untested: operations issued after close should reject, and operations queued before it should finish.

## Residual risk
**Overall: MEDIUM.** The tested paths match the settled scenarios, and the codecs are strict as specified. The risk is in what the suite never runs: removals, revisions going backwards, and what the finalizer receives. S3, S6, S7 and FEAT-002 all build on these.

Two open assumptions:
- The kernel caches `StoreMeta` (`kernel.ts:96, 365`) and never re-reads it, so it assumes it is the only writer to its backend. S7 must guarantee this, or two kernels on the same database would reuse IDs and event sequence numbers.
- Overlay changes do not yet raise their occurrence. This is a recorded S6 obligation, so it is specified but not built.

## Dismissed
- **A read seeing a transaction in progress:** refuted. Every operation goes through one queue, and the backend holds only committed state (`kernel.ts:104-111`, `memory.ts:26-41`).
- **ID counters surviving a failed transaction:** refuted. The working copy of `meta` is local and only committed on success; S-12 tests this.
- **A writer removing `BillEmailState`:** `raisesOf` throws (`effects.ts:138-139`), so nothing is committed. That is an acceptable throw for a programming error.
- **Composite-key collision through U+0000 in `DkimKeyCache` domain or selector:** the cache stores only resolved DNS names, which cannot contain NUL. Not exploitable in practice.
````

### Dispositions (implementer)

| Finding | Verdict | Action |
| --- | --- | --- |
| P1 remove then put back resets managed revisions | confirmed | Fixed at the root: a put takes the store-managed fields from the committed record, never the working view, so no sequence of writes in a transaction can lower them. Tests: unchanged remove-and-put-back keeps every revision and raises nothing; a changed one raises by one from the committed value. |
| P2 removing a cycle with its dependants throws | confirmed | Fixed: a removed record's occurrence is raised only if its `CycleState` remains; a cycle removed in the same commit is skipped; the throw stays for a non-removal write to an occurrence that has no cycle. Tests: the cascade commits; a plain allocation removal raises its bill and cycle; an allocation to a missing cycle is still refused. |
| P2 `StoreKernel` bypasses R7 | confirmed | Fixed both ways: the kernel is `abstract`, and R7 counts `StoreKernel` among the store classes (judged by the constructed type, so any subclass is caught). Guard test added. |
| P2 the finalizer cannot tell which cards were written | confirmed | Fixed: `RaisedRevisions.changed` lists every record the commit changed (identical writes dropped), so S6's finalizer stamps exactly the cards written. Test with the recording finalizer checks bills, occurrences, attempts and `changed`. |
| P3 key order in maps counts as a change | confirmed | Fixed: `dict` and `json` schemas write keys in sorted order, so equal maps encode identically. Test added. |
| P3 `__proto__` key dropped or corrupting | confirmed | Fixed: refused with `bad_value` in `dict` and `json`. Test added. |
| P3 writer misuse | confirmed in part | Fixed: the writer `fn` receives, and the one the finalizer receives, each refuse use outside their phase, so a kept or late writer throws instead of losing writes. Not fixed: a re-entrant `read`/`transact` from inside `fn` cannot be told apart from an independent caller without async context; C3 already forbids it and code review is the backstop. Test added for the kept writer. |
| Test gaps (finalizer throw, `nextEventSeq`, `raiseStoreEpoch`, `close`, fresh-store read) | confirmed | Tests added in `src/store/__tests__/kernel.test.ts`: a finalizer throw commits nothing; the sequence persists, never repeats and rolls back; the epoch raise changes the salt and persists; `close` lets queued work finish and refuses later work; a fresh store's read writes nothing and its nonce is kept. |
| Residual: the kernel caches `StoreMeta`, assuming it is the only writer of its backend | accepted; carried forward | One store instance per file is already a residual risk the design accepted ("one store instance per file", handoff Residual Risks); S7 records it for the SQLite store. |

## Cycle 2: candidate `efb57ad`

Verdict: P0 0, P1 0, P2 2, P3 4. Overall residual risk MEDIUM. Returned verbatim below; dispositions after it.

````text
# Risk Review: FEAT-001-S2 records, store kernel, memory store (branch `item/FEAT-001-S2` at efb57ad)

**What the change does**: It adds a strict schema language and record codecs (C2), the email store port, and a write-effect table for the C3a revision raises. It also adds a shared transaction kernel (queue, identities, expectations, read-before-write, identical-write drop, managed fields, finalizer, atomic commit), the memory store built on that kernel, the port and API type declarations, the executable store contract suite, and an R7 guard update.

**Files reviewed**: all 14 named files: `src/records/{schema,records,codec,index}.ts`, `src/store/{port,effects,kernel,memory}.ts`, `src/ports/{host,feat002,random}.ts`, `src/app/types.ts`, `src/testing/storeSuite.ts`, `scripts/check.mjs`. I also read their tests (`src/store/__tests__/kernel.test.ts`, `memory.test.ts`, `src/records/__tests__/codec.test.ts`, `scripts/__tests__/check.test.ts`).

**Blind review**: I did not open `items/FEAT-001-S2/build/S2-REVIEW.md`, the design, the scenarios or `context/CONTRACTS.md`. My dispatch named only the files above, and `context/REVIEW.md` does not exist.

**Baseline**: `npx jest` passes 307 of 307. `npm run typecheck` is clean. `npm run check` is ok.

**Findings**: P0 0, P1 0, P2 2, P3 4.

I confirmed each finding with a throwaway Jest probe. The probe file is outside the repo, at `/tmp/claude-0/-home-claude/6323970c-3468-5bb3-b4bd-a660c9cbf42b/scratchpad/probe/probe.test.ts`.

---

### [P2] A put or remove that is not awaited passes the phase gate, then is silently lost while the transaction reports "committed"

**Impact**: The writer gate exists to catch "a store writer used outside its transaction". It only checks the phase when the call starts. If `fn` calls `w.put(...)` without awaiting it, the check passes because the phase is still `'fn'`. The rest of `writer.put` runs after `fn` returns.
- On the memory store, the write never reaches the commit: `transact` returns `committed` and the change is gone. The probe confirmed this: an un-awaited `put` of `PaymentAttempt pa` with `amountCents: 1` gave `{kind:'committed', emailRevisions:{}}`, and the stored record stayed unchanged.
- On a backend with real I/O latency (the SQLite store in S7 reuses this kernel), the same write can instead land in `working` part-way through the kernel phase. It would then be committed with no C3a raise. If `raw` is already true it also skips `withManaged`, so a writer-supplied `revision`/`cycleRevision` could lower a managed revision. This part is inferred from timing, not observed.

The project has no ESLint `no-floating-promises` rule to catch the mistake. The second outcome is the inferred one, and it is why this is P2 and not P3.

**Evidence**:
- `src/store/kernel.ts:299-313`: `check()` runs only before delegating to `writer.*`.
- `kernel.ts:258-275`: `put` awaits twice (`currentText`, `backend.get`) before `working.set`, and reads `raw` after those awaits (`:272`).
- `kernel.ts:315-319`: the phase becomes `'kernel'` as soon as `fn` settles.
- `kernel.ts:353`: `raw = true`.
- `kernel.ts:397-399`: commit.
- `kernel.test.ts` "a writer used after its transaction function returned" only covers a call made after `fn` returned, not one started inside `fn` that finishes after it.

**Fix direction**: Track writer operations that are still in flight and refuse the transaction if any are pending when `fn` settles. Alternatively, re-check the phase right before each mutation of `working`, so a late write throws instead of landing.

**Confidence**: high (memory-store loss observed); medium for the timing on other backends.

---

### [P2] Removing a CycleState while an allocation still points to it is accepted, and then every later change to that attempt throws

**Impact**: The kernel commits removal of a `CycleState` on its own even when a live `Allocation` still names that occurrence. From then on, any change to the allocated `PaymentAttempt` raises the removed occurrence as "named" and the transaction throws `a write raises occurrence …, which has no CycleState`. The same applies to the allocation itself, a money-result `Decision` on it, or a `PendingManualPayment` on it. The attempt becomes permanently unwritable: a later failure or return email for that payment cannot be applied.

The invariant from choice 9 is enforced when a later, unrelated write happens, not on the commit that broke it. The probe confirmed this: removing `CycleState o1` committed with `{B1:2}`, and the next `PaymentAttempt` lifecycle change threw.

**Evidence**:
- `kernel.ts:276-282`: `remove` has no referential check.
- `effects.ts:104`: an attempt change adds every allocation's occurrence to the required `occurrences` set.
- `effects.ts:107-109`: the same for allocations.
- `effects.ts:127-129`: the same for money-result decisions.
- `kernel.ts:363-369`: the throw path. It forgives only a cycle removed in the same commit (`removedHere`).
- Tests cover removing a cycle together with its allocations (`kernel.test.ts` "a cycle can be removed with its allocations…"), but not removing a cycle by itself.

**Fix direction**: Refuse the removal itself (raise at commit time) while allocations, money decisions or pending manual payments still name the occurrence. Alternatively, treat occurrences of a cycle that is already gone as "removed" rather than "named".

**Confidence**: medium. The behaviour is demonstrated. Whether S3 to S6 callers will ever remove a cycle by itself is not yet known.

---

### [P3] `cycleRevision` starts again from 0 when an occurrence's CycleState is removed and later re-created (ABA)

**Impact**: The cycle-1 fold stopped managed revisions from going backwards within one transaction. Across transactions, a cycle that is removed and later re-created under the same occurrence key gets `cycleRevision` 0 and is raised to 1. Card stamps (`Card.cycleRevisions`) and any host-side cached per-occurrence revision can match the new life of the cycle by value, so a stale stamp or cached revision could pass a check against a different cycle. `emailRevision` does stay monotonic, because a `BillEmailState` change always throws.

The probe confirmed it: `cycleRevision` 4 dropped to 1 after remove and re-create, while `emailRevision` went from 4 to 6.

**Evidence**:
- `kernel.ts:79-83`: starting values are used when there is no committed record.
- `effects.ts:119`.
- Occurrence keys are deterministic (`records.ts:252`), unlike IDs from counters.

**Fix direction**: Either persist a per-occurrence high-water mark that survives removal, or state that removal only happens with `raiseStoreEpoch` and that consumers reset their state on an epoch change.

**Confidence**: low-medium. It depends on whether removal ever happens without the epoch changing.

---

### [P3] The finalizer writes in raw mode with no limits, so it can lower any managed revision or write `BillEmailState`

**Impact**: The port says the finalizer "alone sets `planRevision`, `planDigest` and card stamps". The kernel actually gives it unrestricted raw puts. A finalizer bug, such as writing back a copy of a cycle taken before the raise, silently lowers `cycleRevision` or `PaymentAttempt.revision` or overwrites `emailRevision`. The probe confirmed that a finalizer could set both `cycleRevision` and `emailRevision` to 0.

**Evidence**: `kernel.ts:223`, `:272` and `:353` (`raw` stays true through the finalizer); `kernel.ts:260` (the `BillEmailState` block is skipped when `raw`); `port.ts:66-71`.

**Fix direction**: In the finalize phase, apply managed fields other than `planRevision` and `planDigest` from the working copy, and refuse `BillEmailState`.

**Confidence**: high for the behaviour. The impact depends on a future (S3) finalizer bug.

---

### [P3] A reader can be used outside the queue, and a store call nested inside a store operation hangs the store for good

**Impact**:
- The `StoreReader` from `read()` is not gated. A reader kept after its callback still reads committed state at any time, outside the single queue (DD-17). The probe confirmed this. On the memory backend it is harmless. On a backend with real I/O it could interleave with a commit.
- If code inside `transact`/`read` calls `store.read` or `store.transact`, it waits forever behind itself. Every later operation, including `close()`, then queues behind it. The probe confirmed the hang. There is no detection and no doc warning on `EmailStore`.

**Evidence**: `kernel.ts:131-155` (reader not gated), `kernel.ts:105-112` (enqueue), `port.ts:73-81`.

**Fix direction**: Gate the reader the same way the writer is gated. Detect a nested call (an in-operation flag) and reject it instead of deadlocking.

**Confidence**: high for the behaviour; low for the probability.

---

### [P3] `compositeKey` relies on "U+0000 cannot occur" without enforcing it

**Impact**: `str` accepts any string, including NUL. A `ProcessedMessage` with `accountId: 'a\0b'`, `providerMessageId: 'c'` and one with `'a'`, `'b\0c'` get the same key. A `get` for the second returns the first, and a `put` of the second throws "stored and was not read first". `DkimKeyCache` keys come from `domain`/`selector`, which are parsed from mail headers in FEAT-002, the one place input is attacker-influenced. The probe confirmed the collision.

**Evidence**: `records.ts:242-245`, `:261-264`; `schema.ts:40-42`.

**Fix direction**: Refuse NUL in key-part fields, either in the schema or in `compositeKey`.

**Confidence**: high for the behaviour; low for the probability.

---

## Test Gaps

- `kernel.ts` writer gate: no test for a put or remove started inside `fn` and not awaited (P2 #1).
- `kernel.ts`/`effects.ts`: no test for removing a `CycleState` on its own while allocations remain, followed by an attempt change (P2 #2).
- No test that the finalizer cannot change `cycleRevision`, `PaymentAttempt.revision` or `BillEmailState`.
- No test for a store call nested inside a store operation, and none for a reader used after `read` resolves.
- `storeSuite.ts` runs only against the memory store. The timing-sensitive behaviour (P2 #1) will only show up when the S7 SQLite backend runs the suite.

## Residual Risk

**Overall**: MEDIUM

There are no P0 or P1 defects. Atomicity, the identity order, expectations, read-before-write, identical-write dropping, keeping managed fields within a transaction, rollback of ID counters and the event sequence, and canonical map encoding all hold. Code and tests agree on them.

The open risks:
- Two misuse or edge paths (a write that is not awaited; removing a cycle while allocations still point to it) fail silently or wedge an attempt instead of failing at the cause.
- I did not check the C3a row details against the contract text, because it was outside this blind dispatch. Examples: whether a `senderDomain` change without a `revision` bump should raise the open cycles, and whether `Overlay` deferring its occurrence raise is acceptable. These are judged only by the code comments.

## Dismissed

- **`remove('BillEmailState')` getting around the put block**: refuted. The change reaches `raisesOf`, which throws before commit (`effects.ts:143-144`).
- **Lowering managed revisions by remove then put inside one transaction**: refuted. `withManaged` always takes the values from the committed record (`kernel.ts:268-272`), and a kernel test covers it.
- **The same map written in a different key order being counted as a change**: refuted. `dict` and `json` sort keys, and `obj` writes fields in schema order (`schema.ts:106`, `:175`, `:131`).
- **A `__proto__` key dropped or used for prototype pollution**: refuted. It is refused in `dict`/`json` and is an unknown field in `obj`.
- **A read of a fresh store persisting a nonce**: refuted. The meta is persisted only by the first commit (`kernel.ts:118-120`), and a test covers it.
- **Partly stored identities**: they throw before `fn` runs (`kernel.ts:192`), as S-11 tests.
- **`CardAction` and `CARD_ACTION_KINDS` drifting apart**: checked. Both have the same 21 kinds.
- **Guard change**: adding `StoreKernel` to `STORE_CLASSES` (`scripts/check.mjs:56`) is covered by a new test, and `memory.ts` calls `super(...)`, not `new`, so it is not flagged.
````

### Dispositions (implementer)

| Finding | Verdict | Action |
| --- | --- | --- |
| P2 an unawaited put or remove is lost while the transaction reports committed | confirmed | Fixed both ways the reviewer named: every writer call is tracked until it settles, and when `fn` (or the finalizer) returns with a call still running the transaction waits for it and then fails, committing nothing; and every put or remove re-checks, just before it touches the working set, that its phase has not ended. Test: an unawaited put rejects the transaction and the record is unchanged. |
| P2 a CycleState removed while an allocation still names it wedges the attempt | confirmed | Fixed at the cause: a commit that removes a `CycleState` while an allocation, a pending payment or a money-changing decision still names the occurrence is refused, so the wedged state cannot arise. Test: the removal is refused and a later attempt change commits. |
| P3 `cycleRevision` restarts after a cycle is removed and re-created | confirmed; residual accepted | With the fix above, a cycle can be removed only together with everything that names it, and the cards stamped on it are removed or stale with them. Removal is FEAT-002's data controls' alone; recorded as an obligation in `context/CONTRACTS.md`: a data control that removes a cycle removes or stales every card stamped on it in the same commit, so no stamp can match a new life of the cycle. |
| P3 the finalizer writes raw | confirmed | Fixed: in the finalizer's phase a put keeps every store-managed field the commit already gave the record, except `planRevision` and `planDigest`, and `BillEmailState` is refused. Test: a finalizer that tries to lower `cycleRevision` cannot, sets the plan fields, and is refused when it writes `BillEmailState`. |
| P3 reader outside the queue; nested store calls hang | confirmed in part | Fixed: the reader `read` gives refuses use after its callback returns (test added). Not fixed: a nested `read`/`transact` from inside a store callback cannot be told apart from an independent concurrent caller (which must queue, S-15) without async context; `EmailStore` now documents that a store callback must never call the store, and code review is the backstop. |
| P3 `compositeKey` and U+0000 | confirmed | Fixed: a key part containing U+0000 is refused (`RangeError`), so composite keys cannot collide; FEAT-002's DKIM parsing validates domains and selectors before they reach the store. Test added. |

## Cycle 3: candidate `50beea8`

Verdict: P0 0, P1 0, P2 4, P3 3. Overall residual risk MEDIUM. Returned verbatim below; dispositions after it.

````text
# Risk Review: FEAT-001-S2, records, store kernel and memory store (branch `item/FEAT-001-S2`, HEAD 50beea8)

**Change intent**: This slice adds the persisted record model and its strict codecs, the email-store port, the write-effect table and the transaction kernel that all stores share. On top of those it adds the in-memory store, the host, FEAT-002 and Random port types, the public API types, and the executable store-contract suite. The R7 guard now also refuses constructing `StoreKernel` directly.

**Files reviewed**: all 14 named files in full, plus the existing tests (`src/records/__tests__/codec.test.ts`, `src/store/__tests__/kernel.test.ts`, `src/store/__tests__/memory.test.ts`) and the imported helpers in `src/core/time.ts` and `src/core/digest.ts`.

**Scope limit**: I followed the CLAUDE.md worker rule and did not open `items/` (scenarios, design, earlier reviews) or `context/specs`. No `context/REVIEW.md` or `.claude/REVIEW.md` exists. So I checked expected values in `storeSuite.ts` for internal consistency only, not against the scenario files.

**Checks run**: `tsc` passes on both tsconfigs. Jest passes for records, store and scripts (186 tests). `npm run check` passes. I also ran throwaway probe tests from `/tmp/claude-0/-home-claude/6323970c-3468-5bb3-b4bd-a660c9cbf42b/scratchpad/probe/probe.test.ts` (outside the repo), and they confirmed findings 1 to 3 and 5. Nothing in the repo was written.

**Findings**: no P0 or P1; 4 P2 and 3 P3.

---

### [P2] An occurrence's cycle and plan revisions restart at 0 when its CycleState is removed and created again, so old card stamps can match again
**Impact**: Removing a CycleState and later creating one under the same occurrence key starts `cycleRevision`, `planRevision` and `planDigest` from 0 / `''` again. The key is host-defined, so it can come back. After as many raises as before, a `Card.cycleRevisions` stamp (`records.ts:155`) or a plan revision handed out earlier matches a cycle with different content. A stale card or reminder plan then counts as current. That is an ABA problem on a money path.
**Evidence**:
- `kernel.ts:75-85`: `withManaged` gives a creation with no committed record the starting values 0 / `''`.
- `kernel.ts:280-283`: the "never lowered" guarantee only covers remove-then-put inside one transaction.
- `kernel.ts:379-390`: a cycle can be removed once no Allocation, PendingManualPayment or money-changing Decision names it. Cards, Overlays and non-money Decisions that name it do not block removal.
- Probe: raised to 3, removed, recreated, raised twice: `cycleRevision` is 3 again.
- The kernel test "a cycle can be removed with its allocations and attempt in one commit" shows removal is a supported path.

**Fix direction**: Keep managed revisions monotonic across removal, for example with a per-occurrence high-water mark in the store or meta. Alternatively, refuse to remove a cycle while an open Card names it, and record which of the two is the contract.
**Confidence**: medium (the behaviour is confirmed; whether the spec allows a cycle key to come back is not checked).

---

### [P2] The codec stores instants that are not in canonical form, which raises revisions for no change and breaks text ordering
**Impact**: `src/core/time.ts:1-4` says the module writes only the canonical form `YYYY-MM-DDTHH:MM:SS.sssZ` so that stored instants sort correctly as text. But the record schema's `instant` uses `isInstant`, which accepts any fraction or none. `encode` neither normalises nor refuses. Two consequences:
- The identical-write check compares text (`kernel.ts:396`), so re-saving the same moment in another form is treated as a change and raises bill and cycle revisions. Cards go stale for nothing.
- Stored instants stop sorting correctly as text: `"…T10:00:00Z"` sorts after `"…T10:00:00.100Z"`.

**Evidence**: `schema.ts:65-67` uses `isInstant`, not `isCanonicalInstant` (`time.ts:36`). Probe: re-putting `confirmedAt` `'2026-12-05T10:00:00.000Z'` as `'2026-12-05T10:00:00Z'` raised B1 from 1 to 2 and stored the non-canonical text. No codec test covers non-canonical instants.
**Fix direction**: Make `encode` refuse non-canonical instants (or normalise them with `canonicalInstant`). Decide whether `decode` stays lenient.
**Confidence**: medium (the behaviour is confirmed; how much harm it does depends on whether any producer, such as FEAT-002 header parsing, writes a non-canonical instant).

---

### [P2] The finalizer can change any record without raising any revision
**Impact**: `port.ts:66-71` says the finalizer "alone sets `planRevision`, `planDigest` and card stamps" and that its writes carry no write effects. The kernel enforces this only for the managed fields and for `BillEmailState`. A finalizer write to a binding's `status`, a Decision, a PaymentAttempt's content, or a newly created CycleState (which gets `cycleRevision` 0) is committed with no raise. That breaks C3a without any error.
**Evidence**: `kernel.ts:287-295`: finalize mode applies `withManaged` and the plan fields, and writes everything else as given. `raisesOf` runs before the finalizer (`kernel.ts:408`). Probe: a finalizer that set `bind-1.status = 'paused'` committed it while B1's `emailRevision` stayed at 1. The kernel test "the finalizer sets plan fields but cannot lower a raised revision or write BillEmailState" shows partial enforcement was intended.
**Fix direction**: In finalize mode, accept only CycleState writes whose non-plan fields equal the working copy, and Card writes. Refuse everything else.
**Confidence**: medium.

---

### [P2] Every filtered list and every guard is a full scan, and the SQLite store will inherit that
**Impact**: `StoreBackend` (`kernel.ts:24-31`) offers only `get` and `all`. Every `list(kind, field, value)` therefore decodes every record of the kind (`kernel.ts:142-150` and `241-250`). Each transaction carrying a stamp or directory expectation lists every FreshnessStamp and DirectoryVersion (`217-226`). Each PaymentAttempt change lists every Allocation (`effects.ts:104`). Each removed cycle lists every Decision (`kernel.ts:383-385`). The kernel says S7's SQLite store will differ only in its backend, so it cannot use indexes. Tables that grow with each email (Decision, Observation, Claim, ReadLogEntry, ProcessedMessage) become a cost that grows on the device.
**Evidence**: as cited above.
**Fix direction**: Add an indexed `list(kind, field, value)` (and an aggregate for the stamp and directory guards) to `StoreBackend` before S7 fixes the interface.
**Confidence**: medium (the scans are certain; how large the tables get is not known).

---

### [P3] `read`'s `meta()` hands out the kernel's own `idCounters` object
**Impact**: The reader returns `{ ...metaCache }`, a shallow copy (`kernel.ts:151`), so `idCounters` is the same object as the cache. A caller that mutates it, which is possible only by bypassing `Readonly`, corrupts the counters, and `newId` then hands out IDs again. The writer's `meta()` copies deeply (`kernel.ts:268`).
**Evidence**: Probe: after `(m.idCounters as any).Card = 0` inside a read, the next `newId('Card')` returned `i:Card:1` a second time.
**Fix direction**: Copy `idCounters` in the reader's `meta()` as the writer does.
**Confidence**: high (that it happens); the impact needs a type violation.

### [P3] A sender change raises open occurrences only when the binding's `revision` field changes
**Impact**: `effects.ts:90-91` raises open cycles and `bindingSettingsBills` on a change to `revision`, `status`, `assumeAutopay` or `rangeIsWholeBill`. It does not do so on `senderDomain`, `signingDomains`, `kind` or `accountId`. `revision` is not store-managed, so a writer that changes the sender without bumping it raises the bill only. S-20 changes both at once, so the suite cannot tell the two cases apart.
**Fix direction**: Either name the sender fields in the guarding set, or make it a store rule that a sender change must bump `revision`.
**Confidence**: low (I could not read the C3a row).

### [P3] Lists that are kept in sync by hand
- `kernel.ts:385` repeats `MONEY_RESULTS` from `effects.ts:47`.
- `app/types.ts:124-126` (`MonitoringKind`) and `app/types.ts:19-40` (`CardAction` kinds) repeat `MONITORING_KINDS` and `CARD_ACTION_KINDS` (`records.ts:34-45`) with no compile-time check. They match today.

**Confidence**: high.

---

## Test Gaps
- Codec: no test that a non-canonical instant is refused or normalised (finding 2).
- Kernel: no test that `cycleRevision` and `planRevision` stay monotonic when a cycle is removed and recreated (finding 1).
- Kernel: no test that a finalizer write outside plan fields and card stamps is refused (finding 3).
- `storeSuite` S-20: changes `revision` and `senderDomain` together, so it does not pin down which one triggers the cycle raise.

## Residual Risk
**Overall**: MEDIUM

I found no merge-blocking defect. The queue, the identity order, expectations, read-before-write, rollback, unawaited-call detection and the identical-write drop all hold under review and in the probes. The open assumptions are these:
- whether an occurrence key can come back after its CycleState is removed (finding 1 would become P1 if it can);
- whether any producer writes instants that are not canonical (finding 2);
- whether the S2 suite's expected values match the scenario files, which this review did not open by rule.

## Dismissed
- **The user removing `BillEmailState`**: the commit fails safely, because `raisesOf` throws on any BillEmailState change (`effects.ts:143-144`).
- **Unawaited writer calls after `fn` throws**: they only touch the discarded working copy. `track` attaches handlers, so no rejection goes unhandled.
- **A `__proto__` key in `dict` or `json`**: it is refused with `bad_value` (`schema.ts:107`, `178`), and a probe confirmed it.
- **The R7 change to `check.mjs:56`**: `isStoreType` walks base types, so subclasses of `StoreKernel` are caught. `super()` and `new MemoryBackend()` are not flagged, and `check` passes.
- **Choosing among `union` variants that share a tag**: some error paths are misleading (for example `bad_value` on `prompt` when the real problem is an extra `attemptId`), but the error is still a typed refusal.
````

### Dispositions (implementer)

| Finding | Verdict | Action |
| --- | --- | --- |
| P2 cycle and plan revisions restart when a cycle is removed and created again | confirmed (a repeat of cycle 2's P3, so re-grounded rather than accepted) | Fixed at the root, the reviewer's first direction: a removed `CycleState` leaves its last `cycleRevision` and `planRevision` as a floor in `StoreMeta.cycleFloors`, and a cycle created again under that key starts from the floor (then raised by one), so no old card stamp or plan revision can match a new life of the cycle. Test: raised to 3, removed, re-created: 4. The CONTRACTS obligation planned in cycle 2 is no longer needed. |
| P2 non-canonical instants stored | confirmed | Fixed: the `instant` schema writes every instant canonically, on encode and decode, so one moment has one stored spelling and stored instants compare as text (C1). Test: another spelling of the same moment is an identical write, stored canonically. |
| P2 the finalizer can change any record unraised | confirmed | Fixed, the reviewer's direction: in the finalizer's phase only a `Card` write, or a `CycleState` write whose content (managed fields aside) equals the commit's copy, is accepted; its plan fields are taken; anything else throws. Test: a finalizer that changes a cycle's content, or an attempt, is refused. |
| P2 every filtered list is a full scan | confirmed | Fixed in the backend interface before S7 fixes it: `StoreBackend.find(kind, field, value)` is an index lookup that the kernel uses for every filtered list (reader and writer, the working set overlaid); the memory backend scans, and S7's SQLite backend serves it from indexes. The stamp and directory guards list two small tables (the highest stamp is kept; directory versions are few), left as is. |
| P3 the reader's `meta()` shares the counters | confirmed | Fixed: the reader copies `idCounters` and `cycleFloors` as the writer does. Test added. |
| P3 a sender change without a revision bump raises the bill only | confirmed | Fixed: `senderDomain`, `signingDomains`, `kind` and `accountId` join `revision`, `status` and the two settings as changes that raise every open occurrence. Test: a `senderDomain` change alone raises the open cycle. |
| P3 lists kept in sync by hand | confirmed | Fixed: the kernel imports `MONEY_RESULTS`; `MonitoringKind` is derived from `MONITORING_KINDS`; a compile-time check fails the type-check if `CardAction`'s kinds and `CARD_ACTION_KINDS` differ. |

## Cycle 4: candidate `302bf43`

Verdict: P0 0, P1 0, P2 1, P3 4. Overall residual risk MEDIUM-LOW. Returned verbatim below; dispositions after it.

````text
# Risk Review: FEAT-001-S2, records, store kernel and memory store (branch `item/FEAT-001-S2`, HEAD 302bf43, review cycle 4)

**Change intent**: This slice adds the C2 record model and its strict codecs, the C3 store port, the C3a write-effect table, and one shared transaction kernel (queue, identities, expectations, read-before-write, identical-write drop, managed fields, cycle floors, finalizer gate, atomic commit). On top of those it adds the memory store, the C5, C7 and C8 type declarations, and the executable `describeEmailStore` suite. R7 now also counts `StoreKernel` as a store class.

**Files reviewed**: I read all 14 named files in full, plus `src/store/__tests__/kernel.test.ts`, `memory.test.ts` and `scripts/__tests__/check.test.ts`. I checked them against `08_HANDOFF.md` C2, C3, C3a, C5, C7, C8, C9 and S2, and against `items/FEAT-001-S2/build/S2-DESIGN-NOTES.md`. I also read `S2-REVIEW.md` so I would not repeat findings that cycles 1 to 3 already folded. There is no `context/REVIEW.md` or `.claude/REVIEW.md`.

**Checks run**:
- `npm run typecheck` is clean.
- `npm run check` reports ok on 33 files.
- `npx jest` passes 317 of 317 tests.
- I confirmed findings 1 to 3 and 5 with throwaway probes in `/tmp/claude-0/-home-claude/6323970c-3468-5bb3-b4bd-a660c9cbf42b/scratchpad/probe4/` (`p4.test.ts`, `p5.test.ts`). Nothing in the repository was written.

**Findings**: P0 0, P1 0, P2 1, P3 4.

---

### [P2] `encode` accepts sparse arrays and writes `null` into them; a write in the finalizer's phase then commits records that can never be decoded
**Impact**: The codec contract says `encode` refuses a record that does not fit, but an array with a hole gets through.
- **Writes during `fn`**: the kernel decodes every changed text before commit, so the transaction is rejected. The error is misleading (`wrong_type at $.evidenceIds[0]`) and appears at commit, not at the `put`.
- **Writes during the finalizer**: these come after that decode step and are committed as they are. One finalizer `Card` write with a hole commits successfully. After that, every `list('Card')`, in reads and in transactions alike, throws `SchemaError`. S6's finalizer lists the open cards in every transaction to mark them stale, so every later transaction would fail. The store would be permanently unusable, with no recovery path.

**Evidence**:
- `src/records/schema.ts:95`: `v.map(...)` skips holes, so no element check runs, and `JSON.stringify` writes `null` for them. `json` has the same mechanism at `:174`, but there it silently turns a hole into `null`.
- `src/store/kernel.ts:420-424`: changed records are re-decoded only before the finalizer.
- `kernel.ts:305-306`, `:319-321` and `:499-501`: the finalizer's `Card` write is encoded and committed without being decoded again.
- Probe `p5.test.ts`: a finalizer put a card with `occurrences[1] = 'o1'`. The commit returned `committed`. Afterwards `read(list('Card'))` and `transact(list('Card','state','open'))` both threw `wrong_type at $.occurrences[0]`.
- Probe `p4.test.ts`: `encode('PaymentAttempt', {evidenceIds: [ ,'ev']})` returned `[null,"ev"]`, and `decode` of that text failed.

**Fix direction**: Make `arr` (and `json` arrays) refuse holes, for example by checking `i in v`, or by iterating indexes so that an `undefined` slot fails the element check. Or decode every finalizer write before commit.

**Confidence**: high on the mechanism. The trigger is a sparse array produced by a later slice's finalizer, so likelihood is low. I chose P2 over P3 because the result is a store that can never be used again, not a refused transaction.

---

### [P3] Occurrence keys named like `Object.prototype` members break `cycleFloors`
**Impact**:
- Once any CycleState has ever been removed, a CycleState cannot be created under the occurrence keys `constructor`, `toString`, `valueOf`, `hasOwnProperty` and the like. `put` throws `missing_field at $.cycleRevision`.
- A CycleState keyed `__proto__` can never be removed: `encodeMeta` refuses the floor.

Occurrence keys are BillTap's opaque identifiers, stored as given (C1, P-1), so the module does not control them.

**Evidence**:
- `kernel.ts:290`: `meta.cycleFloors?.[key]` on a plain object returns the inherited member, not `undefined`.
- `kernel.ts:291-297`: the result is then treated as a floor whose `cycleRevision` is `undefined`.
- `kernel.ts:433-441` and `records.ts:289`: `dict` refuses `__proto__`.
- Probe `p4.test.ts`: `constructor` and `toString` creates threw after one removal. A `__proto__` removal threw `bad_value at $.cycleFloors["__proto__"]`.

**Fix direction**: Look floors up with `Object.prototype.hasOwnProperty.call`, or build them on a null-prototype object. Decide how a `__proto__` key should be handled.

**Confidence**: high on the behaviour, low on likelihood.

---

### [P3] The finalizer may create cards and change any card field, and none of it raises a revision
**Impact**: C3 "Finalizer" lets the finalizer do three things to cards: stamp the cards written in the transaction, and mark open cards stale. It also says the finalizer "never creates or re-stamps a card on its own".

The kernel accepts any `Card` put during the finalize phase, including:
- a new card, or one the user's `fn` removed in the same transaction;
- changes to `billIds`, `kind`, `actions`, `wording`, or `state` set to `open` or `answered`.

C3a says a card change raises each bill in `billIds`, but finalize-phase writes raise nothing. A buggy finalizer could therefore commit a card that no bill revision accounts for. Cycle 3 restricted the finalizer's other record kinds; cards are the remaining unrestricted path.

**Evidence**: `kernel.ts:305-306` (`if (kind === 'Card') value = record;` with no comparison to `current` and no check for creation), `port.ts:66-71` and `effects.ts:134-135`.

**Fix direction**: In the finalize phase, refuse a Card with no current record. Accept only changes to stamp fields (`cycleRevisions`, `attemptRevision`, `bindingRevision`, `decisionRevision`, and `hostFingerprints` if S6 needs it) and `state` going from `open` to `stale`.

**Confidence**: high on the behaviour. The impact depends on a future finalizer bug in S6.

---

### [P3] `StoreBackend.find` does not define how `null`, absent fields, booleans and numbers match, and the suite S7 reruns does not pin any of them
**Impact**:
- **Memory store**: it matches `readPath(...) === value` strictly, so `find(kind, 'reversedAt', null)` does not match records where the optional field is absent.
- **S7's SQLite store**: the natural implementation is `json_extract(...) IS NULL` (or `= ?`). That matches absent fields as null, and it returns JSON booleans as 0/1.
- **Mixed results in one list**: the kernel's working-set overlay always uses the strict JS comparison (`kernel.ts:250`). On SQLite, a writer's `list` could therefore mix committed rows matched one way with uncommitted rows matched the other, and the reader and the writer could disagree.

Every `list` call in `describeEmailStore` filters on a string value (`storeSuite.ts:1081-1118`), so the S7 rerun would not detect a divergence.

**Evidence**: `kernel.ts:28-29` and `:243-255`, `memory.ts:23-25`, `port.ts:25-26` and `:31-32` ("equals the value").

**Fix direction**: State the matching rule in the `find`/`list` doc: absent never equals `null`, and the value's JSON type must match. Add suite cases that list by a `null` value, by an absent optional field, and by a boolean, both against committed rows and against working-set overlays.

**Confidence**: medium. The memory behaviour is certain; the SQLite divergence is a forward risk.

---

### [P3] Moving a binding to another bill raises both bills but none of their open occurrences
**Impact**: Creating or removing a binding raises every open occurrence of its bill and adds the bill to `bindingSettingsBills` (`effects.ts:90`). Changing `billId` is effectively a removal from one bill and a creation on another, yet it is not in the guarding-field list. So it raises only the two bills' `emailRevision`. Question cards stamped on either bill's open cycles stay fresh, and the finalizer is not told to recompute those plans.

**Evidence**: `effects.ts:90-93`. Probe `p4.test.ts`: after moving `bind` from B1 to B2, B1 and B2 each moved 1 to 2, while the cycles `o1` (B1) and `o2` (B2) stayed at 1.

**Fix direction**: Add `billId` to the guarding fields, or refuse a `billId` change on a binding.

**Confidence**: low. I don't know whether any writer will ever re-point a binding.

---

## Test Gaps

- **Backend-dependent kernel behaviour runs on the memory store only.** Every removal, floor, finalizer-gate, unawaited-call, event-sequence, epoch and close test is in `src/store/__tests__/kernel.test.ts`, which runs on the memory backend only. None is in `describeEmailStore`, the suite S7 reruns on SQLite. Two areas depend on how the backend behaves:
  - round-tripping `cycleFloors`, `eventSeq` and `storeEpoch` through the backend's stored meta;
  - `find` combined with working-set overlays (where a put moves a record out of an index, or a remove hides one).

  On SQLite these would go unchecked. C9 also asks the suite for "reopen", which is not there yet; this may be intended for S7.
- No codec test for a sparse array in `arr` or `json` (finding 1).
- No test for a finalizer creating a card or changing a card's non-stamp fields (finding 3).

## Residual Risk

**Overall**: MEDIUM-LOW

I found no P0 or P1 defect. The queue, the identity order, expectations, read-before-write, rollback, the identical-write drop, managed fields, cycle floors, the cycle-removal guard and unawaited-call detection all hold in review and in the existing tests. The C3a table matches the handoff, except for the recorded Overlay deferral and finding 5. The C5, C7 and C8 declarations match the handoff.

Open assumptions:
- Whether S6's finalizer could ever produce a sparse array (finding 1 would become P1 if a realistic path exists).
- Whether BillTap's occurrence keys can collide with `Object.prototype` names.
- How S7 will implement `find`.

What is **built** here is the memory store and the contract. Nothing is **available** to a consumer until S6's `openEmailStore` and the owner's Phase 2.

## Dismissed

- **A writer call started from a detached chain after `fn` returns**: it gets a rejected promise that nobody awaits, and the transaction commits without it. This is the "kept writer" case cycle 2 already accepted; it cannot be detected without async context.
- **`PaymentAttempt.revision` restarting from 0 after remove and re-create (ABA)**: attempt IDs come from counters that never repeat, or from decision IDs whose salt changes with `storeEpoch` on any data control that erases decisions (C2 `StoreMeta`). So the same ID cannot come back with a new life.
- **The reader's `meta()` shares the inner floor objects**: `{ ...m.cycleFloors }` at `kernel.ts:152` is shallow, so each per-occurrence object is shared with the cache. Corrupting it requires casting away `Readonly`; the same class as cycle 3's P3, and negligible.
- **`StoreMeta.cycleFloors` grows without bound and is rewritten on every commit**: it only matters if cycles are removed often, and only data controls remove them.
- **R7 change**: `isStoreType` walks base types, so any `StoreKernel` subclass constructed outside the composition roots is flagged. `memory.ts`'s `super(...)` is not a construction. Guard test present.
- **Union variants sharing the `cycle` tag in `Decision.subject`**: the first variant refuses `attemptId` as an unknown field, so the second variant is tried. The schema is correct.
````

### Dispositions (implementer)

| Finding | Verdict | Action |
| --- | --- | --- |
| P2 sparse arrays pass `encode` and a finalizer write can brick the store | confirmed | Fixed at the root: `arr` and `json` arrays refuse a hole (`bad_value`), so no record with a hole can be encoded, by any writer or the finalizer. Test added. |
| P3 `Object.prototype` names and `__proto__` as occurrence keys | confirmed | Fixed: floors are looked up as own properties only; a record key `__proto__` is refused at `put` (`RangeError`). Tests: `constructor`, `toString`, `hasOwnProperty` cycles work after a floor exists; `__proto__` is refused. |
| P3 the finalizer may create or rewrite cards | confirmed | Fixed, the reviewer's direction: in the finalizer's phase a card must already exist in the commit, only its stamp fields (`cycleRevisions`, `hostFingerprints`, `attemptRevision`, `bindingRevision`, `decisionRevision`) may change, and its state may only go from `open` to `stale`. Test: creating, rewording and reopening are refused; stamping is accepted. |
| P3 `find` matching undefined and unpinned for S7 | confirmed | Fixed: the matching rule (strict JSON equality; an absent field never matches `null`) is stated on `IndexValue` and `StoreBackend.find`; `describeEmailStore` gains a backend-contract block that every store reruns: index matching on `null`, absent, boolean and nested paths; the working set overlaid on index lookups (moves, removals, creations); and the event sequence, epoch and cycle floors persisting through storage. |
| P3 moving a binding to another bill | confirmed | Fixed: `billId` joins the binding's guarding fields, so both bills' open cycles are raised. Test added. |
| Test gap: C9's "reopen" case | accepted for S7 | Reopening needs a persistent backend; S7's SQLite store adds the reopen cases to the suite. |

## Cycle 5: candidate `6a526bc`

Verdict: P0 0, P1 0, P2 2, P3 3. Overall residual risk LOW for what S2 ships. Returned verbatim below;
dispositions after it.

````text
# Risk Review: FEAT-001-S2, records, store contract, kernel and memory store (cycle 5, branch tip 6a526bc)

**Change Intent**: Adds the 04 record model with strict codecs, the C3 `EmailStore` port, a shared transaction kernel (queue, identities, expectations, read-before-write, identical-write drop, C3a raises, finalizer, atomic commit) over a memory backend, the contract type declarations (C5/C7/C8), and the executable `describeEmailStore` suite. The R7 guard now also treats `StoreKernel` as a store class.

**Files Reviewed**: everything in the dispatch: `src/records/{schema,records,codec,index}.ts`, `src/store/{port,effects,kernel,memory}.ts`, `src/ports/{host,feat002,random}.ts`, `src/app/types.ts`, `src/testing/storeSuite.ts`, `scripts/check.mjs` (and its test hunk). For context I also read `src/store/__tests__/kernel.test.ts`, the S2 design notes, and DESIGN.md C2/C3/C3a/S2. I did not open `build/S2-REVIEW.md` or earlier review records, so this cycle stays blind.

**Baseline**: `npm run typecheck`, `npm run check` (ok, 33 files) and `jest` (324/324) all pass at the tip.

**Findings**: P0 0, P1 0, P2 2, P3 3

---

### [P2] The finalizer can re-stamp any existing card, not only cards written in this commit

**Impact**: C3 says the finalizer "stamps every card written in the transaction ... It never creates or re-stamps a card on its own." The kernel's comment at `kernel.ts:311-312` says it enforces this, but it does not. Suppose S6's finalizer has a bug that refreshes an open card's `cycleRevisions` to the new values when it should mark the card `stale`. The kernel accepts that write. The card then passes `act` step 3 against state that moved underneath it, which is the false-"paid" path that stamps exist to prevent. The guard that should catch this bug lets it through.
**Evidence**: `src/store/kernel.ts:310-321`. In finalize mode, a Card put is checked only for: the card exists, the changed fields are a subset of the stamp fields plus `state`, and `state` is unchanged or goes from `open` to `stale`. Nothing checks that the card is among the commit's `changes` (`kernel.ts:428-440`). A probe confirms it: an open card `c1` is written in commit 1. Commit 2 changes only `CycleState o1`, and its finalizer puts `c1` with `cycleRevisions {o1: 2}`. The result is `committed` and the card is still `open` with the new stamps. The existing test `kernel.test.ts:405-424` defines an `'stamp'` case but leaves it out of the asserted loop (`:417`), so this path is never pinned.
**Fix direction**: Allow stamp-field changes only on Cards in this commit's `changes`. Any other card may only go from `open` to `stale` with its stamps unchanged. Add the `'stamp'` case to the test as a rejection.
**Confidence**: high

---

### [P2] The contract suite's "persists through storage" test cannot detect a backend that never persists StoreMeta

**Impact**: The suite says it holds S7's SQLite store to meta round-tripping (`storeSuite.ts:1499-1503`, test at `:1568-1586`). However, the kernel caches meta once it is loaded (`kernel.ts:117-118`) and replaces the cache after each commit (`:518`). Every `r.meta()` and every floor lookup in that test is therefore served from memory and never re-read from the backend. An S7 backend that drops or corrupts the meta write would pass S7's ship criterion. The failure would only appear after an app restart: `idCounters` reset, so `newId` hands out IDs that are already stored and `put` throws "not read first", wedging writes; `eventSeq` repeats, which breaks DD-48 "never reused"; `identitySalt` and the cycle floors are lost.
**Evidence**: A probe confirms it. A `StoreKernel` subclass over a backend whose `meta()` always returns `undefined` and whose `commit` ignores the meta argument passes every assertion of that test, including `eventSeq 1`, `storeEpoch 1`, the floors, and a re-created cycle at `cycleRevision 2`. `StoreFactory` (`storeSuite.ts:22-26`) cannot reopen the same storage, so no test in the suite can close the store and read the meta back.
**Fix direction**: Give the suite a way to reopen the same storage, for example a factory that returns `{ store, reopen() }`, and assert meta, counters, floors and a subsequent `newId` after reopening.
**Confidence**: high

---

### [P3] The finalizer can lower or reset `planRevision`

**Impact**: The cycle floors were added so that `planRevision` never goes back to a value a stamp has already seen ("no ABA on ... plan revisions", `kernel.ts:442-443`). The finalizer, however, can write any `planRevision`, including a lower one, and the kernel stores it. This matters only if S6's finalizer is buggy, the same trust model as above.
**Evidence**: `kernel.ts:322-327` copies `r.planRevision` with no monotonic check. In a probe, the finalizer took `planRevision` from 4 down to 0 and the commit was accepted.
**Fix direction**: Refuse a finalizer `planRevision` lower than the working value, or one that skips by more than 1.
**Confidence**: high

### [P3] `meta()` copies leave `cycleFloors` entries shared with the cache

**Impact**: The test `kernel.test.ts:380-394` shows the intent that a caller cannot mutate the cached meta. That protection covers `idCounters` but not the inner floor objects. A caller that casts away `readonly` and edits `m.cycleFloors[o].cycleRevision` lowers the cached floor, and the next commit persists the lowered value. This reopens the ABA problem the floors exist to prevent.
**Evidence**: `kernel.ts:155` and `:276` spread `cycleFloors` one level deep only. `kernel.ts:237` shares the same object with the transaction's meta.
**Fix direction**: Deep-copy each floor entry in both `meta()` copies.
**Confidence**: high (reachable only by casting away `readonly`)

### [P3] Any change to `PaymentAttempt.evidenceIds` counts as bookkeeping, not only stripping

**Impact**: C3a lists only "evidence-link stripping" (along with `firstShownAt`) as raising nothing. The code treats any change to `evidenceIds` as bookkeeping, including adding evidence. A commit that only attaches a receipt to an existing attempt therefore moves neither the attempt `revision` nor the cycle or bill. A view keyed on those revisions (`EmailCycleView.revision`, the `link`) can stay stale. In practice the impact is probably small, because the decision that attaches the evidence raises the bill anyway.
**Evidence**: `src/store/effects.ts:42` and `:103`. Scenario S-23 step 5 (`storeSuite.ts:1230`) pins only the stripping case.
**Fix direction**: Treat an `evidenceIds` change as bookkeeping only when it removes IDs, or record the broader reading as a ruled S2 choice.
**Confidence**: medium that this departs from C3a; low on impact

---

## Test Gaps

- `kernel.test.ts:405-424`: the finalizer `'stamp'` case for a card not written in the commit is set up but never asserted (P2 above).
- `storeSuite.ts:1568-1586`: no reopen-and-read-back of StoreMeta, so the persistence claim is unverified for any backend (P2 above).
- No test for finalizer monotonicity of `planRevision` (P3 above).

## Residual Risk

**Overall**: LOW for what S2 ships: the memory store meets every scenario, and the codecs, identity order, guards, queue and C3a raises held up under tracing. The two P2s are not user-facing today. They move risk downstream: S6's finalizer bugs around card stamps would not be caught by the kernel, and S7's SQLite store could pass its contract suite with broken meta persistence. Under the NEXT.md rule ("nothing above P3" before passing `code-review-S2`), this cycle does not clear the gate.

## Dismissed

- **PaymentAttempt `revision` ABA on remove and re-create**: Refuted in practice. Attempt IDs come from a monotonic `newId` or from `${decisionId}:${index}` with salted, position-unique decision IDs, so an ID is never reused.
- **BillEmailState removal resets the bill guard**: Refuted. `raisesOf` throws on any BillEmailState change (`effects.ts:145-146`), so the transaction rejects.
- **In-flight writer calls after `fn` throws**: Harmless. They write only to the discarded working map, and the `mode` capture at `kernel.ts:279/335` refuses late writes.
- **`Claim.amounts.meaning` lacks `failed`**: Refuted. The list matches 04's `amountMeaning` exactly.
- **A bill or occurrence key `__proto__`**: Refuted. `put` refuses it (`kernel.ts:284`) and `dict` refuses it.
- **R7 change in `check.mjs`**: Correct. Subclasses are caught by the base-type walk, `super(...)` is not a `new`, and the new test covers direct construction.
````

### Dispositions (implementer)

| Finding | Verdict | Action |
| --- | --- | --- |
| P2 the finalizer can re-stamp any existing card | confirmed | Fixed, the reviewer's direction: stamp fields may change only on a card this commit changed; any other card may only go from `open` to `stale`, its stamps untouched. The `'stamp'` case is now asserted as a refusal. |
| P2 the suite cannot detect a backend that never persists `StoreMeta` | confirmed | Fixed: `StoreFactory` takes an optional `storage` name, so a store opened again over the same storage (after closing) sees what was committed; the memory store keeps `MemoryStorage` objects by name. A new backend-contract case closes a store, reopens the same storage under another installation ID and seed, and checks that the meta (counters, sequence, epoch, floors, nonce) equals what was stored, that `newId` and `nextEventSeq` continue, and that a re-created cycle starts above its floor. S7 reruns it on SQLite. |
| P3 the finalizer can lower `planRevision` | confirmed | Fixed: a finalizer write that lowers a plan revision is refused. Test added. |
| P3 floor entries shared with the meta cache | confirmed | Fixed: every `meta()` copy, and the transaction's working meta, deep-copies the floor entries. |
| P3 adding evidence counted as bookkeeping | confirmed | Fixed: an `evidenceIds` change is bookkeeping only when it adds no ID (stripping, C3a); adding evidence raises the attempt, its cycles and its bill. Test added. |

## Cycle 6: candidate `4eba5da`

Verdict: P0 0, P1 0, P2 0, P3 4. Overall residual risk LOW. Returned verbatim below; dispositions after it.

````text
# Risk Review: FEAT-001-S2 records, store kernel and memory store (blind review-with-risk, branch `item/FEAT-001-S2` at `4eba5da`)

**What the change does:** It adds the C2 record model, typed codecs and a schema language. It adds the C3 store port and a C3a write-effect table. It adds a store kernel shared by every backend: one queue, identity checks, guards, read-before-write, the identical-write drop, revision raises, the finalizer and an all-or-nothing commit. On top of that sit `MemoryEmailStore`, the type declarations for C5/C7/C8, and the executable `describeEmailStore` suite. The guard script now also treats `StoreKernel` as a store class.

**Files reviewed (all read in full):** `src/records/{schema,records,codec,index}.ts`, `src/store/{port,effects,kernel,memory}.ts`, `src/ports/{host,feat002,random}.ts`, `src/app/types.ts`, `src/testing/storeSuite.ts`, and the `scripts/check.mjs` diff with its test. For context I read handoff C2, C3, C3a, C5, C7, C8 and slice S2, `S2-DESIGN-NOTES.md`, and spec 04's record list. I deliberately did not open `build/S2-REVIEW.md`, to keep the review blind.

**Baseline:** `npm test` passes 327/327, `npm run typecheck` is clean, and `npm run check` reports ok (33 files).

**Findings:** P0 0, P1 0, P2 0, P3 4.

**Specified, built, available:**
- **Specified:** C2, C3, C3a and the S2 design notes.
- **Built at `4eba5da`:** everything below was confirmed by reading the code and by probes run against a scratch copy of the code.
- **Available:** nothing is available to consumers yet. The kernel is reachable only through the test kit until S6's `openEmailStore`.

---

### [P3] Finalizer can still change store meta: raise the store epoch, allocate IDs, take event sequence numbers
**Impact:** The kernel says the finalizer "sets plan fields and card stamps only … every other write is refused" (`kernel.ts:314-315`, `port.ts:71-74`, C3 "Finalizer"). A finalizer bug that raised the epoch would silently change `identitySalt`. That re-keys every later decision ID, so the C3/DD-12 identity protection (a repeat tap answering `already_applied`) would no longer recognise decisions made before.
**Evidence:** `gated('finalize')` exposes `newId`, `nextEventSeq` and `raiseStoreEpoch` (`kernel.ts:398-400`). Those methods (`kernel.ts:360-372`) never check `mode`, unlike `put` (`:311-343`) and `remove` (`:357`). A probe finalizer called all three on its second run. The transaction committed, and `storeEpoch` went 0→1, `idCounters.Card` to 1 and `eventSeq` to 1.
**Fix direction:** Refuse these three calls unless `mode === 'user'`, the same way `remove` is refused.
**Confidence:** high that the gap exists; low that it causes harm, because the only finalizer is the module's own (S6).

### [P3] A new Decision can be committed without its `CommitIdentity`
**Impact:** C3 says `identities` lists "every decision the commit carries". The kernel checks only one direction: every identity listed must be written (`kernel.ts:418-425`). A caller that writes a brand-new Decision without listing it loses idempotency without any error. A repeat of that commit is not answered `already_applied`. Depending on how the caller reads first, it either throws (blind put) or overwrites the decision.
**Evidence:** In a probe, `transact({bills:[]}, [], w => w.put('Decision', dec('d1','x')))` returned `committed`. The `changes` list (`kernel.ts:441-453`) already knows which Decisions were created and could be checked against `identities`.
**Fix direction:** After `fn`, refuse any `Decision` change whose `before` is undefined and whose ID is not in `identities`.
**Confidence:** medium. The rule is implied by C3's wording rather than stated as a check.

### [P3] A cycle's revision can rise without its own bill's `emailRevision` rising
**Impact:** C3a and DD-23 assume that a change raising a cycle also raises that cycle's bill, so a concurrent decider guarded on that bill sees the change. The kernel takes the bill from the record's own `billId`, not from the raised `CycleState.billId`. When the two disagree, the cycle moves while its bill's write guard stays where it was. A transaction holding a stale expectation for that bill can then commit.
**Evidence:** `effects.ts:115-118` (Allocation) and `:133-138` (Decision). Two probes showed it:
- An `Allocation` with `billId: 'B1'` on `occ-2` (a `CycleState` of bill B2) committed with `emailRevisions {B1:1}`. B2 was not raised.
- A `Decision` with `billId: null`, `result: 'applied'`, `occurrence: 'occ-1'` committed with `emailRevisions {}`, while `occ-1`'s `cycleRevision` rose. Choice 10 allows a null `billId` but expects it only when there is no owner, and such decisions are not money decisions.

Neither case comes from a legitimate flow; both are programming errors. The kernel already throws for the similar programming error in choice 9 (raising a missing cycle) and does not here.
**Fix direction:** In the cycle-raise loop (`kernel.ts:492-504`), either also raise `cycle.billId`, or throw when a raised cycle's bill is not among the raised bills.
**Confidence:** medium.

### [P3] "Key order" is not defined, and the reader and writer sort differently once the backend is not the memory store
**Impact:** This is a determinism risk (principle 3) that S7 will inherit. `StoreReader.list` promises results "in key order" (`port.ts:35`). The reader returns rows in whatever order the backend gives (`kernel.ts:151-152`). The writer re-sorts by JavaScript string comparison, which is UTF-16 code-unit order (`kernel.ts:264`), and `MemoryStorage` sorts the same way (`memory.ts:21`). A SQLite `ORDER BY` with BINARY collation sorts by UTF-8 bytes, which is code-point order. For keys that mix astral characters with U+E000–U+FFFF, reader order and writer order would then differ, and memory and SQLite would differ.
**Evidence:** A probe with keys U+FF01 and U+1F600 returned `['1f600','ff01']` from the memory reader. Code-point order puts U+FF01 first. In practice keys are mostly ASCII (IDs and hex digests), but `OccurrenceKey` is BillTap's opaque string (P-1).
**Fix direction:** Define key order in `StoreBackend` and the port (for example, code-point order), and have the kernel sort reader results the same way the writer does.
**Confidence:** medium that the inconsistency exists; low that it matters now.

---

## Test gaps
- No test that the finalizer cannot call `newId`, `nextEventSeq` or `raiseStoreEpoch`. This relates to the first P3.
- No test about creating a Decision that is not listed in `identities`. This relates to the second P3.
- The suite's `memoryStorages` map (`storeSuite.ts:30`) is module-level and never cleared. The single named storage `reopen-${name}` would start dirty if `describeEmailStore` ran twice under the same name in one module. This is minor and not a risk today.

## Residual risk
**Overall: LOW.** I found no material defects in the transaction rule, the order of identity and guard checks, rollback, the queue, read-before-write, managed fields, cycle floors, the identical-write drop, the C3a raises, or finalizer card and plan restrictions. The four P3s all assume a programming error or a future backend. Open assumptions:
- S6's finalizer and apply flow keep `billId` consistent with the cycle it names.
- S7 defines key order.
- FEAT-002 never deletes and re-creates an `EmailAccount`. A probe showed that removing and re-creating one resets `generation`, so a stale generation expectation passes again: the same kind of reuse that cycle floors prevent for cycles. The generation is written by the caller, so this belongs to FEAT-002's design, not this slice.

## Dismissed
- **`PaymentAttempt.revision` restarts at 1 when an attempt is removed and re-created with the same ID.** A probe confirmed this, but attempt IDs are never reused: they are `newId` counters or `${decisionId}:${i}`, data controls change the salt, and undo or remove sets `withdrawn` rather than deleting the record. No path re-creates an ID, so cards cannot be fooled by a reused revision.
- **User code can remove a `BillEmailState`.** Refuted: `raisesOf` throws on any `BillEmailState` change (`effects.ts:151-152`), so the commit fails.
- **Unawaited writer calls leak writes.** Refuted for calls still running when `fn` returns, because `settleInFlight` throws (`kernel.ts:404-412`). A call made later is refused by the phase check.
- **Record types differ from C2.** Checked field by field against C2 and spec 04 and found none. The only additions, `Decision.billId` and `Decision.occurrence`, are recorded as choice 10. The C5, C7 and C8 type declarations match the handoff.
- **R7 misses subclasses of `StoreKernel`.** Refuted: `isStoreType` walks base types (`check.mjs:404-410`), and the new test covers this.
````

### Dispositions (implementer)

Nothing above P3, so the gate clears on this cycle's commit and no code changes after it. Each P3 is a
programming-error guard or a future backend's concern; each becomes an obligation in `context/CONTRACTS.md` on
the slice that writes the code it guards.

| Item | Verdict | Disposition |
| --- | --- | --- |
| P3 the finalizer can call `newId`, `nextEventSeq`, `raiseStoreEpoch` | confirmed; residual accepted | Obligation on S6 (the only finalizer): the finalizer calls none of the three. S6 may add the kernel refusal with its finalizer, under its own review. |
| P3 a new Decision without its `CommitIdentity` | confirmed; residual accepted | Obligation on S6's apply flow (C3: `identities` lists every decision the commit carries); S6 may add the kernel check with it. |
| P3 a cycle raised without its own bill | confirmed; residual accepted | Obligation on S3 and S6: every record names the bill of the cycle it names (`Allocation.billId`, `Decision.billId`), and a money-changing decision always has its bill. |
| P3 key order undefined across backends | confirmed; residual accepted | Obligation on S7: "key order" is UTF-16 code-unit order (what the memory store and the writer use); the SQLite backend sorts the same way (in JS, or by a matching collation), and the reader sorts as the writer does. |
| Gap: `memoryStorages` never cleared | accepted | Harmless today (one storage name per suite run); noted. |
| Open: an `EmailAccount` removed and re-created resets `generation` | carried forward | Obligation on FEAT-002's data controls: an account record is never re-created with a lower generation. |

## Gate result

`code-review-S2` **passed** on `4eba5da`: six blind cycles; cycle 1 found the one P1 (fixed); every P2 since was
fixed and re-reviewed; the final cycle found four P3s, accepted with the obligations above.
