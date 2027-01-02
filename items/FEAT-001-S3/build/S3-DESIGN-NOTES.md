# S3 design notes: choices the handoff leaves to the slice

The implementer's settlement of what `08_HANDOFF.md` C4 and slice S3 leave open, made before the build so the
scenarios can be judged against stated choices. Each is a choice inside the slice's placement, not a change to
a contract, unless it says "addition" or "exception"; those are ruled on at the slice's close. Sources: 03
(Decisions and scheduling), 05 (catalog rows), 07 ("How a decision is applied", "The combined view"), C4, C4a,
DD-06, DD-09, DD-24, DD-27, DD-28, DD-30, DD-34, DD-38, DD-42, DD-45..47, and `context/CONTRACTS.md`.

Sections 1 and 2 are the vocabulary. Section 3 is the rule table. A reader who must stay independent of the rule
table (the outcome oracle's writer) reads sections 0 to 2 only.

## 0. What S3 decides, and what it leaves to S4 and S6

1. **S3 is pure and untimed.** `decide`, `resolveOwner`, `acceptSigner`, the rule table, matching, allocation,
   balance-as-of, `cycleFacts`, `combineCycle`, `displace` and `replay` read only their arguments. No function in
   `src/engine/` reads a clock, the store or the host. Dates are compared as civil dates; "today" is never needed
   by S3 except by `displace`, which takes it as an argument (C4a: displacement uses the device date).
2. **Left to S4 (time):** the hold's end and backup instants (S3's `set_hold` carries the scheduled date only),
   telling an autopay from a one-time scheduled payment, settlement end, when Autopay assumed fires (S3 builds its
   rule row, section 3, and S4 drives it), shadow results (`autoEnabled: false`; S3 returns `applied` for Auto),
   freshness by stamp age (S3 takes `freshness: { sequence, fresh }` as an input; S4 computes `fresh` under C4a's
   no-anchor rule), the 72-hour `key_unavailable` wait, Undo periods, demotion countdown, cycle-level decisions
   (DD-22) and every deadline.
3. **Left to S6 (application):** IDs (`${decisionId}:${localIndex}`), content digests, identities, the processed
   mark, fingerprints and copy detection (S3 takes the result as `copyOf`), `guardedCommit` and reruns, the DD-27
   link commit in `reevaluate` (S3 exports the same-payment test it uses), card tokens and links, what a card's
   answer does (`act`), and DD-42's note for an unreadable bill.
4. **Pure date math is S3's even where C4a calls the event a deadline:** whether a claim's date falls in a
   window, or in a payment's watch period, is a comparison of civil dates. The watch period of a payment marked on
   date M ends on `min(M + 35, max(nextWindowOpen, M + 14))` (03 "Watch period"); M is the payment's effective
   date. S4 owns when the watch's checks stop; S3 owns whether a claim's date is inside it.

## 1. Inputs

`decide(input: DecideInput): DecisionProposal[]`, one proposal per decision, in 03's order.

```ts
interface DecideInput {
  observation: Observation;                       // stored record (C2), with id
  events: readonly {                              // the email's events, by eventIndex (DD-24, DD-47)
    eventIndex: number;
    interpretations: readonly { binding: { bindingId: string; revision: number }; claims: readonly Claim[] }[];
  }[];
  copyOf: { rejected: boolean } | null;           // identity keys matched a processed email (S6 computes)
  bindings: readonly BindingRevisionView[];       // every revision an interpretation names, and every active binding on the account
  host: readonly HostBill[];                      // the watch read of every candidate bill
  cycles: readonly CycleState[]; attempts: readonly PaymentAttempt[]; allocations: readonly Allocation[];
  overlays: readonly Overlay[]; pending: readonly PendingManualPayment[];   // of those bills
  freshness: { sequence: number; fresh: boolean } | null;                 // null: no stamp ever activated (counts as not fresh)
  calendar: { closuresAdded: CivilDate[]; closuresRemoved: CivilDate[] };  // the active directory's closures
  homeZone: IanaZone;
  now: { device: Instant; anchored: AnchoredInstant };
}
interface BindingRevisionView {                    // one revision of a binding (C4 names the type)
  bindingId; billId; accountId; revision; current: boolean;             // current: the binding's live revision
  status: 'active' | 'broken' | 'paused'; senderDomain; signingDomains; accountSuffix?;
  amountLocator?; statementLabel?; autoBasis?; directoryEntryId?;
  statementSeen; probation; autoLevel; demotedCyclesLeft; assumeAutopay; rangeIsWholeBill;
}
```

5. **An earlier revision's view** is the caller's to supply (FEAT-002 keeps revision history; S6 obligation). With
   only the current revision known, an interpretation naming an older revision is judged with the current
   revision's signing domains and probation, and `revision` reads `earlier`.
6. **Bound** means the interpretation's binding is `active` or `broken`; `paused` is not bound (03 "Turn off email
   checking: the binding pauses").
