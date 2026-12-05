# FEAT-001-S2 scenarios (expected outcomes, written without reading code)

Sources read: `items/FEAT-001-S2/REQUEST.md`; handoff Conventions, C2, C3, C3a, C10, C11, slice S2;
specs 04 and 05 (MN-39), 06 (`commitDecision`); `decisions/IN-FORCE.md`; `context/CONTRACTS.md`.
Shared literals and standing assumptions: `FIXTURES.md` (also written here). Each scenario has
`S-nn.inputs.md` (no outcomes) and `S-nn.md` (working, expected outcomes, invariants).
Revision values are given as deltas from values read after the seed (pinned) and, marked "(A)", as exact
numbers under assumptions A1 and A2 of `FIXTURES.md`.

| ID | What it pins |
| --- | --- |
| S-01 | Codec round-trip for eight representative records: absent vs `null` kept apart, nested embedded records, arrays, `Record` maps |
| S-02 | Codec refuses unknown fields (top level, embedded `Verdict`, array element, nested object) with a typed error, not a throw |
| S-03 | `committed` raises each touched bill's email revision by 1; untouched bill not raised; returned revisions chain into the next expectation |
| S-04 | Stale bill expectation answers `email_changed: ['bill']`, `fn` never runs, nothing written; retry succeeds |
| S-05 | Stale account generation answers `email_changed: ['generation']`; generation raise moves no bill/cycle revision; per-account |
| S-06 | Stale stamp sequence answers `email_changed: ['stamp']`; stamp writes raise nothing |
| S-07 | Stale directory version answers `email_changed: ['directory']`; directory writes raise nothing |
| S-08 | Several guards stale at once: every moved guard named once, in choice 13's order, none that did not move |
| S-09 | Same decision ID and digest answers `already_applied` before expectations are looked at; `fn` not run; nothing written |
| S-10 | Same ID with another digest answers `email_changed: ['identity']` (alone, even if the bill is also stale); stored digest unchanged |
| S-11 | C3's identity order (1) repeated ID throws, (2) differing digest, (3) all equal, (4) half-present throws; cases a to h |
| S-12 | A throw inside `fn` (sync, after await, rejected promise) commits nothing, rolls back counters, does not burn the decision identity |
| S-13 | Two concurrent `transact` on different bills never interleave; both commit |
| S-14 | Two concurrent `transact` on one bill: the second answers `email_changed: ['bill']`, its `fn` never runs |
| S-15 | A `read` issued during a suspended committing transaction waits and sees all-or-nothing (C3/C11 reading); never a mix |
| S-16 | A `read` issued during a suspended transaction that then throws sees none of its writes, including those made before the suspension |
| S-17 | Identical writes raise no revision (bill, cycle, attempt); a changed record in the same commit raises only its own bill |
| S-18 | A change on one occurrence raises that occurrence's `cycleRevision` only (CycleState and PaymentAttempt via its allocation) |
| S-19 | `read` leaves every record, revision and ID counter unchanged, concurrent or failing reads included (MN-39) |
| S-20 | C3a: binding sender change raises the bill and every open occurrence of it |
| S-21 | C3a: binding pause and settings (`assumeAutopay`, `rangeIsWholeBill`) raise the bill and every open occurrence |
| S-22 | C3a: binding other fields raise the bill only; `lastMatchedAt` alone raises nothing |
| S-23 | C3a: PaymentAttempt change raises bill, allocated occurrence(s), own `revision`; `firstShownAt` and evidence stripping raise nothing |
| S-24 | C3a: Allocation allocate / reverse / suspend / merge each raise the bill and the allocation's occurrence |
| S-25 | C3a: CycleState guarded fields raise bill and occurrence; `dueDate`, `planRevision`, `planDigest` alone raise nothing |
| S-26 | C3a: PendingManualPayment raises bill and occurrence; asks-only Decision raises bill, no cycle; money-changing Decision bill part only |
| S-27 | C3a: `EmailAccount.homeTimeZone` raises every bill and open occurrence on the account only; `generation` raises nothing |
| S-28 | C3a: evidence-side records, `FreshnessStamp`, `DirectoryVersion` written together raise nothing |
| S-29 | `newId` ids distinct and increasing per kind; a blind put over a stored record throws and writes nothing |

Second-dispatch review: `REVIEW.md` is authoritative. It gives each scenario's status, every edit made to these
files, and the disposition of each open point below (settled by the passages, stated by a choice in
`build/S2-DESIGN-NOTES.md`, or left unpinned). FIXTURES now carries conventions P1 to P4 (read before write;
"with" relative to the stored record; kinds; dumps) and the `Decision` fields of choice 10.

Coverage of S2's Tests list: codec round-trip and unknown-field rejection (S-01, S-02: a representative subset, not
"every record"; `Decision`, `Card`, `DecisionInputs` and the remaining kinds are not covered because the handoff does not
give `DecisionInputs` a field list); `committed` (S-03); stale expectation, one each (S-04..S-07) and together (S-08);
`already_applied` and identity (S-09, S-10, S-11); throw (S-12); concurrency (S-13, S-14); read during suspended
transaction (S-15, S-16); identical write (S-17); one occurrence (S-18); MN-39 (S-19); C3a rows (S-20..S-28).

