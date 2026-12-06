# Change set, round 2

## C1. The lineage move re-keys every allocation of the replaced key (carried)
- Where: `src/engine/displace.ts`, `displace`, the branch taken when a host occurrence lists the displaced key in
  `replaces`
- Before: emits `reallocate` for the displaced key's allocations that have none of `reversedAt`, `suspendedAt`,
  `mergedAt`; emits `move_cycle_state` from the displaced key to the successor. Allocations carrying any of the three
  fields keep the displaced key.
- After: emits `reallocate` for every allocation whose `occurrence` is the displaced key, whatever its `reversedAt`,
  `suspendedAt` or `mergedAt`; those fields are left as they are. `move_cycle_state` is unchanged. Which cycles are
  displaced at all is unchanged.
- Newly emitted: `reallocate` changes for allocations carrying `reversedAt`, `suspendedAt` or `mergedAt`.
- Relies on: `reallocate` sets only `Allocation.occurrence` (`src/engine/state.ts`).
- Must keep true: DD-09: "With lineage, the open email state of a replaced key moves to the replacing key in one
  commit"; 03 "Balance as of the statement": "a return dated after the statement adds its amount back".

## C2. One rule for an allocation's state and for the allocation that last held a payment (carried)
- Where: `src/engine/relate.ts` (`occurrenceOfAttempt` and a new shared function beside it); its readers in
  `src/engine/combine.ts` (`cycleFacts`: the last-held ranking, the ended/withdrawn row, `needsPlacing`),
  `src/engine/displace.ts` (its live test)
- Before: `occurrenceOfAttempt` returns the first allocation of the attempt with none of the three fields in array
  order, else the last allocation in array order. `cycleFacts` ranks an attempt's allocations: no `reversedAt` and no
  `mergedAt` ranks highest, else the later of `reversedAt`/`mergedAt` as text, ties by greater `id`. `needsPlacing`
  lists allocations with `suspendedAt` set whatever their `reversedAt`. `displace` treats an allocation with none of
  the three fields as live.
- After: one function gives an allocation's state: `reversed` when `reversedAt` is set; else `merged` when `mergedAt`
  is set; else `suspended` when `suspendedAt` is set; else `live`. One function gives the allocation that last held an
  attempt: a `live` one; else a `suspended` one; else the one with the latest of `reversedAt`/`mergedAt`, ties by
  `id`; several live or several suspended ones are ordered by `id`. `occurrenceOfAttempt` returns that allocation's
  occurrence. `cycleFacts` places an ended or withdrawn payment's single row on that allocation (none when it is
  `suspended`). `needsPlacing` lists only allocations whose state is `suspended`. `displace`'s live test is state
  `live`.
- Newly: an allocation with both `reversedAt` and `suspendedAt` is no longer listed as needing placing;
  `occurrenceOfAttempt` no longer depends on array position.
- Relies on: `reversedAt` and `mergedAt` are instants written from injected time, and the record instants one store
  receives never run backwards (S6 injects them); allocation ids are unique.
- Must keep true: DD-09 (1): a suspended payment is listed as needing placing on each open occurrence the picker offers
  until placed; NOTES A29 (3)/A30 (3): an ended payment is one row, on the cycle whose allocation last held it.

## C3. Every state and input the engine reads is in one canonical order; readers that choose say what they prefer (carried)
- Where: the engine's entry points: `decide` (`src/engine/decide.ts`, where the input becomes engine state and
  environment), `replay` (`src/engine/replay.ts`, where stored inputs become state and environment), `displace`
  (`src/engine/displace.ts`, its input); `applyChanges` (`src/engine/state.ts`), on the state it returns; the readers
  `amountOf`, `anyAmount` (`src/engine/relate.ts`), `statementAmount` (`src/engine/decide.ts`), `primaryClaim`
  (`src/engine/owner.ts`), `unitsOf` and `compareUnits` (`src/engine/decide.ts`)
- Before: collections are read in the order supplied; `applyChanges` appends the records a decision creates at the end
  of their collection, and the next decision of the same call (and its stored context) reads that order. Several
  readers take the first or last element or let a later element overwrite an earlier one. `amountOf(claim, meanings)`
  returns the first amount in the claim's array whose meaning is any of `meanings`. Claims of equal kind rank keep
  supply order.
