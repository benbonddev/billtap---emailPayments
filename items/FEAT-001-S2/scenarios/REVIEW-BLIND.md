# FEAT-001-S2 scenarios: blind review (first dispatch)

Role: scenario-reviewer, blind. Repository `billtap---emailpayments` at `3f09527` (branch `item/FEAT-001-S2`).

**Read:** `CLAUDE.md`; `scenarios/FIXTURES.md`, `scenarios/INDEX.md` (ID list and open points), every
`scenarios/S-*.inputs.md`; handoff `items/FEAT-001/design/08_HANDOFF.md` (Conventions, C2, C3, C3a, C10,
C11, slice S2); specs 04 (whole), 05 (MN-37, MN-39, MN-51, MN-53, SEQ-29, SEQ-38), 06 (Ownership and
Contracts tables), 07 ("How a decision is applied"); `decisions/IN-FORCE.md`; `context/CONTRACTS.md`.
**Not read:** the writer's `S-??.md` expected files, anything under `src/` or `scripts/`, any BillTap
email-payments code or tests.

Everything below is **specified** behavior worked by hand from those passages. Nothing here says what is
**built** or **available**.

## Notation

- `r1, r2, r3`, `cO11 … cO31`, `ra1, ra2` are the values read after SEED-1 (A3). `+k` is a delta from them.
  "(A)" gives the exact number under A1 + A2, where `r1 = r2 = r3 = 1` after the seed.
- "Raised" is read as "+1". The handoff says a revision is "raised" and never says by how much (G7).
  Every "+k" below could also be asserted as "strictly greater than before", which no reading contradicts.
- `committed{B1:x}` lists only the bills a commit changed. Whether `emailRevisions` also lists bills that
  were expected but not changed is O-3. If it does, each such entry equals the stored value.
- "Nothing written" means every record, every revision and `StoreMeta.idCounters` are as before.

## General findings (they cut across scenarios; read these first)

**G1. A blind `put` throws, and many inputs as written put stored records without `get` (high).**
C3 says "`put` of a record whose ID is new to the writer but already stored throws", and S-29 op 2 relies
on that. Many inputs say "`fn` puts `bind-1` with …" or "Put `cs-O11` with …" and never say `fn` first
`get`s the record. Read literally, every such `fn` throws at that `put` and its transaction commits nothing.
Only some inputs say `get` explicitly: S-03, S-04 op 1, S-05 op 2, S-17, S-19 op 7, S-20, S-27 op 1 and
S-29 op 3.

These `fn`s run and are affected: S-04 op 3; S-08 ops 2, 3, 8; S-12 op 1 (`bind-2`, `cs-O11`); S-13
(`bind-1`, `bind-2`); S-14 T1; S-15; S-16; S-18; S-21 to S-26 (every op on a stored record, including
S-24 op 2 on the allocation op 1 created and S-26 op 2); S-27 ops 2 and 3. Under the literal reading,
S-16's `fn` throws before it ever reaches `await gate`, so S-16 never tests a read during a suspended
transaction.

**Reading taken:** "puts X with …" for a stored X means `get(X)` and then `put` of that record with the
named change. S-29 op 2 is the one deliberate blind put. FIXTURES should state this convention.

**G2. "with" must be relative to the stored record, not to the fixture literal (high).**
Only S-22 says this ("relative to the stored record"), and S-21 op 2 and S-25 op 3 hint at it. The
fixture-relative reading changes several outcomes:

- S-23 op 4 would revert `amountCents` and `linkedPaymentId`, and so raise B1, `occ-B1-1` and `ra1`.
- S-25 op 3 would drop `expected` and `holdEndsAt`, and so raise B1 and `occ-B1-1`.
- S-27 op 2 would revert `homeTimeZone` to `America/New_York`, and so raise B1, B2 and three occurrences
  in a commit whose `expected.bills` is `[]` (O-17).

**Reading taken:** relative to the stored record. FIXTURES should state it once for all scenarios.

**G3. A `Decision` names no bill, so the bill part of every Decision write cannot be worked (high).**
C3a says "'Bill' is the record's `billId`", and C3 says "every bill-scoped record names its `billId`". C2's
`Decision` has no `billId`. Its only possible route to a bill is `owner?`, whose shape is undeclared
(O-6). The `dec-N` fixture has no `owner`, and its `subject.observationId` (`obs-N`) is never stored in
those scenarios.

The handoff therefore gives no way to say which bill a `dec-N` write raises. It may raise none, or the
store may throw because a bill-scoped record names no bill. This goes beyond O-6, which covers only the
occurrence and the money/asks classification. The affected outcomes are:

- B1 after S-09 op 1, S-10 ops 1 and 4, S-11 op 1 and case h;
- S-26 op 3 (pinned by the writer as "raises bill") and op 4.

S-12 op 4 is not affected, because its `pa-3` write raises B1 anyway. S-09 to S-11 read the value instead
of pinning it, so their results do not depend on G3.