## Open points (the handoff or specs left these unspecified; scenarios state which reading they use)

- **O-1** Initial `emailRevision` of a bill the store has never written, and whether `{billId, emailRevision: 0}` is accepted for it. Assumed 0 and accepted (A1). Seeds depend on it.
- **O-2** Whether a bill's `emailRevision` rises once per commit or once per changed record when several records of one bill change in one commit. Assumed once per commit (A2); pinned assertions use only single-record-per-bill commits, except seed figures marked "(A)" and S-29 ("rose").
- **O-3** What `committed.emailRevisions` holds: touched bills only, or every expected bill; and what it holds for a commit that changed nothing. Pinned only for touched bills; untouched ones, if listed, equal their stored value.
- **O-4** Who sets `emailRevision`, `cycleRevision` and an attempt's own `revision` (store vs. the writer's put), the initial values on first creation, and whether the identical-write comparison ignores them. Assumed: the store sets them; writers pass values as read; scenarios read values after the seed and assert deltas.
- **O-5** What "open occurrence" means, and what happens when an occurrence has no `CycleState`. Read as: a `CycleState` with no `closedBy`; scenarios give every occurrence a `CycleState`. The closed `occ-B1-3` assertions (unchanged) depend on this reading.
- **O-6** How the store classifies a `Decision` as "changes money, a hold or a closure" versus "only asks", and how it finds that Decision's occurrence (the `owner` shape is not declared). S-26 pins only the asks-only Decision fully and the bill part of the money-changing one.
- **O-7** What "current stamp sequence" and "current directory version" mean (read as the highest stored), and which expectation the first write of a stamp or directory makes (the scenarios give none).
- **O-8** Order and duplication of names in `email_changed.what`, and whether an identity mismatch short-circuits the expectation checks. Scenarios compare as a set, require no duplicates, and read C3's "answers ... then each expectation" as short-circuit (S-10 op 3).
- **O-9** Whether the one queue is FIFO. S-13 and S-14 assume first issued runs first; non-interleaving itself is pinned independently.
- **O-10** What a thrown error inside `transact` or `read` surfaces as (the same error or a wrapper). Pinned: the promise rejects.
- **O-11** The typed error returned by `decode` (name, whether it names the field), whether `encode` also refuses unknown fields, the form `encode` returns, and whether unknown fields inside embedded or nested objects are refused (read as yes, S-02 U3 to U5).
- **O-12** API names: how a record carries its kind, `get`/`list` method and index names, `BillEmailState` access, `RecordKind` values and `idCounters` keys, composite-key records (`ProcessedMessage`, `DkimKeyCache`) identification, and what `get` returns for a missing ID.
- **O-13** Field types the handoff does not declare: `offers.usualRange` values, `statementLabel.meaning`, `FreshnessStamp` and `DirectoryVersion` field types (04 lists names only), `DecisionInputs` and `owner` shapes. Fixtures use plausible literals; where unavoidable the scenario leaves a placeholder.
- **O-14** Conflict: S2's test sentence "a `read` issued while a `transact` is suspended mid-`fn` sees none of its writes" versus C3 ("a read never observes a transaction in progress", every operation through one queue) and C11 ("the read waits in the store queue and sees the committed result"). For a transaction that commits, C3/C11 give "waits, then sees everything"; the S2 sentence gives "sees none". S-15 pins C3/C11 plus the never-a-mix invariant; S-16 (rolled back) satisfies both. The caller should confirm which governs.
- **O-15** `Overlay` raises "the occurrence of its user payment", but an `Overlay` record has no occurrence field and the store cannot reach the host; the cycle effect of an `Overlay` write is not specified enough to pin. No scenario writes an `Overlay`.
- **O-16** Whether bookkeeping-only changes to a `PaymentAttempt` (`firstShownAt`, evidence stripping) also leave its own `revision` alone (read as yes: "raises nothing"), and whether a reversed, suspended or merged allocation still counts as "allocated to" for later attempt changes (not asserted).
- **O-17** Whether a commit may write a record of a bill that is absent from `expected.bills`. Every scenario lists every written bill in `expected.bills`.
- **O-18** C3a gives no row for `EmailAccount` fields other than `homeTimeZone` and `generation` (status, `tokenRef`, `recipientSet`, `historyCursor`, `searchOwedFrom`); not asserted.
- **O-19** Whether a new binding revision is the same record updated in place or a new record (read as in place), and whether resuming a paused binding follows the "pause" row (read as yes, S-21 op 4).
- **O-20** How a raw `MemoryEmailStore` is constructed in the suite (`installationId` source, finalizer hook: assumed no-op, so `planRevision`, `planDigest` and card stamps are not asserted); and whether, within one transaction, only a record's final content is compared with the stored one (read as yes, S-17 op 5).

## Claims kept apart

Everything above is **specified** (handoff and specs) at the sources named; nothing here says what is **built** or **available**.
