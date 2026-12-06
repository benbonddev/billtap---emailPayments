# Change set, round 5

## C1. The lineage move re-keys every allocation of the replaced key, and moves a replaced key that holds any allocation (new this round)
- Where: `src/engine/displace.ts`, `displace`: which keys reach the branch taken when a host occurrence lists the
  displaced key in `replaces`, and that branch
- Before: emits `reallocate` for the displaced key's allocations that have none of `reversedAt`, `suspendedAt`,
  `mergedAt`; emits `move_cycle_state` from the displaced key to the successor. Allocations carrying any of the three
  fields keep the displaced key.
- Before (which keys): a stored cycle's key reaches either branch only when it holds email state, and the allocation
  part of that test counts only allocations with none of the three fields; a key whose only email state is an ended,
  merged or suspended allocation is never moved.
- After: a stored cycle's key that a host occurrence lists in `replaces` (with the other conditions as today: the
  bill's host read no longer lists the key, its due date is in the window, it is not yet displaced) is moved when it
  holds email state or any allocation, whatever that allocation's marks. The move emits `reallocate` for every
  allocation whose `occurrence` is the displaced key, whatever its `reversedAt`, `suspendedAt` or `mergedAt`; those
  fields are left as they are; `move_cycle_state` is unchanged. A key that no host occurrence lists in `replaces` is
  treated exactly as today (S-64 case e plans nothing).
- Newly emitted: lineage moves of a key whose only email state is an allocation carrying `reversedAt`, `suspendedAt` or
  `mergedAt`; `reallocate` changes for such allocations.
- Relies on: `reallocate` sets only `Allocation.occurrence` (`src/engine/state.ts`); every occurrence an allocation
  names has a stored cycle (the store raises that occurrence's revision on the allocation's write).
- Must keep true: DD-09: "With lineage, the open email state of a replaced key moves to the replacing key in one
  commit"; 03 "Balance as of the statement": "a return dated after the statement adds its amount back".

## C2. One rule for an allocation's state and for the allocation that last held a payment (new this round)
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
  attempt: a `live` one; else a `suspended` one; else the one with the latest of `reversedAt`/`mergedAt`; of several
  with that latest instant, one without `suspendedAt` before one with it, then by `id`; several live or several
  suspended ones are ordered by `id`. `occurrenceOfAttempt` returns that allocation's
  occurrence. `cycleFacts` places an ended or withdrawn payment's single row on that allocation (none when it is
  `suspended`). `needsPlacing` lists only allocations whose state is `suspended`. `displace`'s live test is state
  `live`.
- Newly: an allocation with both `reversedAt` and `suspendedAt` is no longer listed as needing placing;
  `occurrenceOfAttempt` no longer depends on array position.
- Relies on: `reversedAt` and `mergedAt` are instants written from injected time; one decision writes all its end marks
  with one instant, and each decision a store commits carries an instant later than every instant already stored (S6
  injects them); those instants are canonical (`context/CONTRACTS.md`: only canonical instants are stored and
  compared), so their text order is their time order; allocation ids are unique.
- Must keep true: DD-09 (1): a suspended payment is listed as needing placing on each open occurrence the picker offers
  until placed; NOTES A29 (3)/A30 (3): an ended payment is one row, on the cycle whose allocation last held it.

## C3. Every state and input the engine reads is in one canonical order; readers that choose say what they prefer (new this round)
- Where: the engine's entry points: `decide` (`src/engine/decide.ts`, where the input becomes engine state and
  environment), `replay` (`src/engine/replay.ts`, where stored inputs become state and environment), `displace`
  (`src/engine/displace.ts`, its input); `applyChanges` (`src/engine/state.ts`), on the state it returns; the readers
  `amountOf`, `anyAmount` (`src/engine/relate.ts`), `statementAmount` (`src/engine/decide.ts`), `primaryClaim`
  (`src/engine/owner.ts`), `unitsOf` and `compareUnits` (`src/engine/decide.ts`); the readers of the amount a claim is
  about: `amountFields` and `withSigner` (`src/engine/decide.ts`), `namesScheduled` and `namesReceived` for the
  correction's amount, `resolveReceived`'s test of a reported failure, `resolveCorrection` (`src/engine/owner.ts`)