G3 also weakens S-10 op 3. "Identity differs **and** the bill is stale" holds only if op 1 moved B1. If a
Decision raises nothing, `r1 == r1a` and op 3 does not test the precedence it claims to. **Suggestion:**
op 1's `fn` also puts `bind-1` with `consecutiveMisses:1`, so B1 is certain to move.

**G4. Some literals do not match C2's record shapes.**
C2: "Every record has `id` … except where a key is named."

- S-28's `EmailFingerprint { id:'ef-1', keyedDigest:'kd-1', … }` carries an `id`. `keyedDigest` is that
  record's named key, so `id` is an unknown field under C2's codec rule (medium). It is refused if the store
  validates through the codec, and stored silently if it does not; C2 does not say whether `put` validates.
  **Suggestion:** drop `id`.
- S-01 R8 `StoreMeta` has no `id`. `StoreMeta` names no key and is "store-level", so C2 does not settle
  whether it has one. A codec that requires `id` refuses R8 (low).
- `CycleState` (key `occurrence`) and `PendingManualPayment` (key `operationId`) have no `id` in the
  fixtures. That is consistent with C2.

**G5. `CycleState.minimumDue` is in no C3a row.** C3a lists the guarded `CycleState` fields as expected,
settled, closure, balance assertion, holds, displacement and redaction, and the bookkeeping ones as
`dueDate`, `planRevision` and `planDigest`. `minimumDue` is in neither row; neither is `backupReminderAt`,
unless "holds" covers it. S-25 op 7 depends on this.

**Reading taken:** `minimumDue` is guarded. It is a money fact that feeds the expected basis
`minimum_due`. Not settled.

**G6. A2 must also cover `cycleRevision`.** One commit can change several records of one occurrence. The
seed does, and so does S-29 op 1 (a new `pa-3` allocated to `occ-B1-2` and its new allocation). C3a does
not say whether the occurrence rises once or once per record. A2 speaks only of `emailRevision`. S-29 reads
`cO11` only, so nothing pinned depends on this today.

**G7. "+1" is itself an assumption.** See Notation. It is low risk, but no passage states it.

**G8. S-25 op 4 makes a write the contract forbids.** C3 says: "Nothing else [but the finalizer] writes
`planRevision`, `planDigest` or card stamps." Op 4 is the scenario's `fn` putting `planRevision:1` and
`planDigest:'pd-1'`. The C3a row ("no / no") is about the finalizer's own writes, and it still implies that
a change to these fields alone raises nothing. The stored values after op 4 are unspecified (the store may
keep, overwrite or refuse them).

**Reading taken:** nothing raised; stored values not asserted.

**G9. The harness must prove the transaction is suspended before issuing the second operation.**
S-13 and S-14 log `t1:start`; S-15 and S-16 log nothing. If T2 or R1 is issued after T is issued but before
T's `fn` has started, which operation runs first depends on FIFO (O-9). If T2 or R1 is issued only after
the log shows T's `fn` running, C3's "one queue" alone settles that it waits.

**Suggestion:** in each of these scenarios, await a `started` signal pushed by T's `fn` before issuing T2
or R1. With that, the FIFO assumption is no longer needed for the pinned results.

**G10. Minor semantic oddities that do not change store outcomes.** All are harmless at the store layer.

- S-01 R3 gives a `biller` binding a `payeeName`; 04 says that field is for processor and payer bindings.
- S-05 op 4 writes `pc-2` with `generation:3` under connection generation 4.
- S-23 op 3 fails `pa-2` and leaves `al-2` live; 04 says a failed attempt's allocation is reversed.
- S-25 op 6 marks `occ-B2-1` displaced with no allocation to suspend.

## Scenarios worked

### S-01 Codec round-trip

Each R1 to R8 is valid against C2 (types, required fields, optionals):

- R1: all optionals absent.
- R2: `sendAsRefreshedAt`, `historyCursor` and `searchOwedFrom` are optional instants or strings.
- R3: every required binding field is present. Value types not declared by C2 are left open: `role:'receipt'`,
  `statementLabel.meaning`, `offers.usualRange:'unoffered'` (O-13).
- R4: the embedded `Verdict` has `decidingSignature` and `keySource`; `copyKeys.messageId` is absent.
- R5: `eventKey` `'0:statement'` matches `${eventIndex}:${kind}`.
- R6: `decisionId:null` twice.
- R7: `decisionId:null`; no `result`.
- R8: subject to the `id` question in G4.

**Expected:** for each `n`, `decode(encode(Rn))` returns success with a value deep-equal to Rn and the same
key set (no key with value `undefined`; `null` stays `null`), and `encode(decode(encode(Rn)))` equals
`encode(Rn)`. The form of `e` is O-11. Comparing key sets is how the "absent vs `null`" claim is tested.

**Settled?** Round-trip and typed error: yes (C2 "Schema version 1"). Encode form: no.

### S-02 Unknown-field rejection

**Expected:**

- `decode(U1)` to `decode(U8)` each **return** a typed error and none throws (C2 "returns a typed error";
  Conventions "Results, not throws").
