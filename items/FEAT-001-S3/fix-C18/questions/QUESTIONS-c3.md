# Questions for the designer: change set, round 3

Preset: change. Missions cover the entries `CHANGE.md` marks new this round: C3, C5, C6, C7, C8, C9, C10, and the
premise C2 newly names. C1 and C4 are marked carried with no new content; per the preset they get no missions this
round. For C2, only its newly named premise gets missions; its other directions were set in an earlier round.

## Map: entry → direction → missions

### C2 (carried; newly named premise only)
- **Relies on** (`reversedAt`/`mergedAt` written from injected time; instants one store receives never run
  backwards; canonical instants so text order is time order; allocation ids unique): M03, M04.
- **Depends on, competes with, through time, newly possible**: carried from an earlier round; the entry's behavior
  is unchanged this round, only its premise is named.

### C3 (canonical order of state and input; readers state preference)
- **Relies on**: canonical serialization `stableStringify` → M02; key fields exist, are typed and comparable as text
  → M01, M03; overlays of one payment agree → M06; provisional ids `@N:M` and stored ids compare as text, same in a
  call and its replay → M05.
- **Depends on it**: every order-sensitive reader → M08; `amountOf`/`anyAmount` callers to the card → M10; stored
  contexts and `replay` → M11; consumers of returned arrays' order → M12.
- **Competes with**: other deciders of order (existing sorts, (`effectiveDate`, `id`) orderings, kind rank) → M08,
  M09; overlay combination rules → M06.
- **Through time**: where state is canonicalized relative to `applyChanges` and stored contexts → M07; stored
  contexts written with supply order, fixtures, replay promises → M11.
- **Newly possible**: `failed` and `returned` in one interpretation decided by date → M09; a minimum-due card target
  given both statement balance and amount due → M10; contexts holding reordered arrays → M11, M12.

### C5 (receipt tied to failures: every fitting failure considered)
- **Relies on**: `PaymentAttempt.endedOn`; reported failure claim `effectiveDate` → M14.
- **Depends on it**: resolution consumers for several attempts, attempts with reported failures, and each relation
  → M15.
- **Competes with**: the other tests in `resolveReceived` and their order → M13; one failure present in several
  sources → M14.
- **Through time**: persisted `EngineState.reportedFailures` → M14; replay of stored decisions → M11.
- **Newly possible**: `failed_after` or `failed_on_or_before` with several attempts, or attempts plus reported
  failures → M15.

### C6 (credit matching several accepted email payments)
- **Relies on**: `watchEnds` → M18; how an attempt's occurrence is determined → M16.
- **Depends on it**: `matchesPayment` and its readers to the card; owner kind `owner` with `attemptIds` → M17.
- **Competes with**: the user's-entries step of `resolveCredit` → M16; other sites deciding a credit match → M17.
- **Through time**: no persisted shape of its own; credits read state only. Replay of stored decisions → M11.
- **Newly possible**: a credit card naming several email payments; the answer path for it → M17, M22.

### C7 (card occurrences cover every payment named; several-payment corrections carry candidates)
- **Relies on**: C2's last-held function (carried, not re-examined); S6 stamping `cycleRevisions` and
  `hostFingerprints` → M20; card and proposal fields today → M19; `CycleState` retained for a key the host read no
  longer lists → M21.
- **Depends on it**: staleness checking → M20; answer application from `options`, `occurrences`, `payments`,
  `candidates` → M22.
- **Competes with**: other mappings of user payments to host occurrences → M23; `displace` and `move_cycle_state`
  moving the occurrence a card lists → M21.
- **Through time**: `CycleState` lifecycle → M21; stored cards and stamps → M20.
- **Newly possible**: several occurrences on one card, a key absent from the host read, non-empty `candidates` for
  link `several` → M20, M22.

### C8 (repeated claim kind in one interpretation, or repeated event index, refused)
- **Relies on**: the entry states none; the seam contract it must keep (`ignored`, `malformed_evidence`) → M30.
- **Depends on it**: callers of `decide` and `replay` when they throw → M32.
- **Competes with**: existing input validation → M30; structures keyed by event index or unit key, and the
  `eventIndex` producer → M31.
- **Through time**: stored inputs and fixtures with such shapes, and their replay → M32.
- **Newly possible**: a throw from `replay` and from `decide` → M32.

### C9 (newer statement's amount replaces an earlier statement figure)
- **Relies on**: `olderThanBalance`, `statementDateOf` → M24; the `combineFacts` balance branch → M25.
- **Depends on it**: readers of `set_balance_assertion` and of `expected`/minimum due/closure to the final
  consumer → M25, M28.
- **Competes with**: every writer of a cycle's balance figure, closure and hold → M26.
- **Through time**: reprocessing the same statement, equal-dated statements, arrival order, replay → M29.
- **Newly possible**: a statement that writes nothing for its own cycle (equal date) → M24, M28.

### C10 (dated $0.00 statement closes only when the cycle owes nothing as of its date)
- **Relies on**: the `combineFacts` balance branch and the dates it reads → M25; `applyChanges` on a hypothetical
  state as `correctionFacts` uses it → M27.
- **Depends on it**: holds and reminders when `end_hold` is not emitted; a cycle with a $0.00 assertion and no
  closure → M28.
- **Competes with**: other writers of closures, including user closures (A28 (1)) → M26, M29.
- **Through time**: a return read before versus after the $0.00 statement; replay → M29.
- **Newly possible**: $0.00 assertion on own or earlier cycle in place of a closure → M28.

## Claims under test

Each "Relies on" line of the change set is a claim, not a fact, until the missions above settle it:
- `stableStringify` gives a total, stable serialization of every record (M02).
- Every key field is present and orders meaningfully as text, including `revision` and `eventIndex` (M01, M03).
- Stored instants are canonical and text order equals time order; one store's record instants never run backwards;
  allocation ids are unique (M03, M04).
- Overlays of one payment agree on amount and date in every state the engine reads (M06).
- Provisional ids are the same in a call and its replay and do not depend on record position (M05).
- `applyChanges` can be used on a hypothetical state without side effects (M27).
- S6 stamps `cycleRevisions` for every listed occurrence and `hostFingerprints` for those in the host read; S6
  injects time (M04, M20; likely documentation only if the seam is not in `src`).
- A `CycleState` stays stored for a key the host read no longer lists (M21).

## Strengths of guarantee left open

- C3 "same result": whether the promise is identical decisions only, or also byte-identical stored contexts and
  output array order (M11 and M12 show who observes order).
- C8: whether refusal must reach stored inputs already held (replay throws) or only new input (M32 shows whether any
  such input is held in the repositories; held data outside them is a deployment fact).
- C10: whether "closes only when it owes nothing" is judged with what the store holds when the statement is read, or
  must also hold for failures and returns read later (M29).

## Possible product questions

- C3's minimum-due card target taking the statement balance when a claim carries both: settled by A28 only if A28
  covers cards tracked by minimum due; if not, a product choice for the owner.
- C6/C7: whether one credit or correction card naming several payments is the intended presentation, or the user
  should be asked which payment first. 03 "Possible match" may already settle it.