- Before: collections are read in the order supplied; `applyChanges` appends the records a decision creates at the end
  of their collection, and the next decision of the same call (and its stored context) reads that order. Several
  readers take the first or last element or let a later element overwrite an earlier one. `amountOf(claim, meanings)`
  returns the first amount in the claim's array whose meaning is any of `meanings`. Claims of equal kind rank keep
  supply order. A card's amount (`amountFields`), and the correction and reported-failure matchers, take the first
  usable amount of any meaning (`anyAmount`); the locator and template digest a decision records (`withSigner`) are
  those of the first usable amount of the claim's own meaning for a receipt, notice or credit, and of any meaning
  otherwise.
- After:
  - Canonical order, a key per collection; two records whose keys are equal are ordered by their canonical
    serialization, which is computed only for such a tie, so the order is total even when a key repeats: attempts, allocations and overlays by `id`; cycles by `occurrence`; pending manual
    payments by `operationId`; bindings by (`bindingId`, `revision`); host bills by `billId`, their occurrences by
    (`dueDate`, `key`), their payments by (`paidOn`, `paymentId`); reported failures by (claim `effectiveDate`, claim
    `kind`, `observationId`); the verdict's `verifiedSigners` by (`domain`, `selector`); events by `eventIndex`; each
    event's interpretations by (binding `bindingId`, binding `revision`); each interpretation's claims by (kind rank,
    `effectiveDate`, `kind`); each claim's amounts by `meaning` and identifiers by (`meaning`, `value`). Numbers (kind
    rank, `eventIndex`, `revision`) compare as numbers; ids, keys, dates and kinds compare as text.
  - `decide`, `replay` and `displace` put their input in canonical order before any reader runs. `applyChanges`
    returns its state in canonical order, so every state a decision reads, and every state stored in a decision's
    context, is canonical; putting a stored context in canonical order changes nothing.
  - `amountOf(claim, meanings)` treats `meanings` as a preference order: the first meaning with a usable amount wins,
    and within one meaning the first in canonical order. `anyAmount` takes the first usable amount in canonical order.
  - The amount a claim is about is one rule, used by every reader that takes it: the claim's own meanings first, in
    this order (received: `paid`; scheduled: `scheduled`; credit: `credit`; past due: `past_due`; failed, returned or
    cancelled: `paid`, then `scheduled`; statement: the amount `statementAmount` chooses for the bill), then any usable
    amount in canonical order. The card's amount, the recorded locator and template digest, and the correction and
    reported-failure matchers read it; the readers that already name a meaning keep it.
  - Within one kind rank, claims are taken by (`effectiveDate`, `kind`), and units by (`eventIndex`, `effectiveDate`,
    `kind`), each then by canonical serialization on a tie (revised at fold C1: across events the order stays as
    built, by event index; the date decides only between units of one event). A unit with no claim (an event several
    bills or none could own, or several open cycles) is its event's only unit, so its order is (kind rank,
    `eventIndex`) alone.
  - `correctionFor` and `overlayFor` keep their rules (a failed overlay speaks for the entry whatever its position;
    each field from the last overlay carrying it), now over overlays in canonical order.
