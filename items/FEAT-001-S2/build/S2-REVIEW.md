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
