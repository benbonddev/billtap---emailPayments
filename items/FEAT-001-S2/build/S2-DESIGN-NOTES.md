# S2 design notes: choices the handoff leaves to the slice

The implementer's settlement of what `08_HANDOFF.md` C2, C3 and C3a leave open, made before the build so
the scenarios can be judged against stated choices. Each is a choice inside the slice's placement (the
implement skill's "settle whatever the plan deliberately left to you"), not a change to a contract; the
build records any that turn out otherwise. Ruled on at the slice's close with its other choices.

## Store API shape

1. **Typed by record kind.** `StoreReader.get(kind, id)`, `list(kind, index, value)`; `StoreWriter.put(kind,
   record)`, `remove(kind, id)`, `newId(kind)`. Records carry no `kind` field; the kind names the codec and
   the table. A record whose key is named in C2 (`CycleState.occurrence`, `PendingManualPayment.operationId`,
   `EmailFingerprint.keyedDigest`, `ProcessedMessage` (accountId, providerMessageId, location),
   `DkimKeyCache` (domain, selector), `MonitoringEvent.effectId`, `BillEmailState.billId`) is addressed by
   that key, and has no `id` field; a composite key is addressed by its fields joined in the order C2 gives.
   `StoreMeta` is one store-level record, read through `r.meta()`, never `put`; the writer changes it only
   through `newId(kind)`, `nextEventSeq()` (allocates the next monitoring sequence number, DD-48) and
   `raiseStoreEpoch()` (for FEAT-002's data controls), all inside the transaction and rolled back with it.
2. **`get` of a missing record returns `undefined`.**
3. **Read before write.** C3: a `put` of a record whose ID is new to the writer but already stored throws.
   "New to the writer" means the writer has neither read it (`get`, or returned by `list`) nor written it in
   this transaction. Scenarios that "put X with …" a stored record mean: get it, then put the changed copy.
4. **Queue.** One FIFO queue for every `read` and `transact`; an operation starts when the one before it has
   finished. A `read` issued while a transaction is running waits and sees the committed result (C3, C11:
   "the read waits in the store queue and sees the committed result"); it never sees a transaction in
   progress or a rolled-back write. S2's test line "sees none of its writes" is read as "none of its
   uncommitted writes": a read issued while `fn` is suspended completes only after the commit or rollback.

## Revisions

5. **Starting values.** A bill never raised has `emailRevision` 0 (no `BillEmailState` until the first raise,
   which writes it with 1). A record the store creates or a writer puts for the first time carries its
   store-managed revision as 1: `CycleState.cycleRevision` 1, `PaymentAttempt.revision` 1;
   `CycleState.planRevision` 0 and `planDigest` `''` until the finalizer sets them.
6. **Store-managed fields.** `BillEmailState.emailRevision`, `CycleState.cycleRevision`,
   `PaymentAttempt.revision`, `CycleState.planRevision` and `planDigest` are written by the store (the
   revisions) and the finalizer (the plan fields) only. Whatever value a writer puts for them is replaced
   by the stored value before the identical-write comparison, and the comparison ignores them.
7. **One raise per commit.** Each bill, occurrence and attempt is raised at most once per commit, by exactly
   1, however many of its records changed.
8. **Identical write.** A record is compared on its final content when `fn` returns; a put of content equal
   to the stored record (or put and then put back) is dropped and raises nothing. A record created in the
   commit always counts as a change. A removal counts as a change of that record.
9. **Open occurrence:** a `CycleState` without `closedBy`. A record whose change raises a specific
   occurrence (an allocation, a pending payment, a money-changing decision, an attempt through its
   allocations) needs that occurrence's `CycleState` to exist, stored or written in the same commit;
   otherwise `transact` throws (a programming error: the app writes a cycle's state, with the due date from
   its host read, before anything that belongs to the cycle). So no card can be stamped for an occurrence
   whose raises are lost. (Amended after the scenario review, which showed that skipping such a raise would
   let a card never go stale.)
10. **Which bill, which occurrence.** The bill is the record's `billId`. Additions to C2 so every
    bill-scoped record names its bill (C3: "Every bill-scoped record names its `billId`"):
    `Decision.billId: BillId | null` (null when no single owner resolved; then it raises no bill, and its
    owner-question `Card` raises each of its `billIds`) and `Decision.occurrence: OccurrenceKey | null`
    (the subject's occurrence for a cycle subject; the owner's cycle for a claim subject; null otherwise).
    A `Decision` "changes money, a hold or a closure" when its `result` is `applied`, `held` or
    `resolved_by_user`; otherwise it "only asks, notices or reviews". An `Overlay` raises its bill only in
    S2 (it names no occurrence; S6 adds the occurrence of its user payment when it builds overlays, an
   obligation recorded in `context/CONTRACTS.md`). These additions to C2's shapes are ruled on at the
   slice's close.
    `CycleState.minimumDue` is guarded (it is part of "expected"). A `Card` raises each bill in `billIds`.
11. **`committed.emailRevisions`** holds the post-commit revision of every bill in `expected.bills` and every
    bill the commit raised.
12. **Unlisted bills.** A commit may raise a bill it did not list in `expected.bills`; the expectation guards
    what the caller read, nothing more.

## Guards and identity

13. **`email_changed.what`** names every moved guard once, in the order `bill`, `generation`, `stamp`,
    `directory`. Identity is checked first (C3 order): `['identity']` alone when an identity conflicts, and
    the expectations are not checked.
14. **Stamp and directory guards.** The current stamp sequence is the highest stored
    `FreshnessStamp.sequence` (0 when none); the current directory version is the highest stored
    `DirectoryVersion.version` whose `complete` is true (0 when none), the version 04 and 06 make active.
    (Amended after the scenario review.)
15. **A throw inside `fn`** (or a rejected promise, or a finalizer throw) rejects `transact` with that error,
    commits nothing and leaves `StoreMeta.idCounters` as they were; the decision identities are not stored.

## Codecs

16. `decode(kind, json)` returns `{ ok: true, value } | { ok: false, error: { code, path } }` with codes
    `unknown_field`, `missing_field`, `wrong_type`, `bad_value`; unknown fields are refused at every depth
    of a typed field. `encode` refuses the same way by throwing (a programming error). Fields 04 gives
    without types in C2 (`DkimKeyCache`, `DirectoryVersion`, `FreshnessStamp`, `DisconnectOperation`) take
    04's field list, typed as 04 describes them.