- Newly: none refused or allowed; decision contexts hold canonically ordered arrays; the order of equal-rank units no
  longer rests on the runtime's sort being stable; of a `failed` and a `returned`
  claim in one interpretation, the earlier-dated is decided first (one email's events keep their event-index order); a minimum-due card target with both a statement
  balance and an amount due takes the statement balance; a receipt carrying an amount paid and an amount due shows
  and matches the amount paid, a failure carrying an amount paid and another amount matches by the amount paid, and a
  statement decision records the locator of the amount it wrote.
- Relies on: a canonical serialization exists (`src/core/digest.ts` `stableStringify`); overlays of one payment agree
  on amount and date (`applyChanges` keeps them agreeing; the persisted write of `put_overlay` is S6's); provisional
  ids (`@N:M`) and stored ids compare as text, the same within a call and in its replay.
- Must keep true: principle 3: "The same email, rules and stored verdict always give the same result"; 03 "Arrival
  order never decides what happened to the money"; the deciding order of claims of different kinds (03: statement,
  past-due, failed or returned, cancellation, received, scheduled, credit); a card tracked by its statement balance
  expects that balance, a minimum alone never stands for it (A28); 04 "Three replay promises".

## C4. A receipt: a number naming a live payment is tested before the undone-payment test; an undone payment tied by amount and date is one possible match among others (carried)
- Where: `src/engine/owner.ts`, `resolveReceived`, the steps before the same-payment test on email payments (the
  undone-payment test, the confirmation-number test, the same-payment test on accepted and scheduled attempts)
- Before: the undone-payment test runs first: a `withdrawn` attempt with the receipt's number, or of equal amount with
  no conflicting number within 5 days, ends resolution with relation `other_accepted` naming only that attempt.
- After (stated in full at the closer's C4 review): the confirmation-number test runs first, over the attempts the
  number names other than undone ones: a live one resolves as that test says today; else every ended one is collected
  alone (C5); else an undone attempt the number names resolves as the undone-payment test does today. An amount tie is
  never read when the number names a payment. A `withdrawn` attempt tied by amount and date joins the attempts that pass the same-payment test;
  when the set holds a `withdrawn` attempt or more than one attempt, the receipt resolves `other_accepted` naming every
  attempt in it, with owner of kind `owner` on the last-held occurrence of the first in (`effectiveDate`, `id`) order
  (as the same-payment test's several-fit does today), or the home cycle when that attempt has no allocation (as the
  undone-payment test does today). When that set holds an undone payment and no live one, the failed or cancelled
  attempts C5's amount test fits join it and are named too (a proposed rule for the owner: an undone and a failed
  payment that both fit are both named, with the same-or-separate question). The set holds email payments only: a user's entry is consulted
  only when no attempt fits, as today (X8; clarified at fold C1).
- Newly: a receipt naming a live payment's number while an undone payment of equal amount lies within 5 days resolves
  to the live payment; a receipt tied by amount and date to an undone and a live payment names both.
- Relies on: `samePaymentAsAttempt` (`src/engine/relate.ts`); the attempts' `lifecycle`.
- Must keep true: 03 "Possible match": "Ask when it could belong to more than one payment"; an identifier naming a live
  payment and an ended one names the live one; a different email about an undone payment asks and never records it
  again.

## C5. A receipt tied to failures: every fitting failure is considered (carried)
- Where: `src/engine/owner.ts`, `resolveReceived`: the confirmation-number test when it names only ended attempts, the
  failed-attempt test and the reported-failure test
- Before: the confirmation-number test names the first attempt with the number (a live one if any, else the first
  ended one in (`effectiveDate`, `id`) order); the failed-attempt test takes the first `failed` or `cancelled` attempt
  of equal amount within 5 days in (`effectiveDate`, `id`) order, and runs before the reported-failure test, which runs
  only when it found none and takes the first fitting failure in the order of the candidate's claims, the email's other
  events' claims, then `EngineState.reportedFailures`. The chosen failure's date alone sets the relation
  (`failed_on_or_before` when the receipt is dated on or before it, else `failed_after`).
- After (owner rule revised at fold C1): when the number names no live attempt but names ended attempts, every ended
  attempt with the number is collected and nothing else is read beside them: no failure by amount and no reported
  failure by number (step 1 reads nothing else today; X28). Otherwise, when no attempt passes the same-payment test,
  every fitting failed or cancelled attempt and every fitting reported failure (by the tests each uses today) is
  collected together. A reported failure fits by step 3b's test in full (stated at closer C5's review): the receipt's
  confirmation number equal to the failure's, read with or without a paid amount, or, when the two do not both carry a
  number, equal amount with the failure dated on or after the receipt within its watch period or the receipt dated
  within the five days after the failure. Its number route is read where step 3b is today, after the live and undone
  ties, and it excludes no failed attempt tied by amount (C18-5f). The relation is `failed_on_or_before` when the receipt is dated on or before
  every collected failure's date (an attempt's `endedOn`; a reported failure's claim `effectiveDate`), else
  `failed_after`; an attempt with no `endedOn` counts as `failed_after`, as today. The owner, occurrence and names
  depend on the collected attempts alone: one attempt resolves as today (owner of kind `existing_attempt`, the
  occurrence of its last-held allocation, naming it); several resolve with owner of kind `owner` on the last-held
  occurrence of the first in (`effectiveDate`, `id`) order, naming every collected attempt in that order
  (`attemptIds`); none (reported failures only) resolves as today (owner of kind `owner` on the receipt's cycle,
  `assignReceipt` else the home cycle, naming no attempt). A reported failure carries no id a card can name
  (`ReportedFailure`, `types.ts:71-75`), so it contributes only its date: one that is the same failure as a collected
  attempt's (this email's own return of that attempt) changes nothing, and none is ever counted as a named payment.