7. **Verdict.** `verified` with a signer accepted by the candidate's revision is the only trusted reading.
   `acceptSigner(verdict, b)` is true iff `verdict.class === 'verified'` and some `verdict.verifiedSigners[i].domain`
   is in `b.signingDomains` (compared lower-case). "Failed for a duplicated header" is `class: 'failed'` with reason
   code `duplicated_header` in `reasonCodes` (FEAT-002's verifier must write that code; recorded as an obligation).
   Every other non-verified class is "not verified"; `key_unavailable` is a separate value only because S4 times its
   Ask (02's table).
8. **Amount used.** A received claim uses its amount whose meaning is `paid`; a scheduled claim, `scheduled`; a
   failed, returned or cancelled claim, its one amount whatever its meaning; a credit, `credit`. An amount with
   `currency: 'unsupported'` or no `amountCents` is no amount. A received claim with no `paid` amount uses its first
   amount for display and reads "not a paid amount" (MN-27).
9. **Amount source.** `locator` is the binding's own captured label; `template` is a directory template, and it is
   **Auto-eligible** iff its `templateDigest` equals the owner revision's `autoBasis.digest`; `generic` is neither
   (MN-18, MN-40). A template binding is one with `autoBasis` or `directoryEntryId` set. A template-supplied amount
   needs a fresh stamp; on a template binding, Pending and a statement's amount need one whatever the amount's source
   (03's rows).

## 2. The facts the rule table reads (`OutcomeFacts`)

The engine reduces each decision to one `OutcomeFacts` value; `OUTCOME_RULES` reads only it. It is a union by
`role` (and `trigger` for the settlement-end row), so each role carries only the dimensions 03 gives it. The
enumerator (section 3) runs every combination of each variant.

```ts
type Trust = 'verified_accepted' | 'verified_unaccepted' | 'unverified' | 'key_unavailable' | 'dup_header';
type Mail = 'inbox' | 'spam' | 'trash' | 'set_aside' | 'copy';      // trash, set aside and copy precede spam (03 rule 1)
type Owner = 'one' | 'early' | 'several' | 'none';
interface Common {
  trigger: 'claim'; trust: Trust; mail: Mail; bound: boolean; revision: 'current' | 'earlier';
  owner: Owner; uncertain: boolean; agrees: boolean;
}
type Source = 'label' | 'template_fresh' | 'template_stale' | 'other_template' | 'generic';
type OutcomeFacts =
  | Common & { role: 'received';
      relation: 'new' | 'same_payment' | 'user_payment_same' | 'user_payment_differs' | 'other_accepted'
              | 'failed_on_or_before' | 'failed_after';
      source: Source; paid: boolean;
      match: 'equal' | 'in_range_on' | 'in_range_off' | 'below' | 'above' | 'out_of_range' | 'no_basis';
      history: boolean; demoted: boolean }
  | Common & { role: 'scheduled'; source: Source; templateBinding: boolean; stampFresh: boolean;
      money: 'equal' | 'in_range' | 'below' | 'above' | 'no_basis'; current: boolean }
  | Common & { role: 'statement'; templateBinding: boolean; stampFresh: boolean;
      amount: 'none' | 'generic' | 'qualifying' | 'qualifying_zero' }
  | Common & { role: 'failed' | 'returned' | 'cancelled'; probation: boolean;
      link: 'one' | 'several' | 'none'; cycle: 'open' | 'closed'; coverage: 'covered' | 'uncovered';
      target: 'scheduled_or_assumed' | 'accepted'; dateKnown: boolean }
  | Common & { role: 'past_due'; probation: boolean; cycle: 'open' | 'closed'; contradicts: boolean }
  | Common & { role: 'credit'; matchesPayment: boolean }
  | Common & { role: 'other' }
  | { trigger: 'settlement_end'; setting: boolean; checkCovers: boolean; failureClaim: boolean;
      stampOk: boolean; uncertain: boolean };
```

Meanings, each derived by the engine from the inputs (sections 4 and 5):

- `owner`: the final owner count of 03 "Who owns a claim" after the suffix rule; `early` is one owner as an early
  payment. For a correction it is the count of bills whose payments or cycles could own it.
- `uncertain`: the owner's occurrence has `uncertain: true`, or its bill has `captureComplete: false` (DD-42; S3
  treats an unreadable bill as uncertain, so it gets no protection-removing outcome; S6 adds the note).
- `agrees`: the claim's `plainTextAgrees`.
- `relation` (received): how the receipt relates to payments already known (section 4, "Relations").
- `source`: section 1 item 9, with stamp freshness folded in: `template_fresh` / `template_stale` is an
  Auto-eligible template under a fresh / stale stamp; `other_template` a template that is not Auto-eligible.
- `paid`: the amount used has meaning `paid`.
- `match`: section 4, "Matching". `in_range_on` / `in_range_off` is a usual-range match with the owner revision's
  `rangeIsWholeBill` on / off.
- `history`: the owner revision's `autoLevel` is `auto` (the binding has a recorded payment).
- `demoted`: `demotedCyclesLeft > 0`.
- `money` (scheduled): section 4, "The hold's amount".
- `current` (scheduled): no claim of this email or a stored current decision cancels or changes this scheduled
  payment (03 "Still current"). In S3 it is false only when the same email also carries a cancellation tied to it.
- `stampFresh` (scheduled, statement): `freshness?.fresh === true`.
- `amount` (statement): `qualifying` when a `due`, `statement_balance` or `minimum_due` amount comes from the owner's
  label or an Auto-eligible template; `qualifying_zero` when that amount is exactly $0.00; `generic` for any other
  amount; `none` for no amount.
- `link`: how many payments a failure, return or cancellation could belong to (section 4, "Corrections").
- `cycle`: the state of the cycle the claim corrects before it is applied: `closed` when its combined remaining
  is $0 with no flagged payment, or it is closed by `closedBy`; otherwise `open`.
- `coverage`: whether the cycle's other counted payments still cover it once the linked payment (and, by DD-30,
  its user-entered pair) is taken out.
- `target`: whether the linked payment is scheduled or assumed, or an accepted reported, recorded or manual one.
- `dateKnown`: false only for a return or failure dated by its sent time, after the cycle's statement date, on a
  cycle with a balance assertion (03 "Balance as of the statement").
- `contradicts` (past due): the past-due amount exceeds the counted payments that took effect after the statement
  date (03 "Statements"; SEQ-13).
- `matchesPayment` (credit): its amount equals an accepted payment of the owner's bill whose watch period covers
  the credit's date, or it names that payment's confirmation number.
- `settlement_end` facts (S4 drives this trigger): `setting` is the binding's `assumeAutopay`; `checkCovers` a
  completed check through settlement's end with spam and no coverage gap; `failureClaim` a failed, returned or
  cancellation claim for the payment; `stampOk` a label binding or a fresh stamp.

Not dimensions: identifier meaning acts only through `owner` (the suffix rule, enumerated in the owner tests);
the copy flag, trash and set-aside are one `mail` dimension because 03 rule 1 decides all three the same way
before spam is read (a copy in spam is a copy).

## 3. The rule table (`OUTCOME_RULES`)

First match decides; the order is 03's. `C` is the correction kinds {failed, returned, cancelled, past_due}. Rule
IDs are stable.

| # | Rule ID | Outcome | When |
| --- | --- | --- | --- |
| 1 | `R1.trash` | ignore | mail trash |
| 2 | `R1.copy` | ignore | mail copy (reason `copy`; param `inherits_rejection` when `copyOf.rejected`) |
| 3 | `R1.set_aside` | ignore | mail set_aside |
| 4 | `R2.spam` | ignore | mail spam, unless role ∈ C and trust verified_accepted |
| 5 | `R3.duplicated_header` | ignore | trust dup_header |
| 6 | `R4.unbound` | ignore | not bound |
| 7 | `R4.other` | ignore | role other |
| 8 | `R4.earlier_sender` | ignore | revision earlier and role ∉ C |
| 9 | `R4.credit.ask` | ask | role credit, trust verified_accepted, matchesPayment, owner one |
| 10 | `R4.credit.ignore` | ignore | role credit |
| 11 | `R5.review` | review | role ∈ C, owner ≠ none, and (trust ≠ verified_accepted or probation) |
| 12 | `R6.no_owner` | ignore | role ∈ C, owner none |
| 13 | `R6.several` | reconcile | role ∈ C and owner several, or role ∈ {failed, returned, cancelled} and link several |
| 14 | `R6.date_unknown` | reconcile | role ∈ {failed, returned}, link one, not dateKnown |
| 15 | `R6.failed.reopen` | reopen | role ∈ {failed, returned}, link one, cycle closed, uncovered |
| 16 | `R6.failed.correct` | correct | role ∈ {failed, returned}, link one, cycle closed, covered |
| 17 | `R6.failed.reconcile` | reconcile | role ∈ {failed, returned}, link none, cycle closed |
| 18 | `R6.past_due.reopen` | reopen | role past_due, owner one, cycle closed, contradicts |
| 19 | `R6.cancelled.reopen` | reopen | role cancelled, link one, cycle closed, target scheduled_or_assumed |
| 20 | `R6.cancelled.accepted` | reopen | role cancelled, link one, cycle closed, target accepted, uncovered |
| 21 | `R6.cancelled.correct` | correct | role cancelled, link one, cycle closed, target accepted, covered |
| 22 | `R6.open.alert` | alert | role ∈ C, cycle open (past due: with contradicts) |
| 23 | `R6.not_contradicted` | ignore | role ∈ C |
| 24 | `R7.unverified` | ignore | role statement, trust ≠ verified_accepted |
| 25 | `R7.ambiguous` | ignore | role statement, owner several |
| 26 | `R7.no_owner` | ignore | role statement, owner none |
| 27 | `R7.statement` | statement | role statement |
| 28 | `R8.pending` | pending | role scheduled, trust verified_accepted, owner one, not uncertain, agrees, money ∈ {equal, in_range}, current, source ∈ {label, template_fresh}, and (not templateBinding or stampFresh) |
| 29 | `R8.notice` | notice | role scheduled, owner ∈ {one, early, several} |
| 30 | `R8.no_owner` | ignore | role scheduled |
| 31 | `R9.same_payment` | auto | role received, relation same_payment, trust verified_accepted, owner one |
| 32 | `R9.user_payment` | auto | role received, relation user_payment_same, trust verified_accepted, owner one |
| 33 | `R9.kept_as_evidence` | ignore | role received, relation failed_on_or_before |
| 34 | `R9.unverified_evidence` | ignore | role received, relation ∈ {same_payment, user_payment_same, user_payment_differs}, trust ≠ verified_accepted |
| 35 | `R9.auto` | auto | role received, relation new, trust verified_accepted, owner one, not uncertain, agrees, paid, source ∈ {label, template_fresh}, match ∈ {equal, in_range_on}, (history or (source template_fresh and match equal)), not demoted |
| 36 | `R9.ask` | ask | role received, owner ∈ {one, early, several} |
| 37 | `R9.no_owner` | ignore | role received |
| 38 | `RA.assumed` | autopay_assumed | trigger settlement_end, setting, checkCovers, not failureClaim, stampOk, not uncertain |
| 39 | `RA.backup_ask` | ask | trigger settlement_end |

Rule 28's source condition reads: a scheduled amount from the owner's label or an Auto-eligible template under a
fresh stamp (02 "The final owner's rules": a hold is an automatic action), and a template binding's stamp fresh (the
Pending row). Rule 35's `owner one` excludes `early` (MN-15, MN-68), and its
match excludes everything but an exact remaining or an in-range amount with the setting on (MN-61).

**Recorded exceptions to the 03 oracle.** The S3 ship criterion allows a first-match outcome that violates its 03
row only with a recorded decision. These are the ones this design makes, each ruled at the slice's close:

