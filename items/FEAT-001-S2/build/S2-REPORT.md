# S2 work report: records and the store contract, on the memory store

Builds `items/FEAT-001/design/08_HANDOFF.md` slice S2 (DESIGN.md revision 17), authorized under the
standing mandate (`authorized_by: AUTHORITY.md` on FEAT-001's design gate; not the owner's review of the
design). Implementer: the build session (implement-slices-fable as the main agent, on Opus, the
`developer` model; judge independence of its Opus reviewers: same-model).

## Changed or created

- `src/records/schema.ts` — a small schema language: strict objects (unknown fields refused at any depth), typed errors, copies on check.
- `src/records/records.ts` — every C2 record's schema and inferred type, schema version 1, record keys, `StoreMeta`, and the 03/07 enumerations (outcomes, results, card kinds, card action kinds, monitoring kinds).
- `src/records/codec.ts` — `decode` (typed result), `encode` (throws on a misfit record), stored-text decoding, and the `StoreMeta` codecs.
- `src/records/index.ts` — the record component's exports.
- `src/store/port.ts` — C3: `EmailStore`, `StoreReader`, `StoreWriter`, expectations, identities, results, `RaisedRevisions`, `Finalizer`, `SqlDriver`.
- `src/store/effects.ts` — the C3a write-effect table as one function shared by every store.
- `src/store/kernel.ts` — the C3 transaction rule over any storage backend: one queue, identity order, expectations, read-before-write, store-managed fields, identical-write drop, revision raises, finalizer, all-or-nothing commit.
- `src/store/memory.ts` — `MemoryEmailStore`: the kernel over in-memory maps.
- `src/ports/host.ts` — C5 host types (`HostBill`, `HostOccurrence`, `recordUserPayment`, `guardedCommit`).
- `src/ports/feat002.ts` — C8 port types (`MailConnector`, `SignatureVerifier`, `SignatureCrypto`, `KeyResolver`, `DirectorySource`).
- `src/ports/random.ts` — the `Random` port (DD-40).
- `src/app/types.ts` — C7 public types (`CardAction`, `ActResult`, `Card`, `EmailCycleView`, `EmailBillStatus`, `ReminderPlan`, `AttentionItem`, `EmailMonitoringEvent`, `ReadLogPage`, `ResumeReport`, `Switches`, `EmailPaymentsDeps`, `EmailPaymentsCore`).
- `src/testing/storeSuite.ts` — `describeEmailStore(name, open)` with one case per store scenario (S-03..S-29), `memoryStoreFactory`, a seeded `Random`, a no-op and a recording finalizer.
- Tests: `src/store/__tests__/memory.test.ts` (the suite on the memory store), `src/records/__tests__/codec.test.ts` (S-01, S-02, and every record kind's round-trip and unknown-field refusal).

## Ship criterion

`npm test -- src/store src/records && npm run typecheck && npm run check` exits 0 with
`describeEmailStore('memory')` passing every case: met (all 291 tests in the repository pass at the first
review's candidate, the suite's 27 cases and 71 codec cases among them; 307 after review cycle 1, 312 after cycle 2, 317 after cycle 3, 324 after cycle 4, 327 after cycle 5).

## Design choices

Settled before the build in `build/S2-DESIGN-NOTES.md` (choices 1 to 16, two amended after the scenario
review), and built as written. Among them, additions to C2's shapes: `Decision.billId` and
`Decision.occurrence` (C3 "every bill-scoped record names its `billId`"); `offers.usualRange` takes the same
three values as `offers.assumeAutopay`; `DecisionInputs` is stored as plain JSON until S3 gives its fields;
`StoreWriter` gains `nextEventSeq()` and `raiseStoreEpoch()` (the only ways a writer changes `StoreMeta`
besides `newId`). Also:

1. **One kernel for every store.** The C3 transaction rule lives in `src/store/kernel.ts` over a small
   `StoreBackend` (get, all, meta, commit); the memory store is a backend, and S7's SQLite store will be
   another, so no store semantics are written twice.
2. **Finalizer writes carry no write effects:** the finalizer alone writes plan fields and card stamps from
   revisions already raised (C3 "Finalizer").
3. **Every identity a commit carries must be written** in it as that `Decision` with that digest, or
   `transact` throws (a programming error), so an identity can never be recorded without its decision.
4. **A new store's `StoreMeta`** is persisted by its first commit, so a read of a fresh store writes nothing
   (MN-39); its nonce is 16 bytes from `Random`.
5. **C8 port shapes** beyond the handoff's method list (`MailResult`, `MessageMetadata`, `KeyResolution`,
   `DirectoryFile`, `DirectoryStamp`) are declared from 06; FEAT-002 may extend them only by ruling.
7. **After review cycle 1:** the kernel is abstract and in R7's class list; store-managed fields always come
   from the committed record; a removal raises an occurrence only if its cycle remains; `RaisedRevisions`
   lists every changed record; `dict` and `json` maps encode with sorted keys and refuse `__proto__`; a writer
   refuses use outside its phase (the `fn` writer after `fn` returns, the finalizer's after it returns).
8. **After review cycle 2:** an unawaited writer call fails the transaction; a `CycleState` cannot be removed
   while records still name it; the finalizer can set only plan fields and card stamps (and never
   `BillEmailState`); a reader refuses use after its `read`; a composite key part may not contain U+0000;
   `EmailStore` documents that a store callback never calls the store.
9. **After review cycle 3:** a removed cycle leaves a revision floor (`StoreMeta.cycleFloors`) so a cycle
   created again starts above it; instants are stored canonically; the finalizer may write only cards and
   a cycle's plan fields; `StoreBackend.find` serves filtered lists by index; any sender field change raises
   the open cycles; the hand-kept lists are derived or checked at compile time.
10. **After review cycle 4:** arrays with holes are refused; floors use own properties and a `__proto__` key
    is refused; the finalizer may only stamp existing cards or mark open ones stale; the index matching rule
    is stated and the suite gains a backend-contract block S7 reruns; moving a binding raises both bills'
    open cycles.
11. **After review cycle 5:** the finalizer may stamp only cards written in the commit and may not lower a
    plan revision; floor entries are deep-copied; adding evidence raises an attempt; `StoreFactory` can
    reopen named storage, and the suite checks that meta and records survive a reopen.
6. **`StoreMeta` decoding:** `decodeMetaValue` returns a typed result (S-02 U7); `decodeMeta` reads stored text
   and throws on a broken store.

## Deviations

- **Test authoring was delegated.** The suite and codec tests were written by a fresh Opus worker from the
  settled scenarios (figures from the scenarios only; it could not change implementation code), to keep the
  build session's context for the later slices. implement-slices-fable says the main agent implements every
  slice itself; the implementation is the main agent's, the tests were reviewed and corrected by it. Recorded
  under "Not performed" below.
- The worker found two defects in the implementation, both fixed by the main agent: `opt()`'s type made every
  optional record field required (now `Schema<T> & { optional: true }`), and `StoreMeta` had no decoder that
  returns a typed error (now `decodeMetaValue`).

## Not performed

- The implement skill's "main agent writes every test itself": the store suite and codec tests were written by
  a delegated worker, as above.
