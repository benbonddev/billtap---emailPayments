# Questions for the designer: change set round 5

Scope of this round: `CHANGE.md` marks C1, C2, C3, C6, C8, C9 and C10 as new this round; missions are written for
those only. C4, C5 and C7 are marked carried and get no missions of their own. Where a carried entry relies on a new
one, the dependency is covered from the new entry's side: C7's card occurrences use C2's last-held rule (M12); C5's
collection of reported failures and C4's same-payment set are read in C3's canonical order (M16, M18).

The researchers see `MISSIONS.md` and the repositories only. Reliance claims below are claims under test, not facts.

## Map: entry → direction → missions

### C1. Lineage move re-keys every allocation of the replaced key
- Relies on: `reallocate` sets only `Allocation.occurrence` → M02. Every occurrence an allocation names has a stored
  cycle; the store raises that occurrence's revision on the allocation's write → M03. Key-selection conditions as
  today (host read no longer lists the key, due date in window, not yet displaced) → M01.
- Depends on it: every reader of an allocation's occurrence, for allocations carrying `reversedAt`, `suspendedAt`,
  `mergedAt`, to the final consumer → M04, M12; card staleness via revisions → M03; the balance add-back on the cycle
  an ended allocation names (must-keep: "a return dated after the statement adds its amount back") → M34.
- Competes with: other changes to the same allocation or key in one call; chains and double `replaces` → M05.
- Through time: when `displace` runs, idempotence, stored shapes with ended allocations on displaced or live keys,
  replay → M06, M18.
- Newly possible: a moved key whose only email state is ended, merged or suspended allocations; such allocations on a
  successor key with its own live allocations, assertion or closure → M04 (inputs listed), M12, M34.

### C2. One rule for allocation state and for the allocation that last held a payment
- Relies on: instants from injected time, one instant per decision, later than stored instants, canonical so text
  order is time order → M09. Allocation ids unique → M10. Which field combinations and allocation sets exist → M07,
  M08.
- Depends on it: `occurrenceOfAttempt` callers, `cycleFacts` ranking, ended/withdrawn row, `needsPlacing`, `displace`'s
  live test, C7's card occurrences, picker → M11, M12, M13.
- Competes with: every writer of the three fields and of `occurrence` for one attempt → M07, M05.
- Through time: stored states whose array order differs from id order; replay of decisions that chose by array
  position → M08, M18.
- Newly possible: an allocation with both `reversedAt` and `suspendedAt` no longer listed as needing placing; a
  suspended allocation chosen as last holder with no ended row → M12, M13 (DD-09 (1) must-keep traced through M13).

### C3. Canonical order of all state and input; readers state their preference
- Relies on: `stableStringify` exists and is total enough for ties → M17. Overlays of one payment agree on amount and
  date → M19. Provisional and stored ids compare as text, the same in a call and its replay → M10.
- Depends on it: every order-sensitive reader, named and unnamed → M16; entry points and `applyChanges` placement →
  M14, M15; unit construction and deciding order, including `failed` vs `returned` in one interpretation → M20; every
  reader of a claim's amount, the card's amount, recorded locator and template digest, the matchers → M21, M22;
  statement amount and minimum-due targets (A28 must-keep) → M23; digests and fingerprints over arrays → M17.
- Competes with: existing sorts and keyed lookups that already decide order → M14, M16.
- Through time: stored contexts in supply or append order; replay's comparison and the "three replay promises" →
  M18.
- Newly possible: changed choice of amount for receipts, failures and statements; changed deciding order of claims of
  one kind rank → M20, M22, M23.

### C6. A credit matching several accepted email payments names them all
- Relies on: `watchEnds` → M25; accepted attempts' occurrences (via C2's rule) → M24, M11.
- Depends on it: `matchesPayment`, owner of kind `owner` with several `attemptIds`, `refund_matches` and other cards,
  stamping → M26.
- Competes with: other outcomes for the same attempt in one event or call; numbers naming several attempts → M27.
- Through time: stored credit decisions whose owner names one attempt, under replay → M18.
- Newly possible: owner kind `owner` from a credit with several attempts; credit tied to a later allocated match;
  number match no longer widened by amount → M24, M26.