- **E1 (attach, rules 31 and 32):** a verified receipt that the same-payment test ties to a known payment (an
  email payment, or the user's own entry) is applied to it as evidence with outcome Auto, not a new payment: 03
  "How emails relate" (same payment), "A verified receipt for the same cycle and amount as a payment the user
  marked by hand ... attaches", SEQ-10, CYC-06, CYC-39. The Auto row's "exactly one bill and open cycle", "amount
  matches the remaining" and "no other accepted payment" are read against the payment it attaches to.
- **E2 (rules 33, 34):** a receipt tied to a failed payment and dated on or before the failure, and an unverified
  receipt about a known payment, are kept as evidence and change nothing: Ignore (03 "Watch period", "An unverified
  receipt is kept as evidence and changes nothing"; SEQ-39). The Ignore row does not list them.
- **E3 (rules 12, 26, 30, 37):** no owner is Ignore, logged (03 "Who owns a claim": "No owner ... is logged and
  changes nothing"). The Ignore row does not list it.
- **E4 (rule 14):** a return whose date can't be told against the statement goes to Reconcile (03 "Balance as of
  the statement"), though it is tied to one payment. So does a past due whose statement date can't be read, on a
  closed cycle or an open one holding a payment (03 "Statements": "When the dates can't be read, Ask"; A19, A20).
- **E5 (rules 13, 20, 21):** a cancellation is treated as a failure of the payment it cancels when that payment was
  accepted (03 "Failed and cancelled are final"), and an ambiguous one reconciles; 03's Reopen row names only a
  cancellation of a scheduled or assumed payment, and its Correct and Reconcile rows only failed or returned claims.
- **E6 (rule 4, rule 2 of 03):** none: kept literal.
- **DD-28** (handoff): a past-due statement is two claims; the statement claim never carries a past-due amount above
  $0.00, and the past-due claim decides on the paid cycle before the statement's.
- **E7 (rule 9):** a verified credit matching a payment asks only with one owner; with several it is Ignore (03 rule
  4 reads one bill).

**The enumerator** runs every combination of every `OutcomeFacts` variant (section 2's domains; about 3.2 million
for `received`, far fewer for the rest), evaluates every rule, and checks: exactly one first match (the last rule
of each role is unconditional for it); the first match's outcome satisfies an independent oracle of 03's "All of
these must hold" table, written from 03's text by a hand that has not read this section or `rules.ts`, except for
combinations covered by a recorded exception (each exception is a predicate in the test, named E1..E7 or DD-28);
an overlap (two matching rules whose 03 rows both hold) is reported, and the test asserts the report equals the
recorded list, which is empty at the start.

## 4. Ownership, relations and money

**Suffix rule** (03 "Only a biller account rules out"; MN-58). The distinct `biller_account` identifier values of
the event's claims (all interpretations): exactly one value rules out every candidate revision whose
`accountSuffix` is set and differs (string equality after trimming); two or more differing values, or none, rule
nothing out. `funding`, `processor_customer` and `unknown` never rule out.

**Candidates.** Every bound revision named by an interpretation of the event, plus every other active binding of
the account whose sender domain equals the observation's discovering binding's (twin bindings, 03), each judged
with its own interpretation (an active binding with no interpretation of its own does not read the email and is
not a candidate). Discovery is provenance only: the candidate list is sorted by `(billId, bindingId)` before
anything reads it, so the result does not depend on which search found the email (BND-19, DD-24).

**One owner per event** (DD-47). Per candidate: corrections resolve to the payment or cycle they correct; new
payments to an open cycle; statements to the statement's cycle. The candidates left with an owner decide it: one
→ that owner, its claims keyed `eventIndex:kind`; several → one decision keyed `eventIndex:owner`, decided with
`owner: 'several'` and the role of the first reading in the order failed, returned, cancelled, past_due, received,
scheduled, statement, credit, and `trust` verified_accepted only if every remaining candidate accepts the signer;
it records no payment and holds nothing (rules 13, 25, 29, 36). None left → `owner: 'none'`.

**Windows** (03 "Check windows"). A cycle's window opens at its `statementDate` (addition, section 9) when a verified
statement set one; otherwise at the later of the day after the previous occurrence's paid mark (its latest counted
payment's date) and D − 21 for a monthly bill, or D − round(0.7 × `cycleDays`) for any other frequency. A date d is
"in" a cycle's window when the window opened on or before d.

**New payments** (received with relation `new`, scheduled). Among the bill's open cycles (combined not settled, host
state not `canceled`): those whose window opened by the claim's date. One → `one`. Two or more → `candidates` over
those cycles (CYC-05: Ask which month). None → the oldest open cycle as `early` (MN-68). No open cycle at all → for a
received claim, the latest cycle whose window opened by its date and has an accepted payment, with relation
`other_accepted`; otherwise `none`.

**Relations** (received), checked in this order against the candidate's bill:

1. **Confirmation number.** An attempt (not withdrawn) with the claim's confirmation number: failed or cancelled →
   `failed_on_or_before` when the claim's date is on or before its `endedOn`, else `failed_after` (SEQ-35, SEQ-39);
   scheduled or accepted → `same_payment`.
2. **Same payment** (03 "How emails relate"), with no conflicting confirmation number (both set and different; a
   schedule ID never conflicts with a transaction ID): an accepted reported or recorded attempt of equal amount with
   effective dates within 5 calendar days; a scheduled or assumed attempt of equal amount dated from 2 days before
   its date through the end of the 5th banking day after it (the input's calendar). Exactly one → `same_payment`;
   several → `other_accepted`. "Same cycle" is the matched attempt's cycle: the test never re-assigns a receipt to a
   later cycle (MN-16).
3. **A failed payment** of equal amount with no conflicting confirmation number, dated within 5 days of the
   receipt: as in step 1 (SEQ-39's undated-number case).
4. **The user's entries.** The receipt's home cycle is the latest occurrence whose window opened by its date (the
   earliest one when none has). A BillTap payment on it, without a confirming overlay and not excluded by DD-34, of
   equal amount within 5 days → `user_payment_same`; any other BillTap payment on it → `user_payment_differs`
   (SEQ-21).
5. **Another accepted email payment** on the home cycle → `other_accepted` (SEQ-14, SEQ-19).
6. Otherwise `new`.

**Corrections** (failed, returned, cancelled). Candidates are the candidate bill's attempts, restricted for an
earlier revision to attempts with that `bindingRevision` whose watch period covers the claim's date (03 "An earlier
sender"; BND-18). Linked: the attempt with the claim's confirmation number (or schedule ID, for a cancellation),
else the accepted (or, for a cancellation or failure of a scheduled payment, scheduled) attempts of equal amount,
dated on or before the claim, within 35 days, with no conflicting number. Exactly one → `link: 'one'`, owner its
cycle (its live or latest allocation); several → `several`; none → `none`, owner the home cycle. MN-03: a correction
is never matched by the copy or same-payment tests.

**Matching** (received, 03 "Matching rules"), against the owner cycle before the claim, with R its combined
remaining (section 5):

- **Fixed or statement-backed** (the cycle has an expected or settled amount or a balance assertion, or the bill's
  amount kind is `fixed` or `unset`): A = R > 0 → `equal`; A < R → `below` (a card bill whose cycle has a minimum due
  and A ≥ it gets the `card_below_balance` card); A > R → `above`.
- **Variable** (`varies`), no statement history (`statementSeen` false): within the user's range when set, else
  within ±15% of the last paid amount, bounds inclusive in integer cents (100·A between 85·L and 115·L) →
  `in_range_on` / `in_range_off` by `rangeIsWholeBill`; outside → `out_of_range`; no range and no last paid →
  `no_basis`.
- **Variable with statement history** and no statement this cycle → `no_basis` (CYC-26).

**The hold's amount** (scheduled): the same comparison against R, with `in_range` regardless of the usual-range
setting (03's hold rule does not read it); `below` and `above` are Notice (MN-05).

**Expected amount** (statement). A card bill (`cardTarget` set) with target `minimum_due` takes the minimum due as
expected (basis `minimum_due`); otherwise the statement balance, else the amount due (basis `statement`). A minimum
due is kept as `minimumDue` whenever present (CYC-03, exercise 39). An expected amount, or an explicit $0.00 that
closes the cycle as `nothing_due` (CYC-18), needs `amount: qualifying(_zero)`, `agrees`, not `uncertain`, and a fresh
stamp on a template binding; otherwise the statement only opens the window (03 freshness; DD-42; MN-40).

**Old open cycles** (CYC-29, CYC-30). A verified statement carrying an explicit $0.00 past-due amount from an
Auto-eligible template with a locator ID, under a fresh stamp, closes each earlier open cycle whose due date is
before the statement date as `settled_per_statement`, with no payment; on a card bill whose target is the
statement balance it asks instead (`earlier_open` card).

**Balance as of the statement** (past due). The past-due claim sets the balance assertion `{ amount, statementDate }`
on its cycle when it reopens or alerts (03 "Balance as of the statement" is unconditional); not contradicted sets
nothing. The statement date is the claim's effective date whatever its `dateMeaning`.

**Allocation.** Auto allocates the receipt's whole amount to its cycle; Pending and a verified single-owner Notice
allocate the scheduled amount, which counts only once the attempt is accepted (a scheduled attempt is tied to its
cycle by its allocation, since `PaymentAttempt` names no occurrence). A failure or cancellation reverses the
attempt's live allocations (never deletes them).

## 5. The combined view (`cycleFacts`, `combineFacts`, `combineCycle`)

10. `combineCycle(host, view: EmailDerived<EmailCycleView>): EmailDerived<CombinedCycle>` unboxes and calls
    `combineFacts(host, facts)`, where `EmailCycleFacts` is `EmailCycleView` without `card`, `link` and `undoUntil`.
    `cycleFacts(occurrence, records)` builds the facts from stored records; S6's `cycleViews` adds cards and links
    to the same mapping. So the engine's remaining and every surface's remaining are one computation (DD-06).
11. **`CombinedCycle`** = `{ owedCents, remainingCents, settled, countedPayments, flaggedPayments,
    notYetScheduledCents, totalsCents, basis: 'closed' | 'balance' | 'expected' | 'billtap' }`.
12. **Record mapping.** An email payment row per (attempt, allocation on this occurrence), at the allocation's
    amount: live → `accepted` (if the attempt is accepted); reversed with the attempt failed or cancelled → that
    status with `endedOn`; scheduled attempts are not rows; withdrawn ones go to `withdrawnPayments`; suspended
    allocations go to `needsPlacing` of every other open occurrence of the bill; merged ones are rows with
    `linkedTo`. `expected` is the settled amount (basis `user` read as `whole_bill`) else `CycleState.expected`;
    `balanceAsOf` the assertion; `closed` the `closedBy` reason, or `details_removed` when `closedRedacted`;
    `scheduled` the sum of verified scheduled attempts allocated here, dated at the latest; `toCheck`
    `openRedacted.paymentsToCheck`; `manualPayments` the pending payments recorded with a payment ID, with their
    `countedEmailPayments`.
13. **Arithmetic**, 07 steps 1 to 8 with DD-38 and DD-45: BillTap payments take an overlay's amount and date; a
    failed overlay or `toCheck` makes one count nothing; accepted email payments count unless linked; an unlinked
    BillTap payment without an overlay and an accepted email payment of equal amount within 5 days count once (the
    BillTap one), paired greedily by date then ID, never a pair DD-34 excludes; manual email payments count and never
    pair. Closed → $0, settled. Balance → balance + payments dated on or before the statement date that ended after
    it − counted payments dated after it. Expected → expected − counted. Otherwise BillTap's side − counted email
    payments BillTap does not hold, where BillTap's side is DD-45's: reconciled → `remainingCents` plus the amounts of
    BillTap payments that no longer count or were reduced, capped at `owedCents`; else $0 if a BillTap payment with
    intent `settled` still settles, else `owedCents` − its counted payments. P (intent settled) still settles iff it
    counts at its own amount and every payment of either side dated on or before it counts at its full amount (not
    failed, cancelled, withdrawn, displaced to `needsPlacing`, or reduced). Floors at $0. Settled = $0 and nothing
    flagged. Not yet scheduled = remaining − scheduled, floored at $0. Totals = counted payments.
14. **Owed** reported: the expected amount when there is one, else BillTap's `owedCents`; $0 when closed.

## 6. What a proposal carries

15. **`DecisionProposal`** as C4 gives it, plus `subject`, `billId`, `occurrence` (D-007's additions), `candidates`,
    `acceptedSigner`, `ownerLocator` and `templateDigest`. `result`: auto, statement, reopen, correct, alert →
    `applied`; pending → `held`; ask, reconcile, notice → `asked`; review → `reviewed`; ignore → `ignored`. Notice is
    `asked` because it is shown on the bill for the user and changes no money or hold.
16. **`Change`** (exact list; S6 maps each to record writes, and the engine's own `applyChanges` applies the same
    list to its in-memory state between an email's claims): `create_attempt`, `attach_evidence` (adds the
    observation to an attempt; with `upgrade` it becomes accepted and reported, CYC-39), `set_attempt_status`
    (failed or cancelled, `endedOn`), `allocate`, `reverse_allocation`, `suspend_allocation`, `reallocate`,
    `set_settled_amount`, `apply_statement` (statement date, expected, minimum due), `set_balance_assertion`,
    `set_closure`, `set_hold` (scheduled date and attempt; S4 adds the instants), `end_hold`, `put_overlay`,
    `update_binding` (`statementSeen`). New records are referred to as `{ local: n }` within a proposal and
    `{ proposal: i, local: n }` across proposals of one call; S6 gives them `${decisionId}:${n}`. Not produced by the
    engine: `create_pending_manual_payment`, `supersede_decision`, `close_card`, `mark_processed`, `put_fingerprint`
    (S6, by `act` and ingest); `put_card` is the proposal's `cards` list. Instants a change needs (`reversedAt`,
    `suspendedAt`) take `now.device` (C4a: event-time writes use the device).
17. **Effects**: `monitoring_event` with 03's kind and priority: auto and attach that changes a payment →
    `payment_confirmed` (silent); pending and notice → `payment_scheduled` (silent); alert → `payment_failed` (high);
    reopen → `payment_reopened` (high); correct → `payment_corrected` (medium); reconcile and review →
    `payment_needs_review` (medium); autopay assumed → `payment_assumed` (silent).
18. **Cards** (`CardSpec`: kind, billIds, occurrences, actions, amountCents, paidOn, verified, priority, wording
    reason code and params, the attempt and options it concerns):

| Decision | Card | Actions | Priority |
| --- | --- | --- | --- |
| Auto creating a payment | `payment_row` | undo, remove | low |
| Ask, several bills | `two_bills` | pick, reject | medium |
| Ask, several cycles of one bill | `two_cycles` | pick, reject | medium |
| Ask, early | `early_payment` | record, reject | medium |
| Ask, below | `partial` | record_partial, whole_bill | medium |
| Ask, below at or above the minimum on a card | `card_below_balance` | paid_minimum, record_partial, whole_bill | medium |
| Ask, user_payment_differs | `receipt_differs` | update_entry, separate_payment, reject | medium |
| Ask, other_accepted | `another_payment_email` | same_payment, separate_payment | medium |
| Ask, failed_after | `receipt_after_return` | record, reject | medium |
| Ask, in_range_off, out_of_range, no_basis | `ask` (reason `whole_bill_prefilled` for in range and no basis) | record, whole_bill, record_partial, reject | medium |
| Ask, any other | `ask` | record, reject | medium |
| Ask, credit | `refund_matches` | still_paid, not_paid | medium |
| Review | `failure_unverified` | didnt_go_through, did_pay | medium |
| Reconcile | `which_payment_failed` | didnt_go_through, reject | medium |
| Reopen for a past-due amount | `past_due_after_payments` | didnt_go_through, will_pay | high |
| Statement asking about an earlier cycle | `earlier_open` | i_paid, not_yet, skip | medium |
| Displacement | `displaced_payment` | pick, reject | medium |
| Autopay backup Ask | `autopay_unconfirmed` | record, not_yet | medium |

    An unverified email's card has `verified: false` and never a link (05 "No links from unverified mail"). Notice,
    Correct, Alert, Reopen for a failure, Statement and Ignore make no card.

## 7. Displacement (DD-09)

19. `displace({ bills, cycles, allocations, attempts, watchRead, window, today }): { proposals, moves }`. An
    occurrence is displaced when its stored `CycleState.dueDate` is on or after `today`, inside the watch read's
    `window`, it holds email state (a live allocation, an expected or settled amount, a balance assertion, a
    closure or a hold), its bill is in the read with status other than `deleted` or `canceled`, and its key is
    absent from the read. With a `replaces` lineage naming it, the result is a **move** (not a decision: a plain write
    that re-keys its allocations and moves its CycleState fields to the new key); otherwise one proposal per payment
    with live allocations there: `suspend_allocation` for each, `end_hold`, `displacedAt` on its cycle, and a
    `displaced_payment` card offering the bill's open occurrences (subject `cycle`, prompt `displaced_payment`,
    `attemptId`). The return type adds `moves` to C4's `DecisionProposal[]` (a structural change recorded here): a
    lineage move asks nothing, so it is not one of 03's outcomes. Re-deciding claims with reason `cycle_changed` is
    S6's (`reevaluate`).

## 8. Replay and `DecisionInputs`

20. **`DecisionInputs`** = `{ version: 1, facts: OutcomeFacts, context }`, where `context` is the normalized part of
    `DecideInput` this decision read, as the state its claim saw (after earlier claims of the email): the candidate
    revisions, the host facts of the candidate bills, their cycles, attempts, allocations, overlays and pending
    payments, `copyOf`, freshness, the calendar closures, home zone and both instants. `replay(claims, verdict,
    inputs)` rebuilds the input from the context and runs the same per-decision pipeline, returning outcome and rule
    ID; the test replays every decision every S3 test produces and compares. The C2 `inputs` field gets a schema
    (addition, section 9): `version`, `facts` (strict), `context` (JSON, checked by `replay`).

## 9. Additions to C2 and other recorded changes

- **`CycleState.statementDate?: CivilDate`** (addition): the date of the verified statement that opened the cycle's
  window. C2 has no field for it, and 03's window and S4's checks need it.
- **`Decision.inputs`** tightened from plain JSON to the schema above (CONTRACTS.md, S2 obligation).
- **`Change` kinds** `attach_evidence` and `apply_statement` added to the handoff's list; `put_card` is the `cards`
  list (section 6).
- **`displace` returns `{ proposals, moves }`** (section 7).
- **Oracle exceptions E1..E7** (section 3).

## 10. Obligations this slice places on others

- **S4:** fills `set_hold`'s instants, decides autopay versus one-time (needs a claim field or a binding fact: S4's
  design choice), computes `freshness.fresh` under C4a, drives `RA.*`, adds shadow results and the `key_unavailable`
  wait, and decides when a correction's watch period has ended for scheduling (S3 compares dates only).
- **S6:** supplies `copyOf`, earlier revisions' views, and stored decisions' supersede; maps `Change`s to records
  with `applyChanges`; builds Notice display from Notice decisions (no card); adds DD-42's note; links (DD-27) with
  the engine's same-payment test.
- **FEAT-002:** the verifier writes reason code `duplicated_header`; the binding history keeps revision views.

## 11. Amendments made while building (before the scenarios gate passed)

Each settles a point the notes above left open or got wrong; the comparing scenario review classifies against
this version.

- **A1. Scheduled relation.** `ScheduledFacts` gains `relation: 'new' | 'same_payment'`: a scheduled claim naming a
  known scheduled or accepted payment by schedule ID, or matching a scheduled one by amount and date, is that
  payment. New rule `R8.same_payment` (before `R8.pending`): Ignore, reason `already_known`, attaching the email
  as evidence when verified. A repeated "your payment is scheduled" notice never creates a second scheduled
  payment. **Exception E8** to the 03 oracle (the Ignore row does not list it).
- **A2. Candidates come from interpretations only.** An active binding with no interpretation of its own does not
  read the email (section 4 "Candidates"); twin bindings reach the engine as interpretations from the evidence
  seam. The "same sender domain" clause is dropped.
- **A3. Auto on a variable bill** with no statement, expected or settled amount writes `set_settled_amount` with
  basis `assumed_from_range` and `replacedCents` = BillTap's `owedCents` for the occurrence (03 Auto row; CYC-37).
- **A4. DD-30 in the correction's changes.** When the failed or cancelled payment is one transfer with a user's
  entry (linked, or paired by the combined view's same-payment pairing), `set_attempt_status` also records
  `linkedPaymentId`, and a `failed` overlay is written on the entry with the claim's date; the pair then adds back
  once after a statement.
- **A5. `Decision.inputs` stays plain JSON in the record codec** (S2's settled store fixtures write `inputs: {}`);
  the engine's `decodeDecisionInputs` checks a stored value (version 1, facts within the domains, every context
  part) before replay. This replaces section 9's "tightened" line.
- **A6. Displacement:** `displace` also takes `now` (the instant written as `suspendedAt` and `displacedAt`). The
  first picker of an occurrence carries its `end_hold` and `set_displaced`; an occurrence with email state but no
  live payment is a move to itself that only ends the hold and marks it displaced; an occurrence already marked
  displaced is not displaced again; a bill absent from the read is never displaced.
- **A7. Small readings:** the user's range is inclusive at both ends; `closedRedacted` wins over `closedBy`
  (`details_removed`); a settled amount with basis `assumed_from_range` keeps that basis in the facts; pairing
  takes email payments in (date, ID) order, each paired with the earliest (date, ID) eligible BillTap payment;
  a watch period with no next occurrence in the read ends 35 days after the mark; a BillTap payment's intent is as
  the host reports it (scenarios name it).
- **A8. What the oracle run settled** (the independent oracle in `src/engine/__tests__/oracle.ts`, written from
  03's text only, enumerated against the table). One rule fix: `R6.past_due.reopen` no longer requires owner
  `one` (owner `none` and `several` are decided by rules 12 and 13 before it, so an `early` owner fell through to
  Ignore). The recorded exceptions are now E1 to E5 and E7 to E20, each a predicate in
  `outcomeTable.test.ts` with its 03 source: E9 (disagreeing parts or BillTap's uncertainty keep an email from
  Auto and a hold: 02 "One interpretation", DD-42), E10 (a failure tied to a scheduled or assumed payment follows
  coverage: 03 "A failure tied to a payment"), E11 (a correction several bills could own reconciles), E12 (a
  returned claim alerts on an open cycle: 03 rule 6), E13 (no bound binding reads the email: Ignore), E14 (an
  earlier sender only corrects), E15 (rule 6's "otherwise: Ignore, not contradicted"), E16 (a verified correction
  in spam from a binding on probation: Review, rules 2 then 5), E17 (a duplicated header: Ignore whatever the
  claim, rule 3), E18 (the backup Ask at settlement's end, 03 "Autopay"), E19 (a receipt dated after its
  payment's failure asks, 03 "Watch period"), E20 (a hold rests only on the owner's label or an eligible template
  under a fresh stamp, 03 "The final owner's rules"); E7 now also covers a credit not verified by its owner.
  Recorded overlaps of 03's own rows, each resolved by 03's order: O1 (rule 1 against every row: only Auto names
  "not a copy"), O2 (spam against the credit Ask), O3 (duplicated header against Notice), O4 (Review against
  Ignore for an unverified past-due statement), O5 (Reconcile against Alert), O6 (Pending against Notice's "or
  the stamp is stale" on a label binding).
- **A9. Readings writer A asked about:** an attach raises `payment_confirmed` only when it upgrades a scheduled or
  assumed payment; a statement belongs to the first occurrence due on or after its date; `trash` reaches the
  table only (stored observations are inbox or spam); an explicit $0.00 statement records expected $0.00 and
  closes the cycle `nothing_due`; a correction tied to one payment has owner `existing_attempt` and the proposal's
  occurrence is that payment's cycle; the Reconcile card lists the candidate payments and "None of these" is
  `reject`; an early Notice records the scheduled payment and its allocation (one owner, as an early payment); the
  `earlier_open` card is in the statement's proposal; a reason code is the rule's own (`reason` in
  `OUTCOME_RULES`); Alert on a cycle with one tied payment marks it failed or cancelled and reverses its
  allocations; a receipt kept as evidence writes no change (the stored observation is the evidence); the
  confirming overlay of `R9.user_payment` carries no amount or date.
- **A10. Item 12, made exact** (the group B comparing review found its wording ambiguous): an attempt whose
  `source` is `scheduled` is never an `emailPayments` row, whatever its lifecycle (07's `source` allows only
  reported, recorded and assumed, and C7 adds manual); while its lifecycle is `scheduled` its live allocation
  counts toward `scheduled`, and once cancelled or failed before acceptance it shows in no row (the read log keeps
  it). A scheduled attempt upgraded by a receipt has source `reported` and is a row.
- **A11. After the group A comparing review.** (1) A signature mismatch (02's `failed` without a duplicated header)
  is its own trust value, `mismatch`: never verified, and `R9.unverified_evidence` no longer applies to it, so a
  mismatched receipt about a known payment asks with unverified wording instead of being kept silently (MN-45,
  SIG-02); E2 is narrowed accordingly. (2) Every Auto, an attach included (E1), raises the silent
  `payment_confirmed` (03 "Monitoring events": "Auto or a recorded Ask"); this replaces A9's "only when it upgrades".
  (3) An Alert makes no card in the engine's proposal; 07 "Reminders" makes an Alert an attention item carrying a
  `CardToken`, and C7's `CardKind` has no Alert kind, so how `attention()` presents an Alert is S6's (obligation).
- **A12. After the group B tests.** (1) In the combined view a BillTap payment counts for nothing, and stops
  settling, when its linked email pair has failed or been cancelled, even before the failed overlay is written (C4's
  settle table: "an overlay, or its linked pair"; DD-30); its failure date is the pair's `endedOn`. (2) A lineage
  move (section 7) also carries the displaced cycle's own email-side fields (statement date, expected and minimum
  due, settled amount, closure, balance assertion, redaction and hold fields) to the replacing occurrence, through a
  new `Change` kind `move_cycle_state`; the old key keeps its record, emptied of those fields and marked displaced.
- **A13. After the group A tests.** (1) `end_hold` is proposed only for a cycle that holds a hold (its stored
  `holdEndsAt` or `backupReminderAt`), on every route that closes, reopens or alerts (03 "Closing a cycle by any
  route ends every hold"); a cycle with no hold gets no change. (2) A new payment that several open cycles of one
  bill could own is no single owner (DD-47): one decision keyed `eventIndex:owner`. (3) The Reconcile card lists
  the tied candidates, or when none is tied, the cycle's accepted email payments. (4) A Notice several bills could
  own raises one silent `payment_scheduled` per candidate bill (03 "Monitoring events"). (5) **The cycle a receipt
  is about** (section 4 "Relations", steps 4 and 5) is the latest occurrence whose window opened by the receipt's
  date and whose window has not closed by it (D+5, 03 "Check windows"); a receipt dated after a paid cycle's D+5
  and before the next window opens relates to no earlier entry and is placed by "Oldest open cycle first" as an
  early payment (CYC-44).
- **A14. Dispute 1 (S-23 against S-31; REVIEW-A).** The scenario reviewer found the two settled scenarios in conflict
  and moved S-31's dates (every outcome stands), and found A13 (5) too broad: the window limit applies only to a
  receipt that differs from the user's entry and to another accepted email payment. A receipt of equal amount
  within 5 days of a user's entry attaches to it on whatever cycle and whatever the window (03 "How emails relate";
  SEQ-10). Built so.
- **A15. Code review cycle 1** (`build/S3-REVIEW.md`). (1) Only a paid amount ties a receipt to a known payment,
  and a confirmation-number match with another amount is not the same payment (it asks). (2) A receipt about a
  scheduled or assumed payment has relation `confirms_scheduled` and upgrades it (rule `R9.same_payment`) only with
  the Auto row's evidence conditions: a paid amount from the owner's label or an Auto-eligible template under a
  fresh stamp, agreeing parts, BillTap certain, not demoted; `R9.user_payment` needs the same; otherwise it asks
  (`another_payment_email`). (3) A receipt of equal amount within 5 days of a user's entry is about it whether or
  not email already confirmed it; an entry that failed (its overlay, or its DD-30 pair) is a failed payment for the
  receipt (kept, or `receipt_after_return`). (4) Each claim of a single owner's event, other than the statement and
  past-due pair, is resolved on its own against the state it is decided in. (5) A confirming overlay with no amount
  or date does not take an entry out of the combined view's pairing. (6) A correction tied to a payment already
  failed or cancelled is kept as evidence (new rule `R6.already_ended`, exception E21, facts gain `ended`). (7)
  "Still current" reads only the candidate's own claims of the event, so replay reads what the decision read.
  (8) A Reopen of a cycle closed by a reason clears the closure (new `Change` kind `clear_closure`). (9) A
  reference to a record created earlier in the same call is `{ proposal, local }`; an `allocationId` may still
  name a provisional ID `@<proposal>:<local>`, which S6 maps (obligation). Also: a Notice several cycles of one bill
  could own raises `payment_scheduled`, and `ownerLocator` and `templateDigest` come from the amount decided on.
- **A16. Code review cycle 2, and the receipt's cycle re-grounded.** (1) **One rule for the cycle a receipt not tied
  to a known payment is about** (`assignReceipt`; replaces section 4 "Relations" steps 4 and 5 and "New payments"
  for receipts, and A13 (5)): the oldest open cycle whose window has opened by its date (several: each could own
  it); when none has, a paid cycle whose window still holds the date (opened, not past D+5); otherwise the oldest
  open cycle as an early payment; with no open cycle, the latest cycle whose window opened. Then, on that cycle, a
  user's entry gives `user_payment_differs` and another accepted email payment `other_accepted` (both ask), else the
  receipt is new. (2) A correction from an earlier sender is matched against the payments of the revision its
  interpretation names, even when only the current view is supplied. (3) `set_closure` for `settled_per_statement`
  carries the statement's date, kept as `CycleState.closedAsOf` (addition to C2); coverage and Reopen read such a
  closure as a $0.00 balance as of that date. (4) A receipt on a deferred occurrence, or one marked to cancel, asks
  (03 "Bill edits"; folded into the received facts' `uncertain`). (5) `CardSpec.payments` names the user's entry a
  card concerns.
- **A17. Code review cycle 3.** (1) "Still current" reads every claim the email gives for the candidate's bill, in any
  event (`Candidate.emailClaims`; recorded in `DecisionContext.otherEvents` for replay); a failure or cancellation
  that names a payment the same email schedules (by schedule ID, else amount) has `link: 'same_email'` and is kept
  as evidence (rule `R6.same_email`, exception E22), and a Notice of a payment the same email cancels records
  nothing scheduled. This replaces A15 (7). (2) Unclosing keeps the newer statement's balance. (3) A cancelled host
  occurrence never takes a receipt. (4) A different receipt about a payment the user undid or removed asks. (5) A
  cancellation reopens a cycle only when it is no longer covered (`R6.cancelled.reopen` reads coverage); covered,
  whatever it cancelled, it is Correct and a closure stands (E5 widened). (6) A merged allocation counts only as the
  user's entry it merged into.
- **A18. Code review cycle 4: one rule for "a claim is about a payment already known".** The relation tests that
  receipts had are applied to every claim kind. (1) A scheduled notice is that payment, kept as evidence
  (`R8.same_payment`), when it names a known attempt by schedule ID or confirmation number, matches a scheduled one
  of equal amount on the same date, an accepted one of equal amount within 5 days, or the user's entry of equal
  amount within 5 days. (2) A failure, return or cancellation names a scheduled claim of the same email
  (`namesScheduled`) only by schedule ID or confirmation number, or the same amount on the same date; "still current"
  reads the same predicate, for failed, returned and cancelled alike. (3) Confirming a scheduled payment whose
  cycle's window has not opened by the receipt's date is an early payment (asks). (4) The Reconcile card also lists
  the cycle's user entries (`payments`). (5) The decision context records every binding of the candidate bills and
  the other events they read.
- **A19. Code review cycle 5.** (1) A failure or cancellation also matches a scheduled payment of equal amount
  dated within 35 days either side of it (a payment cancelled before it goes out; 05 ROLE-09). (2) A notice naming
  a scheduled payment with another amount or date changes it: the old schedule is cancelled, its allocation
  reversed and its hold ended, and the notice is decided on its own (`CandidateResolution.replaces`). (3) Only a
  statement or sent date opens a window (`apply_statement.statementDate` optional); a past due dated only by a due
  date reconciles (`R6.past_due.date_unknown`; `PastDueFacts.dateKnown`). (4) A failed overlay speaks for a user's
  entry whatever its position. (5) A credit is tested against the user's entries too (within 35 days after one).
  (6) `DecisionContext.unitOwner` records the unit's owner as the event gave it; replay rebuilds that unit.
- **A20. Code review cycle 6.** (1) **One rule for a statement's date** (`statementDateOf`): only a statement or sent
  date is the date a statement's balance is as of; a due date never stands for it. A claim dated only by its due date
  opens no window (A19 (3)), writes no balance assertion and settles no earlier cycle. A past due with no readable date
  is read against every payment the cycle holds, as if the statement came first; on a closed cycle, or an open one
  holding a payment (`PastDueFacts.paymentsHeld`, new), it asks (`R6.past_due.date_unknown`, now on either cycle;
  E4); on an open cycle holding none it alerts without asserting a balance. An explicit $0.00 past due on such a
  statement asks about each earlier open cycle (`earlier_open`, reason `earlier_open_date_unknown`) instead of
  settling it. (2) A notice changes a known scheduled payment (A19 (2)) only when it states a usable amount and a
  scheduled date; naming the payment without them, it is that payment, kept as evidence. (3) The paid-cycle fallback
  of A16 (1) takes a receipt only for a cycle holding a payment (the user's or an accepted email one); a cycle closed
  without one (skipped, settled per statement, nothing due) never takes it, so the receipt belongs to the oldest
  open cycle as an early payment. A new receipt placed on a cycle that is not open asks (folded into the received
  facts' `uncertain`, as A16 (4); E9). (4) With no single owner, the picker card carries the amount and date of a
  claim of the kind decided, not the event's first claim.
- **A21. Code review cycle 7: the relation rules re-grounded.** The recurring class (how corrections, notices and
  receipts relate to known payments and dates) recurred in cycle 7, so `owner.ts`'s relation rules were checked in one
  pass against 03 "How emails relate", "Who owns a claim", "Watch period" and "Statements", rather than patched at the
  reported sites. The common root: each relation test read only part of what BillTap knows about payments, though 03's
  payment attempt is "one transfer, which several claims can describe" ("A payment the user marks by hand is an
  attempt too"; "Arrival order never decides what happened to the money"). Every relation test now reads the same
  known payments: stored email attempts, the user's entries, the payments and failures the same email reports, and
  failures read earlier that tied to no payment (`EngineState.reportedFailures`, new and optional; S6 supplies them).
  The rules, as re-grounded: (1) **Corrections** tie by confirmation number or schedule ID whatever their kind; else by
  amount and date, to an accepted payment, email or the user's, that the failure follows within that payment's watch
  period (03 "Watch period and corrections"; `watchEndsFor`, replacing the flat 35-day lookback for accepted payments),
  or to a scheduled one within 35 days either side (A19 (1)); an entry that is one transfer with an email attempt
  counts once, as that attempt; a cancellation that fits a scheduled payment is that payment (03's Reopen row; E5).
  Tied to the user's entry, the entry is marked failed (a failed overlay) and coverage decides Reopen or Correct as for
  any payment; ambiguous, Reconcile lists entries and email payments alike. Then a payment this email reports,
  scheduled (A17) or received (`namesReceived`: confirmation number, or the same amount with the receipt on or before
  the failure and within 35 days), is `same_email`, kept as evidence. (2) **Receipts** tie to a reported failure (the
  email's own, or one read earlier) as to a failed payment: by confirmation number, or with no conflicting one the
  same amount dated from 35 days before it to 5 after; on or before it, kept as evidence; after, asks (03 "Watch
  period", "Same day"). (3) **Notices**: one naming a failed or cancelled payment is that payment, kept as evidence
  (failed and cancelled are final); "still current" also reads failures read earlier. (4) **Credits** tie to the
  user's entry within its watch period, as to an email payment (03 rule 4). (5) **The balance's date**: a return dated
  only by when it was sent is read against the date the cycle's balance is as of, the later of its balance assertion
  and the statement that settled it (`balanceAsOf`), the same date coverage reads (03 "Balance as of the statement").
  Not changed by the pass, and recorded as an assumption: a schedule ID names one scheduled transfer, never a series.
- **A22. Code review cycle 8: A21's known-payment set completed, and claims ordered by when they were sent.** (1) A
  payment that has already failed or been cancelled is matched by amount and date as it was before it ended (one that
  had gone out, by its watch period; one that never went out, within 35 days either side), so a second notice of one
  failure ties to it and is kept as evidence (`R6.already_ended`), as an ended user's entry already was. (2) A claim's
  number that names no email payment rules none of the user's entries out: entries carry no numbers, so there is no
  conflicting one (03 "no conflicting confirmation number"). (3) 03: "Each claim keeps three times ... when the email
  was sent ... Arrival order never decides what happened to the money." `DecideInput.observation.sentAt` (optional; S6
  supplies the observation's) and `PaymentAttempt.noticeSentAt` (optional, addition to C2; written by `create_attempt`
  for a scheduled payment) let a notice change a known schedule (A19 (2), A20 (2)) only when it was not sent before the
  notice the schedule rests on; an older one is that payment as it then stood, kept as evidence. With either time
  unknown, a notice that states a change still changes it (A19), so S6 owes both times.
- **A23. Code review cycle 9.** (1) **A changed schedule is the same payment** (03 "Same payment": "Claims attach to
  one payment attempt, whose status follows its latest effective claim"): a notice that changes a known scheduled
  payment now reschedules that attempt (new `Change` kind `reschedule_attempt`: amount, date, the notice's sent time,
  evidence), reversing its old allocation and ending its old hold, then allocating and holding it again as the
  notice's outcome allows. This replaces A19 (2)'s cancel-and-create, which left a cancelled twin sharing the schedule
  ID and number. An identifier that names a live payment and an ended one names the live one. (2) A return ties only
  to a payment whose date has come: money that never went out cannot come back (a failure or cancellation still ties
  within 35 days either side, A19 (1)). (3) A receipt ties to a reported failure (A21 (2)), and a failure to a receipt
  the same email reports (`namesReceived`), by the watch-period rule a stored payment gets, not a flat 35 days, so
  the order the two are read in decides nothing. (4) **The user's entry as it stands** (`entryNow`): every relation
  test matches the entry's amount and date after the user's own correction (an overlay), as the combined view counts
  it; and putting a confirmation or failure overlay keeps the corrected amount and date of the overlay it replaces.
- **A24. Code review cycle 10 (folded after the ceiling; not yet reviewed).** (1) **The user's correction of an entry
  is read from whichever overlay carries it** (`correctionFor`: the latest amount and date any of its overlays holds,
  failed or not), by the combined view and by every relation test (`entryNow`) alike, and an overlay the engine puts
  keeps it whatever its status, so a failure never erases what the user said the payment was. (2) The combined view's
  add-back (03 "Balance as of the statement") adds back the entry as corrected, as it counts it. (3) A past due on a
  statement older than the one the cycle's balance already rests on (`balanceAsOf`) contradicts nothing: it never
  reopens a cycle a newer statement settled nor replaces a newer balance (03 "A newer statement replaces the
  assertion"; "a later past-due statement reopens it").
- **A25. Code review cycle 11.** (1) A statement older than the one the cycle already rests on (its stored
  `statementDate`) changes nothing about that cycle: no window, expected amount or `nothing_due` closure; the newer
  stands (03 "A newer statement replaces the assertion"), as A24 (3) holds for a past due. (2) A receipt that confirms
  a scheduled payment counted on no cycle (a notice moved it where several cycles could own it, A23 (1)) places it as
  a new receipt would be placed (`assignReceipt`): on one cycle it is allocated there as it is upgraded (`places`);
  with several, it asks which (`two_cycles`). A confirmed payment is never left uncounted (principle 3).
- **A26. Code review cycle 12.** (1) A25 (2)'s "counted on no cycle" means every allocation reversed: a suspended
  (DD-09) or merged allocation is still placed, by its picker or merge, never again by a receipt. (2) A receipt that
  places such a payment gets a new receipt's checks: placed on a cycle not open, or one already holding a payment, it
  asks (`other_accepted`, naming the payment); with several cycles, the `two_cycles` card names the payment to place.
  (3) A reschedule ends the hold on the cycle the payment leaves (its live allocation's). (4) A statement whose date
  can't be read, on a cycle that already rests on a dated statement, is treated as older (A25 (1)): it changes nothing
  about that cycle, so an undatable statement never silences the reminder.
- **A27. Code review cycle 13: one rule for what a cycle's balance rests on.** The recurring class (statement-borne
  evidence about a balance read out of date order; A24 (3), A25 (1), A26 (4)) is re-grounded. (1) **A cycle's balance
  rests on the newest statement evidence it holds** (`balanceRestsOn`): its own statement's date, its balance
  assertion's, or the statement that settled it. A statement-borne claim older than that, or one whose date can't be
  read, changes nothing about the cycle's balance (`olderThanBalance`; 03 "Arrival order never decides what happened to
  the money"; "A newer statement replaces the assertion"). Every such claim reads the one test: a past due (it
  contradicts nothing, replacing A24 (3)'s comparison; an undatable past due is still asked about, 03 "Statements"); a
  statement's expected amount, minimum due and "nothing due" closure on its own cycle; and an explicit $0.00 past due's
  settling of, or asking about, each earlier open cycle, each judged by that cycle's own evidence. A statement's date
  still opens its cycle's window unless a newer statement of the same cycle did (A25 (1)): a past due or a settlement
  opens none. (2) A cycle holding only a statement's date or a minimum due holds email state, so displacement moves it
  (DD-09; `MOVED_FIELDS` already carries both).
- **A28. Code review cycle 14.** (1) **A newer statement replaces what an older one wrote** (the other half of A27):
  a statement not older than anything the cycle's balance rests on, setting an amount owed, lifts the "nothing due"
  an older statement closed the cycle with (03 "A newer statement replaces the assertion"). The user's closures stand.
  (2) **One test for every receipt counted on a cycle** (`heldPayment`): a cycle holding the user's entry or an
  accepted email payment that the receipt does not attach to by the same-payment test asks (`user_payment_differs`,
  `other_accepted`; 03 "How emails relate"). A new receipt, one that places a payment (A26 (2)) and one that confirms
  a scheduled or assumed payment (`confirmChecks`, which also asks when the cycle, apart from that payment, is not
  open) all read it. (3) A card tracked by its statement balance expects the statement balance, else the amount due;
  a minimum alone never stands for it (03 "Enough money": "the amount the user tracks"; S3 notes, "Expected amount").
  (4) **One rule for the cycle a past due concerns** (`pastDueCycle`): the latest occurrence due before its date, the
  one before the cycle its statement names or, when none follows, the occurrence it resolved to, so a past due on a
  one-time bill or a final cycle is never left without an owner. (5) A receipt confirming a scheduled or assumed
  payment is matched against what the cycle owes apart from that payment; below or above a fixed or statement-backed
  amount it asks (03 "Partial payments", "Overpayment"), and on a variable bill with no statement its Auto writes the
  same settlement at the paid amount as a new receipt's (`variableSettlement`; 03 Auto row). A variable range keeps
  E1's reading (the payment was matched when it was scheduled).
- **A29. Code review cycle 15.** (1) A28 (5)'s settlement is written only "with the user's setting on" and the amount
  in the usual range (`variableSettlement` matches the amount itself, against the cycle apart from a payment being
  confirmed; 03 "Variable bills"; the Auto row): otherwise a confirmed payment counts toward the balance and settles
  nothing. (2) A28 (4) for a past due that shares its event with a statement: when no occurrence follows the
  statement, the event resolves by its past due and the statement is decided with no owner (a statement belongs only
  to an occurrence due on or after its date). (3) An ended or withdrawn payment is one row per cycle in the combined
  view, from the allocation that last held it there (live, else the one reversed last), so a return adds back its
  amount once. (4) **"Same payment … for the same cycle"** on receipts: within 5 days of a payment counted on one
  cycle, a receipt whose own date already falls in a later open cycle's window (`assignReceipt`) could be either, so it
  asks (`other_accepted`, naming the payment; 03 "Possible match"); one inside the paid cycle's window stays that
  payment's evidence. A scheduled notice keeps the cycle-blind test (a wrong hold is the riskier error). (5) **The
  user's entries that still stand** (`liveEntries`): one that failed (its overlay or its DD-30 pair) is no accepted
  payment for the held-payment test (A28 (2)) or the paid-cycle fallback.
- **A30. Code review cycle 16.** (1) **A statement's closure is a $0.00 balance as of its date, whatever closed the
  cycle** (`statementClosure`): "nothing due" on the cycle's own statement keeps that statement's date
  (`closedAsOf`, as "settled per statement" already did, A16), and coverage, the date test (`balanceAsOf`) and Reopen
  read both closures alike, so a payment returned or cancelled after the $0.00 statement adds its amount back and
  reopens the cycle, one dated on or before it stays in the balance, and one dated only by a later sent time
  reconciles (03 Statement row, "Balance as of the statement"). A closure whose statement gave no readable date can't
  show the failed payment was in its $0.00, so a failure or return tied to one payment there reconciles (E4). (2)
  **Several of the user's entries** that still stand, each the same payment as a receipt, are several payments it
  could belong to: it asks, naming them (`other_accepted`, `payments`), as step 2 does for email payments (03
  "Possible match"); an entry is never chosen by reading order. (3) A29 (3) completed: an ended or withdrawn payment
  is one row in all, on the cycle whose allocation last held it across all its allocations, so a payment that moved
  between cycles adds nothing back to the cycle it left.
- **A31. Code review cycle 17: A30's extensions carried to every path they reach.** (1) **A cancellation of an
  accepted payment is that payment's failure for the date test too** (E5): rule 14 (`R6.date_unknown`) reads it as a
  failure or return, so on a cycle a statement closed without a readable date, or dated only by a sent time after the
  date the balance is as of, it reconciles (03 "Balance as of the statement"; Reconcile: "nothing changes until
  answered"). A cancelled scheduled payment never went out and keeps rules 19 and 21. `dateKnown` (section 2) is read
  for that cancellation as for a return. (2) **Every entry a receipt ties to counts, standing or ended**: step 4 ties
  the receipt to all the user's entries of equal amount within 5 days; several, of either kind, ask, naming them
  (sorted, so the host's order of cycles or payments decides nothing; principle 3); exactly one is decided as before
  (ended: a failed payment; standing: that payment, or the later cycle's ask of A29 (4)). (3) **The class re-grounded: the host's order of a
  cycle's entries never decides which payment a claim is about** (principle 3). Every reading of the user's entries
  goes through one stable order (`entriesInOrder`: date paid, then ID), as cycles (`occurrencesInOrder`) and email
  payments (`billAttempts`) already did: receipts, the held-payment test, notices, corrections and credits alike; and
  a credit that could refund several entries names them all (03 rule 4, "Possible match"), as a correction already
  did (`link: several`).

## Amendments A32 to A36 (outer cycle 19, 2026-12-31)

Full text: `../cycle19/DISPOSITIONS.md`, with `../cycle19/RULING-S-87.md` and `../cycle19/RULING-REPORT.md`.
- **A32** a mark keeps the confirmation number and the schedule ID of the emails that confirmed it.
- **A33** a scheduled or assumed payment and the user's mark may be one transfer.
- **A34** the biller's months go by the biller's due dates; `HostOccurrence.originalDueDate` is a read for Phase 2.
- **A35** one payment counted on two months: the later month asks.
- **A36** an ended payment gives way to the one standing payment.

## Amendments A37 to A40 (outer cycle 20, 2027-01-01)

Full text: `../cycle20/RULING-S-88.md` (second form, governs), `../cycle20/DISPOSITIONS.md`, `../cycle20/RULING-REPORT.md`.
- **A37** an autopay that the biller moves by a few days stays on its month, and A33 counts from its first notice.
- **A38** a receipt beside an unconfirmed mark of its amount on another month, up to 10 days before it, asks: the same payment, or a second one?
- **A39** a card's amount is the figure the user tracks; another figure stands in only until that one is known.
- **A40** what a reading leaves out is added back to BillTap's own remaining amount.

## Amendments A41 and A42 (outer cycle 21, 2027-01-02)

Full text: `../cycle21/DISPOSITIONS.md`.
- **A41** two payments with different confirmation numbers don't attach by themselves, for the user's mark as for an email payment, unless the user has said they are one. It doesn't prove two payments (A43).
- **A42** a later month that could own a receipt counts also where there are several.

## Amendment A43 (outer cycle 22, 2027-01-02)

Full text: `../cycle22/DISPOSITIONS.md`. Before a receipt pays another month by itself, and another month holds a payment of its amount within five days, BillTap asks: the same payment, or a second one? Whatever the numbers.