- Newly: a receipt between two fitting failures resolves `failed_after` (asks) whatever their order or kind, a
  failure tied by number included; a receipt that several ended attempts fit asks naming all of them.
- Relies on: `PaymentAttempt.endedOn`; a reported failure's claim `effectiveDate`; C2's last-held rule.
- Must keep true: 03 "Possible match"; 03 "Watch period" (a receipt dated on or before the failure is kept as
  evidence); principle 3; an identifier naming a live payment and an ended one names the live one.

## C6. A credit that matches several accepted email payments names them all; a number names its payment alone (new this round)
- Where: `src/engine/owner.ts`, `resolveCredit`, the accepted-attempt test; `src/engine/decide.ts`, the credit facts'
  `matchesPayment`
- Before: the first accepted attempt matching by number, or by amount within its watch period, in (`effectiveDate`,
  `id`) order; when it has no occurrence, no other attempt is tried; the resolution and its card name that one.
  `matchesPayment` holds for an owner of kind `existing_attempt`, a `paymentId` or a non-empty `paymentIds`.
- After: when the credit's confirmation number names one or more accepted attempts, those that have an occurrence are
  collected and the amount test is not applied; when it names none, every accepted attempt matching by amount within
  its watch period that has an occurrence is collected (one with none is passed over); one resolves as today; several resolve with owner of kind `owner` on the cycle of the first in (`effectiveDate`, `id`)
  order, naming all of them (`attemptIds`). When none has an occurrence, resolution continues to the user's entries as
  today. `matchesPayment` also holds when `attemptIds` names more than one attempt.
- Newly: a credit card can name several email payments; a credit whose first match has no allocation is tied to a
  later allocated match; a credit whose number names a payment no longer also names another payment that only shares
  its amount.
- Relies on: `watchEnds` (`src/engine/relate.ts`).
- Must keep true: 03 rule 4 (a verified credit matching a payment asks); 03 "Possible match".

## C7. A card's occurrences cover every payment it names; several-payment corrections carry candidates (carried)
- Where: `src/engine/decide.ts`: the reconcile and review cards built for a single owner, `askCard`'s cards naming
  attempts or payments (`another_payment_email`, `receipt_differs`, `receipt_after_return`, `refund_matches`), the
  cards `several()` builds for an event with no single owner (`two_bills`, and `which_payment_failed` and
  `failure_unverified` with `options`), and the proposal's `candidates` in `decideUnit`; `src/engine/owner.ts`, the
  `paymentIds` of a several-payment correction