- U8 fails for both reasons, an unknown `generations` and a missing `generation`. A test should accept
  either reason.
- `decode(U9)` returns success, equal to R1.
- `decode(U1 minus extraField)` returns success, equal to R1. This proves the error came from the field and
  left no state behind.

**Settled?**

- Top-level U1, U2, U6, U7, U8: yes.
- U3, inside the embedded `Verdict`: yes. C2 lists `Verdict` as a record type, and "every record type has a
  codec that rejects unknown fields".
- U4 and U5, inside an array element and a nested value object: not stated in so many words. The strict
  reading is the only one under which the rule protects the schema, and 04 "every user command accepts a
  fixed list of fields and rejects any other" points the same way. I agree with the writer's reading.
- Whether `encode` refuses unknown fields: not settled (O-11).

### S-03 `committed` raises each touched bill

| Op | Expectation check | Writes / raises | Result |
| --- | --- | --- | --- |
| 1 | B1 = r1, B2 = r2, B3 = r3: all fresh | `bind-1.consecutiveMisses` 0→1 (row "other fields": bill yes, cycle no); `bind-2` 0→2 (same) | `committed{B1:r1+1, B2:r2+1}` (A: 2, 2) |
| 2 | B1 = r1+1, B2 = r2+1, B3 = r3: all fresh | `bind-1.statementSeen` false→true (other fields) | `committed{B1:r1+2}` (A: 3) |
| 3 | read | none | B1 r1+2, B2 r2+1, B3 r3 (A: 3, 2, 1); every `cycleRevision` as after the seed |

Records after op 3: `bind-1 {consecutiveMisses:1, statementSeen:true}`, `bind-2 {consecutiveMisses:2}`;
everything else as seeded.

**Dependency:** op 2 chains through `res1.emailRevisions.B2`. That works under either reading of O-3,
because B2 was touched.

### S-04 Stale bill expectation

| Op | Check | Writes / raises | Result |
| --- | --- | --- | --- |
| 1 | B1 = r1: fresh | `bind-1.consecutiveMisses` →1; B1 +1 | `committed{B1:r1+1}` |
| 2 | B1 = r1, stored r1+1: stale | `fn2` not run (`ran2 = 0`); nothing written | `email_changed{what:['bill']}` |
| 3 | B1 = r1+1: fresh | `fn2` runs (`ran2 = 1`); `bind-1.consecutiveMisses` 1→5; B1 +1 | `committed{B1:r1+2}` |
| 4 | read | none | `bind-1.consecutiveMisses = 5`; B1 r1+2 (A: 3) |

**G1 matters here.** `fn2` puts `bind-1` without `get`. Read literally, op 3 rejects (blind put), and op 4
then reads `consecutiveMisses = 1`, B1 r1+1. Op 2 is unaffected because `fn2` never runs.

### S-05 Stale generation

| Op | Check | Writes / raises | Result |
| --- | --- | --- | --- |
| 1 | `acc-1` generation 3 = 3 | `pc-1` (raises nothing) | `committed{}` |
| 2 | 3 = 3 | `acc-1.generation` 3→4 (row: no, no) | `committed{}` |
| 3 | 3 ≠ 4 | `fn` not run (`ran = 0`); `pc-2` absent | `email_changed{what:['generation']}` |
| 4 | 4 = 4 | `pc-2` | `committed{}` |
| 5 | `acc-2` generation 1 = 1 | `pc-3` | `committed{}` |
| 6 | read | none | r1, r2, r3 and every cycle revision equal to the seed values |

Records after: `acc-1.generation = 4`, `acc-2.generation = 1`, and `pc-1`, `pc-2`, `pc-3` present.
`committed{}` is the same under both readings of O-3, because no bill is expected.

**Settled?** Yes, given that "generation expectation" compares with `EmailAccount.generation` of the named
account. The per-account claim (op 5) follows from `account` naming one `accountId`.

### S-06 Stale stamp

| Op | Check | Writes | Result |
| --- | --- | --- | --- |
| 1 | no stamp expectation | `fs-1` (sequence 7) | `committed{}` |
| 2 | 6 vs current 7 | none; `ran = 0` | `email_changed{what:['stamp']}` |
| 3 | 7 = 7 | `pc-1` | `committed{}` |
| 4 | 7 = 7 | `fs-2` (sequence 8); `fs-1` is still stored, since `fn` removed nothing | `committed{}` |
| 5 | 7 vs current 8 | none; `ran = 0`; `pc-2` absent | `email_changed{what:['stamp']}` |
| 6 | 8 = 8 | `pc-2` | `committed{}` |
| 7 | read | none | every bill and cycle revision equal to the seed values |

**O-7:** "current" could mean the highest stored sequence or the most recently written one. Here both are
`fs-2` = 8, so the scenario holds under either reading. The meaning of a stamp expectation when no stamp is
stored is not exercised.

### S-07 Stale directory