### C8. Repeated claim kind in one interpretation, or repeated event index, is refused
- Relies on: the entry states "none". Still examined: the event shape, existing validation and how keys collide today
  → M28.
- Depends on it: callers of `decide` and `replay` and how they handle a thrown error; the seam and its `ignored`
  reasons → M29.
- Competes with: other malformed or ignore checks at the seam and their order → M29.
- Through time: stored decisions whose inputs hold such repeats, under replay → M30.
- Newly possible: a thrown refusal from `decide` and `replay`, and who receives it → M29, M30.

### C9. A newer statement's amount replaces an earlier statement figure
- Relies on: `olderThanBalance`, `statementDateOf` → M31, M38; the balance branch of `combineFacts` → M34.
- Depends on it: every reader of `balanceAssertion`, closures, `expected`, minimum due, statement date; holds → M32,
  M34, M36, M39.
- Competes with: other writers of the cycle's balance, closures and holds, including the user's closures (A28 (1))
  → M33.
- Through time: stored cycle shapes; reprocessing the same statement; arrival order → M37.
- Newly possible: `set_balance_assertion` from a statement; case (c) emitting only `apply_statement` for its own cycle
  → M32, M39.

### C10. A dated $0.00 statement closes only a cycle that owes nothing as of its date
- Relies on: the balance branch of `combineFacts` → M34; `applyChanges` on a hypothetical state as `correctionFacts`
  does → M35; dates the add-back reads (`paidOn`, `failedOn`, `endedOn`) → M34.
- Depends on it: closure and hold readers; earlier cycles' `settled_per_statement`; `earlier_open` cards → M31, M36,
  M38.
- Competes with: user closures, past-due closures, other writers → M33.
- Through time: arrival order of return and statement; stored closures from earlier statements → M37.
- Newly possible: a $0.00 assertion with no closure and no ended hold, on its own or an earlier cycle → M34, M36.

## Claims under test (from the entries' reliance lines)

1. `reallocate` sets only `Allocation.occurrence` (M02).
2. Every occurrence an allocation names has a stored cycle; the store raises its revision on the allocation's write
   (M03). The store may be S6's and absent from the repository; M03 asks for that to be stated.
3. `reversedAt`/`mergedAt` come from injected time; one instant per decision; each commit's instant later than every
   stored one; instants canonical so text order is time order (M09). The entry attributes injection and ordering to
   S6; M09 asks what the engine itself enforces.
4. Allocation ids are unique (M10).
5. `stableStringify` serves as a tie-break (M17).
6. Overlays of one payment agree on amount and date; the persisted `put_overlay` write is S6's (M19).
7. Provisional `@N:M` ids and stored ids compare as text, identically in a call and in its replay (M10, M18).
8. `watchEnds` (M25).
9. `olderThanBalance`, `statementDateOf`, the balance branch of `combineFacts`, `applyChanges` usable on a hypothetical
   state (M31, M34, M35).
10. The statement "putting a stored context in canonical order changes nothing" (M15, M18).

## Strengths of guarantee the entries leave open

- C3 "the same result": identical outputs including array order, provisional ids and digests, or identical outcomes
  per payment and cycle with order-insensitive fields. M17 and M18 report which outputs are order-dependent.
- C3 and replay: whether stored contexts produced in supply order must replay to their stored outputs, or only new
  decisions must be canonical. M18 reports what replay compares today.
- C1 "open email state ... moves" (DD-09): whether ended and merged allocations are "open email state" for the
  purpose of the move, or only what the balance add-back and the ended row need. M04 and M34 report what each reader
  does with them on either key.
- C10 "owes nothing as of its date": remaining amount of exactly zero under the balance branch, or also excluding
  payments in flight; M34 reports how the branch treats each payment state.
- C8: whether a repeated event index must be refused at `decide`/`replay` or answered by the seam; the entry leaves
  the seam's answer to S6. M29 reports what exists.

## Product questions for the owner

None arise from the entries' mechanics. Where an entry defers a choice to S6 (the seam's answer for a repeated event
index; the store's instant and revision guarantees), that is a slice boundary for the designer to record, not an
owner question, unless the designer finds no ruling covers it.