- Before: these single-owner cards list one occurrence (the unit's); a correction whose link is `several` has an owner
  of kind `candidates` and a proposal `candidates` of `[]`; a correction's `paymentIds` are in occurrence order; a
  payment the host lists under two occurrences is named twice; `several()` lists an option (bill and occurrence) once
  per candidate reaching it, so two interpretations reaching one bill's cycle list it twice in `options` and
  `occurrences`.
- After: a card's `occurrences` is the sorted, de-duplicated union of the unit's occurrence, the occurrence of each
  attempt it names (by the last-held rule of C2) and every host occurrence listing each user payment it names. Every
  `paymentIds` list (receipts, credits, corrections) and every card's `payments` is sorted and de-duplicated. A
  correction whose link is `several` has proposal `candidates` equal to its owner's options, and its reconcile or
  review card carries `options` for each of those occurrences. The `options` of every card are de-duplicated by
  (`billId`, `occurrence`) and sorted, and its `occurrences` are their sorted, de-duplicated keys; a proposal's
  `candidates` keep one entry per (binding, occurrence). Not changed (fold C1, every `CardSpec` producer enumerated by
  research v1 g4 M10): the `payment_row` card (it names only the attempt its own proposal allocates on its listed
  occurrence), `earlier_open` and `past_due_after_payments` (they name no payment), and `displace`'s
  `displaced_payment` picker, whose `occurrences` stay the open options it offers. Every picker (a card whose `options`
  are the choices its answer picks among: `two_bills`, `several()`'s cards, `two_cycles`, `displaced_payment`) lists
  exactly its options' keys as its `occurrences` and never a cycle it does not offer, so C7's union does not apply to it
  (named for the class at the closer's C4 review). The displacement picker's stamps are its attempt's
  `revision` and the offered occurrences' `hostFingerprints` (HANDOFF's per-kind stamp table), every engine write that
  ends or moves its suspended allocation also writes the attempt (a failure, cancellation or reschedule), and the
  lineage re-key of an already-displaced key is T-X11's.
- Newly: cards can list several occurrences, including a key the host read no longer lists when a named payment's
  last-held allocation is on it (its `CycleState` stays stored); link-several proposals carry candidates; no card
  lists one option or occurrence twice.
- Relies on: C2's last-held function; S6 stamps a card's `cycleRevisions` for every occurrence it lists and
  `hostFingerprints` for those in the host read.
- Must keep true: DD-23: cards store "the post-commit `cycleRevision` of each occurrence they show ... a card is stale
  exactly when one of those moved"; 03 "Reconcile": "nothing changes until answered".

## C8. An event input that repeats a claim kind in one interpretation, or an event index, is refused (new this round)
- Where: a new exported check in `src/engine/decide.ts`, `malformedEvidence(events)`; `decide` (before deciding) and
  `replay` (`src/engine/replay.ts`, before deciding)
- Before: an interpretation may hold several claims of one kind; each becomes a unit with the same key
  `${eventIndex}:${kind}` and each is decided. Two events may carry one `eventIndex`; the engine keys its per-event
  resolution by the index, so one of them is decided and the other dropped with no signal.
- After: `malformedEvidence(events)` returns every problem in canonical order, or nothing, each with its own kind: a
  repeated key (an interpretation holding two claims of one kind, with its event index and kind), which carries C6's
  reason `malformed_evidence`; or a repeated event index (two events with one `eventIndex`, with the index), which
  carries no C6 reason. When it returns any, `decide` and `replay` throw an error naming each problem and decide
  nothing. The seam can call the check without catching an error: for a repeated key it answers C6's ignored email;
  what it answers for a repeated index is S6's to state.
- Newly refused: such inputs.
- Relies on: none.
- Must keep true: C6: the seam answers `{ kind: 'ignored', reason: 'malformed_evidence' }` "when one interpretation
  repeats a key"; HANDOFF:195: an event index is "the event's position in the email as the parser lists events";
  claims of one kind in different events, and in different interpretations of one event, stay accepted.

## C9. A newer statement's amount replaces an earlier statement figure as the cycle's balance as of its date (new this round)
- Where: `src/engine/decide.ts` `statementChanges` (the statement outcome's changes); the changes it emits
  (`set_balance_assertion`, `set_closure`, `clear_closure`, `apply_statement`, `src/engine/types.ts`, applied in
  `src/engine/state.ts`)
- Before: a statement not older than what the cycle's balance rests on writes `expected` (and `statementDate`); it
  leaves a stored `balanceAssertion` in place, so the combined view keeps reading what the cycle owes from the older
  assertion; when the cycle is closed `nothing_due` and the statement's amount is above zero, it emits `clear_closure`,
  and the cycle then reads `expected` less every counted payment; a qualifying statement dated the same day as the
  figure the cycle's balance rests on (a stored assertion's date, or the `closedAsOf` of a statement closure) is not
  older, so it writes `expected` and, at $0.00, emits `set_closure`, or, above $0.00 over a `nothing_due` closure,
  emits `clear_closure`.
- After: (a) when the statement writes `expected` with a statement date (its `statementDateOf`) and the cycle holds a
  `balanceAssertion` whose `statementDate` is earlier than the statement's date, it also emits
  `set_balance_assertion` with the amount it writes to `expected` and its statement date; (b) when it emits
  `clear_closure` of a `nothing_due` closure and has a statement date, it also emits that `set_balance_assertion`;
  (c) a statement whose date and amount equal those of the stored figure the cycle's balance rests on (`balanceAsOf`:
  the later of a stored assertion's `statementDate` and a statement closure's `closedAsOf`; a `nothing_due` closure's
  amount is $0.00), whichever email wrote that figure, changes no balance figure for its own cycle: it emits no
  `set_closure` (nor its `end_hold`), `clear_closure` or `set_balance_assertion`, and its `apply_statement` writes the
  statement date, `expected` and minimum due as today (on the same statement read again those are the values already
  stored; when another email of that date, such as a past due, wrote the figure, the statement's own expected amount
  and minimum due are kept; narrowed at the closer's C2 observation);
  (d) a statement of that date stating an amount above $0.00 where the stored figure is a `nothing_due` closure is
  treated as (b): `clear_closure` with `set_balance_assertion` of its amount and date. Every other statement of the
  stored figure's date is decided as today. Otherwise `apply_statement`, `clear_closure` and `set_closure` are emitted
  as today. The combined view's balance branch is unchanged.
- Newly emitted: `set_balance_assertion` from a statement outcome, in cases (a), (b) and (d). Newly not emitted:
  `set_closure` (with its `end_hold`) and `clear_closure` for the own cycle, in case (c).
- Relies on: the gate that writes `expected` only from a statement not older than anything the cycle's balance rests
  on (`olderThanBalance`); `statementDateOf`; the balance branch of `combineFacts` (an assertion's amount, plus each
  payment that took effect on or before its date and ended after it, less each counted payment after it).
- Must keep true: 03 "Balance as of the statement": "A newer statement replaces the assertion"; earlier payments "are
  never subtracted again"; "processing the same statement again changes nothing"; 05 MN-62: "A statement's balance is
  never reduced again by payments it already reflects"; a statement older than the cycle's balance changes nothing; a
  $0.00 statement closes a cycle whose balance rests on no figure of its date; D-012 as amended by D-013.

## C10. A dated $0.00 statement closes a cycle only when the cycle owes nothing as of its date; otherwise it records the $0.00 balance as of that date (new this round)
- Where: `src/engine/decide.ts` `statementChanges`: the own cycle's `set_closure` of `nothing_due` (with its
  `end_hold`) and each earlier cycle's `set_closure` of `settled_per_statement` (with its `end_hold`)
- Before: a qualifying $0.00 statement not older than its cycle's balance emits `set_closure` `nothing_due` (with
  `asOf` when dated); an eligible $0.00 past-due amount emits `set_closure` `settled_per_statement` as of the
  statement's date on each earlier open cycle not older than that cycle's balance. Neither looks at payments that took
  effect on or before that date and ended after it, and the combined view reads every closure as settled. So a return
  read before the $0.00 statement it postdates is hidden by the closure, while the same return read after it reopens
  the cycle (it then reads the closure as a $0.00 balance as of its date and adds the payment back).