The same shape as S-06, with versions 5 and 6:

- Op 2 (expects 4) answers `email_changed{what:['directory']}` and does not run `fn`.
- Ops 3, 4 and 6 commit.
- Op 5 (expects 5 after `dv-2` is stored) answers `email_changed{what:['directory']}` and does not run `fn`.
- Revisions do not move.

"Current" is 6 under "highest", "newest complete" (04 "startup loads the newest complete version"; `dv-2`
is complete) and "latest written" alike.

### S-08 Several guards stale

The state after ops 1 to 5:

- Op 1 stores `fs-1` and `dv-1`.
- Op 2: B1 r1+1 (A: 2).
- Op 3: `acc-1.generation = 4`.
- Op 4: stamp 8.
- Op 5: directory 6.

All of ops 1 to 5 commit; G1 applies to the `bind-1` and `acc-1` puts.

| Op | Stale guards | Result |
| --- | --- | --- |
| 6 (a) | B1 (r1 vs r1+1), generation (3 vs 4), stamp (7 vs 8), directory (5 vs 6); B2 is fresh | `email_changed`, `what` as a set = {bill, generation, stamp, directory}; `ran = 0` |
| 7 (b) | stamp, directory | `what` = {stamp, directory}; `ran = 0` |
| 8 | B2 fresh | `bind-2.consecutiveMisses` →1; `committed{B2:r2+1}` |
| 9 (c) | B1 and B2 both stale | `what` = {bill}; `ran = 0` |

`pc-1` is never written. The final state is B1 r1+1, B2 r2+1.

**Settled? Partly.**

- C3 says "then each expectation", and `what` is an array, but C3 never says that every stale guard is named
  rather than the first found. Variants (a) and (b) depend on the "name all" reading. That reading fits the
  array type and S2's "naming what moved", but it is a reading.
- C3 does not say whether two stale bills give `['bill','bill']`. Variant (c)'s "no duplicates" is an
  assumption beyond the passage. I would assert set equality and leave duplicates unasserted, or record a
  ruling for them.

### S-09 `already_applied` before expectations

| Op | Identity check | Expectation | Result |
| --- | --- | --- | --- |
| 1 | `dec-1` absent: none apply | B1 = r1: fresh | `committed`; `dec-1` stored with digest `g1`; B1 r1+δ (δ ∈ {0,1}, G3) |
| 2 | `dec-1` present, equal digest: (3) | not checked | `already_applied`; `ran2 = 0`; nothing written (`bind-1.consecutiveMisses` stays 0) |
| 3 | the same | not checked | `already_applied`; `ran3 = 0` |
| 4 | read | | `dec-1` exactly as put in op 1; `bind-1.consecutiveMisses = 0`; B1 equal to its value after op 1; every cycle revision as after the seed (an asks-only Decision raises no cycle) |

**Settled:** yes, for the result. C3 checks identities first and step (3) "answers"; 04 "Repeat delivery".
Op 2 gives `already_applied` whether or not r1 went stale, so it does not depend on G3.

### S-10 Same ID, another digest

| Op | Identity | Expectation | Result |
| --- | --- | --- | --- |
| 1 | `dec-1` absent | fresh | `committed`; `dec-1` (g1); `r1a` = B1 after |
| 2 | `dec-1` present with g1 ≠ `g-other`: (2) | not checked | `email_changed{what:['identity']}`; `ran = 0` |
| 3 | the same: (2) | not checked | `email_changed{what:['identity']}`, `identity` alone; `ran = 0` |
| 4 | `dec-2` absent | B1 = r1a: fresh (ops 2 and 3 wrote nothing) | `committed`; `dec-2` (g1) stored |
| 5 | read | | `dec-1.contentDigest = 'g1'` (unchanged); `dec-2.contentDigest = 'g1'`; `bind-1.consecutiveMisses = 0`; B1 = r1a+δ (G3) |

**Settled:** that `identity` is named alone in op 3, yes, because C3 step (2) "answers" before "then each
expectation". But op 3's premise that the bill is also stale holds only if op 1 moved B1, which is
undecided under G3. See the suggestion there.

### S-11 C3's identity order

The state after op 1: `dec-1` (g1) and `dec-3` (g3) stored, `dec-2` absent; `r1a` read.

| Case | Ids | First rule that applies | Result | `ran` |
| --- | --- | --- | --- | --- |
| a | dec-1 g1 twice | (1) repeated | throws (rejects) | 0 |
| b | dec-2 g2 twice | (1) | throws | 0 |
| c | dec-1 g1, dec-3 g3 | (3) all present, equal | `already_applied` | 0 |
| d | dec-1 g1, dec-2 g2 | (4) one present equal, one absent | throws | 0 |
| e | dec-1 gX, dec-2 g2 | (2) dec-1 differs | `email_changed{['identity']}` | 0 |
| f | dec-1 g1, dec-3 gY | (2) dec-3 differs | `email_changed{['identity']}` | 0 |
| g | dec-1 gX twice | (1) comes before (2) | throws | 0 |
| h | dec-2 g2 | none present; B1 = r1a fresh | `committed`; `dec-2` stored | runs once (its own `fn`) |
| d again | dec-1 g1, dec-2 g2 | (3) both present, equal | `already_applied` | 0 |