- After:
  - Canonical order, a total key per collection: attempts, allocations and overlays by `id`; cycles by `occurrence`;
    pending manual payments by `operationId`; bindings by (`bindingId`, `revision`); host bills by `billId`, their
    occurrences by (`dueDate`, `key`), their payments by (`paidOn`, `paymentId`); reported failures by (claim
    `effectiveDate`, claim `kind`, `observationId`, the claim's canonical serialization); the verdict's
    `verifiedSigners` by (`domain`, `selector`); events by `eventIndex`; each interpretation's claims by (kind rank,
    `effectiveDate`, `kind`, canonical serialization); each claim's amounts by (`meaning`, canonical serialization)
    and identifiers by (`meaning`, `value`). Ids compare as text.
  - `decide`, `replay` and `displace` put their input in canonical order before any reader runs. `applyChanges`
    returns its state in canonical order, so every state a decision reads, and every state stored in a decision's
    context, is canonical; putting a stored context in canonical order changes nothing.
  - `amountOf(claim, meanings)` treats `meanings` as a preference order: the first meaning with a usable amount wins,
    and within one meaning the first in canonical order. `anyAmount` takes the first usable amount in canonical order.
  - Within one kind rank, claims and units are taken by (`effectiveDate`, `kind`, canonical serialization).
  - `correctionFor` and `overlayFor` keep their rules (a failed overlay speaks for the entry whatever its position;
    each field from the last overlay carrying it), now over overlays in `id` order.
- Newly: none refused or allowed; decision contexts hold canonically ordered arrays; of a `failed` and a `returned`
  claim in one interpretation, the earlier-dated is decided first.
- Relies on: ids and keys named above are unique within their collection (the store keys records by id); a canonical
  serialization exists (`src/core/digest.ts` `stableStringify`); overlays of one payment agree on amount and date
  (`applyChanges` keeps them agreeing; the persisted write of `put_overlay` is S6's); provisional ids (`@N:M`) and
  stored ids compare as text, the same within a call and in its replay.
- Must keep true: principle 3: "The same email, rules and stored verdict always give the same result"; 03 "Arrival
  order never decides what happened to the money"; the deciding order of claims of different kinds (03: statement,
  past-due, failed or returned, cancellation, received, scheduled, credit); a card tracked by its statement balance
  expects that balance, a minimum alone never stands for it (A28); 04 "Three replay promises".

## C4. A receipt: a number naming a live payment is tested before the undone-payment test; an undone payment tied by amount and date is one possible match among others (carried)
- Where: `src/engine/owner.ts`, `resolveReceived`, the steps before the same-payment test on email payments (the
  undone-payment test, the confirmation-number test, the same-payment test on accepted and scheduled attempts)
- Before: the undone-payment test runs first: a `withdrawn` attempt with the receipt's number, or of equal amount with
  no conflicting number within 5 days, ends resolution with relation `other_accepted` naming only that attempt.
- After: the confirmation-number test runs first; when the number names a live attempt the receipt resolves as that
  test says today. A `withdrawn` attempt named by the number (and no live one named) resolves as the undone-payment
  test does today. A `withdrawn` attempt tied by amount and date joins the attempts that pass the same-payment test;
  when the set holds a `withdrawn` attempt or more than one attempt, the receipt resolves `other_accepted` naming every
  attempt in it.
- Newly: a receipt naming a live payment's number while an undone payment of equal amount lies within 5 days resolves
  to the live payment; a receipt tied by amount and date to an undone and a live payment names both.
- Relies on: `samePaymentAsAttempt` (`src/engine/relate.ts`); the attempts' `lifecycle`.
- Must keep true: 03 "Possible match": "Ask when it could belong to more than one payment"; an identifier naming a live
  payment and an ended one names the live one; a different email about an undone payment asks and never records it
  again.

## C5. A receipt tied to failures: every fitting failure is considered (carried)
- Where: `src/engine/owner.ts`, `resolveReceived`, the failed-attempt test and the reported-failure test
- Before: the failed-attempt test takes the first `failed` or `cancelled` attempt of equal amount within 5 days in
  (`effectiveDate`, `id`) order; the reported-failure test takes the first fitting failure in the order of the
  candidate's claims, the email's other events' claims, then `EngineState.reportedFailures`. The chosen failure's
  date alone sets the relation (`failed_on_or_before` when the receipt is dated on or before it, else `failed_after`).
- After: every fitting failed or cancelled attempt and every fitting reported failure (by the tests each uses today)
  is collected. The relation is `failed_on_or_before` when the receipt is dated on or before every collected failure's
  end date, else `failed_after`. The resolution names every collected attempt.
- Newly: a receipt between two fitting failures resolves `failed_after` (asks) whatever their order.
- Relies on: `PaymentAttempt.endedOn`; a reported failure's claim `effectiveDate`.
- Must keep true: 03 "Possible match"; 03 "Watch period" (a receipt dated on or before the failure is kept as
  evidence); principle 3.

## C6. A credit that matches several accepted email payments names them all (carried)
- Where: `src/engine/owner.ts`, `resolveCredit`, the accepted-attempt test
- Before: the first accepted attempt matching by number, or by amount within its watch period, in (`effectiveDate`,
  `id`) order; the resolution and its card name that one.