- After: for a dated statement, before each of those closures the cycle is read as a $0.00 balance assertion of the
  statement's date would make it read (the combined view's balance branch on the state with that assertion and
  without a closure). When that reading's remaining amount is zero, the closure and its `end_hold` are emitted as today
  (a flagged payment alone does not stop the closure). When it is above zero, the statement emits `set_balance_assertion` of $0.00 as of its date for that cycle in place of the closure, and
  no `end_hold`; when that cycle is its own cycle and holds a statement's closure (`nothing_due` or
  `settled_per_statement`, the kinds `unclose` reads as a $0.00 balance; one the gate and C9 (c) have already shown
  is not newer than, nor the same figure as, this statement), it also emits `clear_closure`, so the newer $0.00
  balance stands in place of the older closure's (added at fold C1, statement closures named at the premise answers;
  D-012). A user's `skipped` closure is not lifted there. Undated statements, and the `earlier_open` cards, are
  unchanged; in the branch that closes, a $0.00 statement still replaces any closure the cycle holds, a `skipped` one
  included, as today (T-X15).
- Newly emitted: `set_balance_assertion` of $0.00 from a statement outcome, on its own cycle or an earlier one;
  `clear_closure` of an older statement closure on its own cycle with it. Newly not emitted: those closures and
  their `end_hold`, when the cycle still owes as of the statement's date.
- Relies on: the balance branch of `combineFacts`; `applyChanges` on a hypothetical state (as `correctionFacts` uses
  it today); the payment and failure dates the combined view's add-back reads (`paidOn`, a failed overlay's
  `failedOn`, an attempt's `endedOn`).
- Must keep true: 03 "Balance as of the statement": "a return dated after the statement adds its amount back"; 03
  "Arrival order never decides what happened to the money"; NOTES A30 (1): a statement's closure is a $0.00 balance as
  of its date; a $0.00 statement closes a cycle that owes nothing as of its date (S-12 A, S-14); the user's closures
  stand (A28 (1)); D-014.