Op 4 reads:

- After cases a to g: `bind-1.consecutiveMisses = 0`, `dec-2` absent, B1 = r1a.
- After h: `dec-2` present (g2), B1 = r1a+δ (G3).
- After d again: unchanged from h.

**Settled:** yes. C3's numbered order fixes every case. Each "throw" surfaces as a rejected promise (O-10).

### S-12 A throw commits nothing

- **Op 1:** expectations fresh and `dec-5` absent, so `fn` runs and then throws after a macrotask. `transact`
  rejects (O-10). Op 2 reads D1 = D0: no `pa-3`, no allocation, `bind-2.consecutiveMisses = 0`,
  `cs-O11.expected` absent, no `dec-5`; B1 = r1, B2 = r2; every cycle revision and `ra1` unchanged;
  `idCounters` unchanged.
- **Op 3:** each variant rejects. After each, the dump is still D0, including `idCounters`.
- **Op 4:** expectations still fresh, and `dec-5` absent ("not burned"), so `fn` runs.
  - It writes `pa-3` with `id = id1b`: a new attempt with no allocation, so B1 +1, no occurrence, and an
    initial own revision (O-4). It also writes `dec-5` (G3).
  - Result: `committed{B1:r1+1}` (A: 2). B2 is not written, so if listed it is r2.
  - **`id1b === id1`.** The `newId` increments of ops 1 and 3 were inside rolled-back transactions; C3:
    "allocates … from `StoreMeta.idCounters` inside the transaction … nothing on any throw".
- **Op 5:** D0 plus `pa-3@id1b` and `dec-5`, with B1 r1+1, `idCounters.PaymentAttempt` +1 relative to D0,
  `idCounters.Allocation` unchanged, every cycle revision unchanged, and `ra1` unchanged.

**G1 matters here.** In op 1 a blind `put bind-2` throws before `boom`. The observable outcome is the same
(rejection, nothing written), but the error is not `'boom'`.

### S-13 Concurrent transactions, different bills

Take `logA` only after T1 has logged `t1:start`. Then:

- `logA = ['t1:start']`: T2 waits in the one queue.
- `logB = ['t1:start','t1:mid','t1:end','t2:start','t2:end']`.
- `res1 = committed{B1:r1+1}`; `res2 = committed{B2:r2+1}`. T2's expectation is checked when T2 reaches
  the head of the queue, and is still fresh.
- Op 5 reads: `bind-1.consecutiveMisses = 1`, `bind-2.consecutiveMisses = 1`, `pc-1` present; B1 r1+1,
  B2 r2+1.

**Settled:** yes, by C3 "one queue", provided T2 is issued after `t1:start` (G9). FIFO (O-9) is then not
needed.

### S-14 Concurrent transactions, one bill

- `logA = ['t1:start']`.
- T1 commits (`res1 = committed{B1:r1+1}`).
- T2 then checks B1 = r1 against r1+1 and answers `res2 = email_changed{what:['bill']}`. `t2:start` never
  appears; the final log is `['t1:start','t1:end']`.
- Read: `bind-1.consecutiveMisses = 1`, B1 r1+1.

**Settled:** that the check is made at the head of the queue rather than at issue time, yes. 06
`commitDecision` says "no write lands between its revision check and its commit", and C3 runs the checks
inside the queued operation.

### S-15 Read during a suspended transaction that commits

- R0 = {`consecutiveMisses` 0, 0; B1 r1; B2 r2}.
- After 10 turns, R1 has **not** settled.
- After the gate: T = `committed{B1:r1+1, B2:r2+1}`. R1 = {1, 1, r1+1, r2+1}, one snapshot. R2 is the same.
- No result anywhere shows {1, 0} or a raised B1 with an unraised B2.

**O-14:** this is a real conflict, and C3/C11 govern. C3 says "every store operation, read included, runs
through one queue". C11's row (`read` | `transact` in progress) says "the read waits in the store queue and
sees the committed result". The handoff calls its contracts the module's "binding interface". S2's test
sentence, "sees none of its writes", is true only of in-progress writes. Read literally for a transaction
that then commits, it contradicts both contract passages. I take the C3/C11 reading. I think the handoff
does settle the conflict in C3/C11's favour, but a coordinator note or ruling should say so, because the
S2 test line will be quoted.

### S-16 Read during a suspended transaction that throws

- After 10 turns, R1 and R1b have not settled.
- After the gate: T rejects.
- R1 = R1b = {`bind-1.consecutiveMisses` 0, `bind-2.consecutiveMisses` 0, `cs-O11.expected` absent, B1 r1,
  B2 r2, `cO11` unchanged}. R2 is the same.