- After: every matching accepted attempt that has an occurrence is collected (an attempt with none is passed over, as a
  single one is today); one resolves as today; several resolve naming all of them (`attemptIds`), on the cycle of the
  first in (`effectiveDate`, `id`) order. When none has an occurrence, resolution continues to the user's entries as
  today.
- Newly: a credit card can name several email payments.
- Relies on: `watchEnds` (`src/engine/relate.ts`).
- Must keep true: 03 rule 4 (a verified credit matching a payment asks); 03 "Possible match".

## C7. A card's occurrences cover every payment it names; several-payment corrections carry candidates (carried)
- Where: `src/engine/decide.ts`: the reconcile and review cards built for a single owner, `askCard`'s cards naming
  attempts or payments (`another_payment_email`, `receipt_differs`, `receipt_after_return`, `refund_matches`), and the
  proposal's `candidates` in `decideUnit`
- Before: these cards list one occurrence (the unit's); a correction whose link is `several` has an owner of kind
  `candidates` and a proposal `candidates` of `[]`.
- After: a card's `occurrences` is the sorted, de-duplicated union of the unit's occurrence, the occurrence of each
  attempt it names (by the last-held rule of C2) and the host occurrence listing each user payment it names. A
  correction whose link is `several` has proposal `candidates` equal to its owner's options, and its reconcile or
  review card carries `options` for each of those occurrences.
- Newly: cards can list several occurrences, including a key the host read no longer lists when a named payment's
  last-held allocation is on it (its `CycleState` stays stored); link-several proposals carry candidates.
- Relies on: C2's last-held function; the host read lists each user payment under one occurrence; S6 stamps a card's
  `cycleRevisions` for every occurrence it lists and `hostFingerprints` for those in the host read.
- Must keep true: DD-23: cards store "the post-commit `cycleRevision` of each occurrence they show ... a card is stale
  exactly when one of those moved"; 03 "Reconcile": "nothing changes until answered".

## C8. An interpretation that repeats a claim kind is refused (carried)
- Where: a new exported check in `src/engine/decide.ts`, `repeatedClaimKind(events)`; `decide` (before deciding) and
  `replay` (`src/engine/replay.ts`, before deciding)
- Before: an interpretation may hold several claims of one kind; each becomes a unit with the same key
  `${eventIndex}:${kind}` and each is decided.
- After: `repeatedClaimKind(events)` returns the first event index and kind, in canonical order, of any interpretation
  holding two claims of one kind, or nothing. When it returns one, `decide` and `replay` throw an error naming the
  event index, the kind and C6's reason `malformed_evidence`, and decide nothing. The seam can call the check and
  answer C6's ignored email without catching an error.
- Newly refused: such inputs.
- Relies on: none.
- Must keep true: C6: the seam answers `{ kind: 'ignored', reason: 'malformed_evidence' }` "when one interpretation
  repeats a key"; claims of one kind in different events, and in different interpretations of one event, stay
  accepted.

## C9. A newer statement's amount replaces an earlier statement figure as the cycle's balance as of its date (new this round)
- Where: `src/engine/decide.ts` `statementChanges` (the statement outcome's changes); the changes it emits
  (`set_balance_assertion`, `clear_closure`, `apply_statement`, `src/engine/types.ts`, applied in `src/engine/state.ts`)
- Before: a statement not older than what the cycle's balance rests on writes `expected` (and `statementDate`); it
  leaves a stored `balanceAssertion` in place, so the combined view keeps reading what the cycle owes from the older
  assertion; when the cycle is closed `nothing_due` and the statement's amount is above zero, it emits `clear_closure`,
  and the cycle then reads `expected` less every counted payment.
- After: when the statement writes `expected` with a statement date (its `statementDateOf`), and either (a) the cycle
  holds a `balanceAssertion` whose `statementDate` is earlier than the statement's date, or (b) the statement emits
  `clear_closure` of a `nothing_due` closure, the statement also emits `set_balance_assertion` with the amount it
  writes to `expected` and its statement date. `apply_statement` and `clear_closure` are emitted as today. A
  statement dated the same day as the stored assertion, or older, emits no `set_balance_assertion`. The combined view's
  balance branch is unchanged.
- Newly emitted: `set_balance_assertion` from a statement outcome, in the cases (a) and (b).
- Relies on: the gate that writes `expected` only from a statement not older than anything the cycle's balance rests
  on (`olderThanBalance`); `statementDateOf`; the balance branch of `combineFacts` (an assertion's amount, plus each
  payment that took effect on or before its date and ended after it, less each counted payment after it).
- Must keep true: 03 "Balance as of the statement": "A newer statement replaces the assertion"; earlier payments "are
  never subtracted again"; "processing the same statement again changes nothing"; 05 MN-62: "A statement's balance is
  never reduced again by payments it already reflects"; a statement older than the cycle's balance changes nothing; a
  $0.00 statement closes; D-012.