**Settled:** yes, under both readings of O-14. But G1 matters: under a literal blind put, `fn` throws before
`await gate`, T rejects at once, and R1 and R1b settle within the 10 turns. G9 applies too.

### S-17 Identical writes

| Op | Check | Writes | Raises | Result |
| --- | --- | --- | --- | --- |
| 1 | B1 = r1 fresh | six identical puts, all dropped | none | `committed` (`emailRevisions` empty, or `{B1:r1}` under O-3) |
| 2 | read | | | D1 = D0; every revision unchanged |
| 3 | B1 = r1, B2 = r2: fresh | `pa-1` and `cs-O11` identical (dropped); `bind-2.consecutiveMisses` 0→1 | B2 +1 only | `committed{B2:r2+1}` |
| 4 | read | | | B1 r1, B2 r2+1, B3 r3; `cO11 … cO31`, `ra1`, `ra2` unchanged |
| 5 | B1 = r1 fresh | `bind-1` put twice; the final content equals the stored content, so it is dropped | none | `committed` (nothing raised) |
| 6 | read | | | D5 = D0 except `bind-2.consecutiveMisses = 1` and B2 r2+1 |

**Settled? Mostly.** That op 5 compares final content is settled by C3's order: "runs `fn` … Then it
compares each written record with its stored content". The comparison happens after `fn`, so it sees the
last put (O-20's second half). Whether store-set revision fields take part in the comparison is O-4; it does
not change any result here, because the copies carry the read values.

### S-18 One occurrence only

| After op | B1 | cO11 | cO12 | cO13, cO21, cO31 | ra1 | ra2 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 (`cs-O11.expected`) | r1+1 | +1 | 0 | 0 | 0 | 0 |
| 2 (`pa-2` amount 3000; allocated by `al-2` to `occ-B1-2`) | r1+2 | +1 | +1 | 0 | 0 | +1 |
| 3 (`pa-1` amount 8000; allocated by `al-1` to `occ-B1-1`) | r1+3 | +2 | +1 | 0 | +1 | +1 |

In (A), B1 is 2, 3, 4. No live allocation exceeds its attempt (2500 ≤ 3000; 7500 ≤ 8000). **Settled:** yes
(C3a `CycleState` and `PaymentAttempt` rows).

### S-19 `read` never writes (MN-39)

- D1 = D0 in every record, every `BillEmailState`, every `cycleRevision` and `idCounters`.
- Op 4 rejects, and leaves the store untouched.
- Op 5 returns the missing-record answer (shape O-12) and writes nothing.
- Op 7 with B1 = r1 is **fresh**, which is the proof that no read moved the revision: `committed{B1:r1+1}`.

**Settled:** yes (C3 "`read` never writes"; MN-39; 04 "Reads write nothing").

### S-20 Binding sender change

- B1 r1+1 (A: 2).
- `cO11` +1 and `cO12` +1: every open occurrence of B1.
- `cO13` unchanged (closed, O-5). `cO21`, `cO31`, r2, r3, `ra1` and `ra2` unchanged.
- `bind-1` reads `revision:2`, `senderDomain:'electric.example'`, `signingDomains:['electric.example']`,
  with the same `id`.

**Settled:** for the revisions, yes, given O-5's reading of "open". Whether a writer or the store sets the
binding `revision` is not stated. The writer sets it here (O-19).

### S-21 Pause and settings

After op k (k = 1..4): B1 r1+k; `cO11` +k and `cO12` +k; `cO13`, `cO21`, `cO31`, r2 and r3 unchanged.
`bind-1` ends as `status:'active'`, `assumeAutopay:true`, `rangeIsWholeBill:true`.

**Op 4 (resume)** is not named by C3a row 1, which says "pause". The `emailRevision` part is settled by 06
`commitDecision` ("raised by any sender change, pause, setting change or user action on the bill"). The
cycle part rests on reading a `status` change as the "pause" row, since `status` is not among the "other
fields" either. I agree with O-19's reading.

### S-22 Binding other fields; `lastMatchedAt`

| After op | Change | B1 | Cycles |
| --- | --- | --- | --- |
| 1 | offers | r1+1 | unchanged |
| 2 | misses →1 | r1+2 | unchanged |
| 3 | `statementSeen` | r1+3 | unchanged |
| 4 | probation | r1+4 | unchanged |
| 5 | `demotedCyclesLeft` 2 | r1+5 | unchanged |
| 6 | `lastMatchedAt` only | r1+5 | unchanged; **the field is stored** (`'2026-12-05T10:00:00.000Z'`) |
| 7 | `lastMatchedAt` + misses 1→0 | r1+6 | unchanged; `bind-1.lastMatchedAt = '…11:00:00.000Z'`, `consecutiveMisses = 0` |

In (A), B1 is 2 to 6, 6, 7. **Settled:** yes. "Raises nothing" in C3a is not "identical write dropped", so
op 6 writes the field and raises nothing.

### S-23 PaymentAttempt rows

Op 0b writes `pa-3`, a new attempt with no allocation: B1 +1, so `rb1` = r1+1 (A: 2). `ra3` is its initial
revision (O-4).

| After op | Change | B1 | cO11 | cO12 | ra1 | ra2 | ra3 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `pa-1` amount | rb1+1 | +1 | 0 | +1 | 0 | 0 |
| 2 | `pa-1.linkedPaymentId` | rb1+2 | +2 | 0 | +2 | 0 | 0 |
| 3 | `pa-2` failed, `endedOn` ("dates") | rb1+3 | +2 | +1 | +2 | +1 | 0 |
| 4 | `pa-1.firstShownAt` | rb1+3 | +2 | +1 | +2 | +1 | 0 |
| 5 | `pa-1.evidenceIds` → [] | rb1+3 | +2 | +1 | +2 | +1 | 0 |
| 6 | `pa-3` amount (no allocation) | rb1+4 | +2 | +1 | +2 | +1 | +1 |

`cO13`, `cO21` and `cO31` stay unchanged throughout. Ops 4 and 5 store their field changes.

**O-16, first half, is settled by more than C3a.** C11's `markShown` row says "Undo applies: `markShown`
raises no revision". C3's stamp table says a `payment_row` (Undo) card compares "the attempt's `revision`
only". If `firstShownAt` raised the attempt's revision, the Undo minted before it would go stale, which C11
forbids. For evidence stripping, the C3a row's "no | no" and the fact that "also raises the attempt's own
`revision`" is a note on the main row only support the same reading, but less directly.

### S-24 Allocation rows

`rb1` is read after 0b.

| After op | Change | B1 | cO11 | cO12 |
| --- | --- | --- | --- | --- |
| 1 | allocate (new allocation, `newId`) → `occ-B1-2` | rb1+1 | 0 | +1 |
| 2 | reverse it (`reversedAt`; G1: `get` the id from op 1 first) | rb1+2 | 0 | +2 |
| 3 | suspend `al-1` | rb1+3 | +1 | +2 |
| 4 | merge `al-2` | rb1+4 | +1 | +3 |

Other cycles, `ra1`, `ra2` and `ra3` are unchanged; the Allocation row names no attempt revision.
**Settled:** yes.

### S-25 CycleState rows

| After op | Change | Bill | Occurrence |
| --- | --- | --- | --- |
| 1 | `cs-O11.expected` | B1 r1+1 | cO11 +1 |
| 2 | `holdEndsAt` ("holds") | B1 r1+2 | cO11 +2 |
| 3 | `dueDate` only | B1 r1+2 | cO11 +2; `dueDate` `'2026-12-11'` stored |
| 4 | `planRevision`/`planDigest` only (G8) | B1 r1+2 | cO11 +2 |
| 5 | `cs-O12.closedBy` | B1 r1+3 | cO12 +1 (`occ-B1-2` now closed) |
| 6 | `cs-O21.displacedAt` | B2 r2+1 | cO21 +1 |
| 7 | `dueDate` + `minimumDue` | B1 r1+4 | cO11 +3 |

`cO13` and `cO31` are unchanged, and so is B3. **Op 7 depends on G5:** under a bookkeeping reading of
`minimumDue`, B1 stays r1+3 and cO11 +2. Op 3 depends on G2.

### S-26 PendingManualPayment and Decision rows

| After op | Change | B1 | cO11 | Other cycles |
| --- | --- | --- | --- | --- |
| 1 | new PMP on `occ-B1-1` | r1+1 | +1 | unchanged |
| 2 | PMP `state` → `recorded`, `result` set | r1+2 | +2 | unchanged |
| 3 | `dec-1` (asks only) | **cannot be worked (G3)**; r1+3 if the Decision is somehow tied to B1 | +2 (asks-only: no cycle) | unchanged |
| 4 | `dec-2` (`auto`/`applied`) | **cannot be worked (G3)** | unknown: neither which occurrence nor the money/asks classification is defined (O-6) | — |

Both decision commits answer `committed`, because their identities are absent and expectations fresh.
**Suggestion:** park ops 3 and 4 until a ruling says how a `Decision` names its bill and occurrence, or add
`owner` literals in that ruling's shape.

### S-27 EmailAccount rows

| After op | B1 | B2 | B3 | cO11 | cO12 | cO21 | cO31 | cO13 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 (`acc-1` zone LA) | r1+1 | r2+1 | r3 | +1 | +1 | +1 | 0 | 0 |
| 2 (`acc-1` generation 4) | r1+1 | r2+1 | r3 | +1 | +1 | +1 | 0 | 0 |
| 3 (`acc-2` zone Denver) | r1+1 | r2+1 | r3+1 | +1 | +1 | +1 | +1 | 0 |

- Op 1: `committed{B1:r1+1, B2:r2+1}`.
- Op 2: `committed{}`; `acc-1.generation = 4`, `homeTimeZone` still `America/Los_Angeles`.
- Op 3: `committed{B3:r3+1}`.

"Every bill on the account" is read as the bills whose binding names that `accountId`. Op 2 depends on G2;
G1 applies to ops 2 and 3.

### S-28 Records that raise nothing

- One commit, `committed` (`emailRevisions` empty, or `{B1:r1}` under O-3).
- r1, r2 and r3, every cycle revision, `ra1` and `ra2` are unchanged.
- All eight records are present, as put.
- **G4:** `EmailFingerprint` carries an `id` that C2 does not give that record. It is refused if `put`
  validates through the codec.

The other literals fit C2:

- `Observation` and its `Verdict` (no `decidingSignature`, which is allowed);
- `Claim`;
- `ReadLogEntry`;
- `CompletedCheck` (`clockSkewMs`, as C2 spells it);
- `pc-1`, `fs-1` and `dv-1` (04's fields plus `closuresAdded` and `closuresRemoved`).

### S-29 `newId` and the blind put

**Op 1** returns `committed`.

- `a` and `b` are distinct, and `a`'s counter is less than `b`'s.
- `c` is an Allocation ID from its own counter. Each has the form `${installationId}:${kind}:${n}`. Compare
  counters as numbers, not strings (`…:9` > `…:10` as strings); the `kind` spelling is O-12.
- `b` is consumed but unused.
- B1 rose (+1 under A2). `cO12` rose: the new allocation, and `pa-3` allocated to it (the count is G6).

**Op 2:** a blind `put pa-1` throws; `transact` rejects; nothing written.

**Op 3:** `committed`. B1 +1, `cO11` +1 (through `al-1`), `ra1` +1.

**Op 4:** `pa-1.amountCents` = 7500 after ops 1 and 2, and 9999 after op 3.

**Settled:** yes (C3 `newId` and blind-put sentence; C2 ID format), apart from O-12.

## The open points: my view of each

| Point | Does the handoff or specs settle it? | Reading I took |
| --- | --- | --- |
| O-1 | No. `BillEmailState` has no initial value, and the seed needs O-1 or O-17 | 0, accepted (as A1) |
| O-2 | No. "The revisions in C3a are raised" fits once per commit but does not say it. Extend it to `cycleRevision` (G6) | once per commit |
| O-3 | No | touched bills pinned; others, if present, equal stored |
| O-4 | Partly. That the **store** raises revisions is settled by C3 ("the revisions in C3a are raised" inside `transact`) and C2 (`PaymentAttempt.revision` "raised by any change"). Initial values and comparison treatment are not | as A3 |
| O-5 | No. The store cannot ask the host (C3 "No store callback awaits the host"), so a `CycleState` without `closedBy` is the only information it has; displaced or redacted states are undefined | as the writer |
| O-6 | No, and it is wider than stated: a `Decision` names no bill at all (G3) | unworkable; see S-26 |
| O-7 | No, but S-06, S-07 and S-08 hold under every reading I could form | highest = latest |
| O-8 | Order and duplicates: no. Identity short-circuit: **yes** (C3 step (2) "answers"). Naming all stale expectations rather than the first: no (S-08) | set; collect all |
| O-9 | No, but not needed if G9's harness change is made | not needed |
| O-10 | No; "rejects" is the safe assertion | rejects |
| O-11 | Decode returns rather than throws: **yes** (C2, Conventions). Name, `encode` behavior: no. Nested: yes for `Verdict`, by reading for the rest | as the writer |
| O-12 | No | — |
| O-13 | No | — |
| O-14 | **Yes, in my view.** C3 and C11 are the contracts and agree with each other; S2's sentence holds only for in-progress writes. Worth a recorded note | C3/C11 |
| O-15 | No; agree that no scenario should write an `Overlay` | — |
| O-16 | First half (`firstShownAt` leaves the attempt's `revision`): **yes**, by C11's `markShown` row with C3's `payment_row` stamp. Evidence stripping and "allocated to" after reverse, suspend or merge: no | as the writer |
| O-17 | No | every written bill listed |
| O-18 | No | — |
| O-19 | In place: no. Resume: the bill part, yes (06 "user action on the bill"); the cycle part, by reading | as the writer |
| O-20 | Constructor: no. Final-content comparison: **yes** (C3 "runs `fn` … Then it compares") | as the writer |

## Asks for the writer and the coordinator, in order of weight

1. State G1 and G2 in FIXTURES: `get` before every put of a stored record, except S-29 op 2; "with" is
   relative to the stored record.
2. Resolve G3 before pinning any Decision's bill effect: S-26 ops 3 and 4, and the δ in S-09 to S-11. Make
   S-10 op 1 also move B1.
3. Drop `id` from S-28's `EmailFingerprint` (G4).
4. S-13, S-15, S-16: issue the second operation only after T's `fn` signals it has started (G9).
5. S-08: assert `what` as a set; either drop the "no duplicates" requirement or rule on it.
6. Record O-14 as resolved in favour of C3/C11, or ask the coordinator to.
7. S-25 op 7: mark the `minimumDue` reading (G5). Op 4: note that it writes fields C3 reserves to the
   finalizer (G8).
