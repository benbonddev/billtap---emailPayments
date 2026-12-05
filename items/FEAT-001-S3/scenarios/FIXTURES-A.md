# FIXTURES-A: shared literals and standing assumptions for group A (S-01 to S-39)

Writer: scenario-writer, group A (the engine's decisions). Every figure in this folder was worked by hand from the
specifications and the slice's stated design choices; none comes from code. Sources cited in the scenarios:
03 = Decisions and scheduling, 05 = Testing and scenarios (catalog rows CYC/SEQ, must-not cases MN), 07 = "How a
decision is applied" and "The combined view", NOTES = `build/S3-DESIGN-NOTES.md` (section numbers as there),
HANDOFF = `FEAT-001/design/08_HANDOFF.md` (C2, C4, C4a, C5, S3).

## 1. Conventions

- Money is whole US cents. `$100.00` is `10000`. Dates are `YYYY-MM-DD`, 2026 only. Instants are
  `YYYY-MM-DDTHH:MM:SS.sssZ`.
- A scenario is a call, or several independent calls ("cases" A, B, C ...), of the pure
  `decide(DecideInput)` over the stated records and one email. Each case starts from the scenario's stated records
  and is independent of the other cases unless it says "continues". Nothing outside the stated inputs is read.
- Proposal order: one proposal per decision, in 03's order (statement, past-due, failed or returned, cancellation,
  received, scheduled, credit), each decided against the state the earlier ones leave.
- Decision key (subject.eventKey): `<eventIndex>:<kind>` when one owner is final; `<eventIndex>:owner` when several
  candidates remain (DD-47, NOTES section 4). Settled by HANDOFF C2 `eventKey` for several bindings; for several
  cycles of one bill, reading stated: NOTES section 4 "New payments" (comparing review).
- Rule IDs are the NOTES section 3 table's (`R1.copy`, `R9.auto` ...). `result` per NOTES section 6 item 15: auto,
  statement, reopen, correct, alert -> `applied`; pending -> `held`; ask, reconcile, notice -> `asked`; review ->
  `reviewed`; ignore -> `ignored`. Comparing review: every rule ID is reading stated: section 3 (with A8's fix);
  every `result` is reading stated: section 6 item 15 (C2's `result` list has no value of its own for Notice).
- Comparing review, standing readings (each scenario's review block cites "standing readings" for these): card
  kinds and card priorities are reading stated: section 6 item 18; card actions are settled by 07 "Every button has
  one action" wherever 07 has a row for the card, and otherwise reading stated: section 6 item 18; the
  `acceptedSigner` and `templateDigest` fields are reading stated: section 6 item 15 (the accepted signer's value is
  settled by 06 `acceptSigner` and 05 SIG-44); "Notice, Correct, Reopen for a failure, Statement and Ignore make no
  card" is reading stated: section 6 item 18 and section 10 (S6 builds Notice display); Alert's card is not asserted
  (see S-08).
- Occurrence key: `<billId>@<dueDate>`, for example `bill-A@2026-10-07`.
- Change notation (NOTES section 6 item 16). New records are `{local: n}` within a proposal.
  - `create_attempt{local n; billId; amountCents; effectiveDate; source; lifecycle; bindingRevision; confirmationNumber?; scheduleId?; evidence}`
  - `allocate{attempt; occurrence; amountCents}`; `reverse_allocation{allocation; reversedAt}`
  - `set_attempt_status{attempt; status; endedOn}`; `attach_evidence{attempt; observation; upgrade?}`
  - `set_settled_amount{occurrence; amountCents; basis; replacedCents}`; `apply_statement{occurrence; statementDate; expected?; minimumDue?}`
  - `set_balance_assertion{occurrence; amountCents; statementDate}`; `set_closure{occurrence; closedBy}`
  - `set_hold{occurrence; scheduledDate; attempt}`; `end_hold{occurrence}`; `put_overlay{billId; paymentId; status; evidence}`
  - `update_binding{bindingId; statementSeen}`
  - Instants a change needs (`reversedAt`) equal `now.device`. `set_hold` carries the scheduled date only; hold
    end and backup instants belong to S4 and are never asserted here.
  - Comparing review: the numbers in `{local: n}` are labels in this working. The test asserts that a change refers
    to the record created earlier in the same proposal, not the number: NOTES section 6 item 16 gives no base (pin
    removed). In every group A input `now.device` equals `now.anchored`, so `reversedAt` is the same value under
    C4a's "anchored at ingest" and under section 6 item 16's device reading.
  - Comparing review: a correction's change list (Reopen, Correct, Alert) is asserted to contain the changes the
    scenario lists. Whether it also carries `attach_evidence{attempt; obs-1}` for the correcting email is not
    asserted either way: neither the passages nor the notes say (pin removed where a scenario asserted it absent).
- "Asserted" means the test checks it. "Not asserted" means the passages and stated choices do not settle it
  (flagged `open:` in the scenario) or it belongs to another slice.
- Effects: a `monitoring_event` is asserted by kind and priority only. Mapping (NOTES section 6 item 17): Auto that
  changes a payment -> `payment_confirmed` silent; Pending and Notice -> `payment_scheduled` silent; Alert ->
  `payment_failed` high; Reopen -> `payment_reopened` high; Correct -> `payment_corrected` medium; Reconcile and
  Review -> `payment_needs_review` medium; Autopay assumed -> `payment_assumed` silent. Ask, Statement and Ignore
  raise none. Comparing review: the mapping is settled by 03 "Monitoring events". For an attach that upgrades an
  assumed or scheduled payment (rules 31 and 32), `payment_confirmed` silent is asserted: E1's outcome Auto, 03's
  table and A9 all agree. For an evidence-only attach, the event is not asserted. A9 says none, but E1 names the
  outcome Auto, and 03 "Monitoring events" raises `payment_confirmed` for "Auto", so the two stated choices
  conflict with that table (REVIEW-A). For a Notice with several candidates, the kind is settled (03 "Monitoring
  events") but the number of events and their `billId` are not asserted.
- Cards (NOTES section 6 item 18). Every Ask card is `priority: medium`; `payment_row` is `low`;
  `past_due_after_payments` is `high`. A card built from an email whose trust is not `verified_accepted` has
  `verified: false` and never a link (05 "No links from unverified mail").
- Checks after every step (05), by the short names the scenarios cite:
  TD trust direction; NL no links from unverified mail; RP replay (the stored claim, verdict and `inputs` give
  the same outcome and rule ID); AL allocation (a payment's live allocations never exceed its amount, a failed or
  cancelled payment has none live, copies never create a second payment); FM field meaning (no due amount, balance,
  scheduled amount or credit becomes a paid amount; no due or scheduled date becomes a payment date); ON one owner.
  The other five checks (linear time, backup reminders, field ownership, residency, reminder present) belong to
  other slices or to layers this group does not drive; they are not asserted here.

## 2. Calendar facts used (hand-checked)

2026-01-01 is a Thursday, so: Oct 1 Thu; Oct 3 Sat; Oct 5 Mon; Oct 12 Mon (Columbus Day, a Federal Reserve
holiday: not a banking day); Oct 19 Mon; Oct 20 Tue; Oct 21 Wed; Nov 1 Sun; Nov 11 Wed (Veterans Day);
Nov 25 Wed; Nov 26 Thu (Thanksgiving); Dec 1 Tue. Banking days after Mon Oct 5: Tue 6, Wed 7, Thu 8, Fri 9, Tue 13
(Oct 12 skipped). So the 5th banking day after Oct 5 is Oct 13. The input calendar is `{closuresAdded: [],
closuresRemoved: []}` in every scenario (Federal Reserve rule closures only).

Watch period (NOTES section 0 item 4): a payment marked on M is watched until `min(M + 35, max(nextWindowOpen, M + 14))`.

## 3. Standard records (defaults; a scenario lists only what it changes, but each inputs file also restates the
values the decision reads)

**Account** `acct-1`: provider gmail, status active, generation 1. `homeZone: America/New_York`.

**Bill `bill-A`** ("Acme Power"): status `active`; `captureComplete: true`; amount kind `fixed`, `amountCents`
10000, no range; `cardTarget` none; `lastPaid {10000, 2026-09-04}`; recurrence monthly, `cycleDays` 30; `debt` none.

**Occurrences of `bill-A`** (`key`, due date): `bill-A@2026-09-07`, `bill-A@2026-10-07`, `bill-A@2026-11-07`. Default
state of a listed occurrence: `open`; `owedCents` = the bill amount; `remainingCents` = `owedCents` (no payments);
`reconciled: false`; `uncertain: false`; `deferred: false`; `cancelling: false`; `payments: []`; `blockedBy: null`;
`userPaymentCeilingCents` = remaining. A "settled" occurrence has `state: 'settled'`, `remainingCents: 0` and one
BillTap payment named in the scenario.

**Binding `bnd-A1` revision 1** (`BindingRevisionView`): `bindingId bnd-A1`; `billId bill-A`; `accountId acct-1`;
`revision 1`; `current true`; `status active`; `senderDomain acmepower.example`; `signingDomains
[acmepower.example]`; `accountSuffix` none; `amountLocator "Payment amount"`; `statementLabel` none; `autoBasis`
none; `directoryEntryId` none; `statementSeen false`; `probation false`; `autoLevel auto` (the binding has a
recorded payment); `demotedCyclesLeft 0`; `assumeAutopay false`; `rangeIsWholeBill false`. A label binding: its
amounts have `source: locator`.

**Observation `obs-1`** (the email under test): `accountId acct-1`; `providerMessageId msg-1`; `discoveredVia
{bnd-A1, 1}`; `location inbox`; `setAsideReason` none; `copyKeys` irrelevant (`copyOf` is an input);
`verdict {class: 'verified', reasonCodes: [], verifiedSigners: [{domain: 'acmepower.example', selector: 's1'}]}`;
`sentAt` and `observedAt` as the scenario states (default `sentAt <date>T13:00:00.000Z`, `observedAt
<date>T15:00:00.000Z` of the email's sent date). `now.device = now.anchored = observedAt`.

**Claim defaults:** `currency usd`; amount `source locator` with `locatorId loc-paid` (received), `loc-sched`
(scheduled), `loc-due` (due), `loc-pastdue` (past due); `plainTextAgrees true`; `identifiers []`; no
`confirmationNumber`; no `scheduleId`. A returned, failed or cancelled claim carries its one amount with meaning
`paid` (the engine reads it "whatever its meaning", NOTES section 1 item 8) and `dateMeaning payment`, meaning
"the date the event took effect".

**DecideInput defaults:** `copyOf null`; `freshness {sequence: 7, fresh: true}`; `calendar` empty;
`pending []`; `overlays []`; `attempts []`; `allocations []`; `cycles []` (a scenario lists its stored
`CycleState`s); `host` = the listed bills.
Comparing review: `host` stands for HANDOFF C4's watch read (from the earlier of the oldest watched payment and
today - 35, through today + `cycleDays`). Several inputs omit the next occurrence that read would hold (S-07, S-09
A-C, S-11, S-16, S-17, S-18 E, S-29, S-34 C) or list one past it (S-05, S-15 A). No expected outcome depends on
it: in each case that occurrence's window opens after the claim's date, and a correction or attach resolves to the
existing payment's cycle. S-31 B, where the next cycle is the decisive control, now lists it.
A payment's `source` follows how it was accepted: `reported` only by Auto or an upgrade, `recorded` when the user
answered an Ask (03 "Autopay" table; 03 "Matching rules": a partial or a second payment asks). S-25, S-29 and S-32
were corrected to `recorded` where the rules make `reported` impossible; no outcome reads the difference.

**Standard windows** (NOTES section 4 "Windows"), monthly, no statement: opens at the later of the day after the
previous occurrence's paid mark and due date minus 21.
- `bill-A@2026-10-07`: previous (Sept) paid mark 2026-09-04 -> day after 09-05; due minus 21 = 09-16; opens 09-16.
- `bill-A@2026-11-07`: due minus 21 = 10-17 (opens 10-17 when October has a paid mark on or before 10-16).
- `bill-A@2026-09-07`: opens 08-17 (August paid 2026-08-05, day after 08-06).
A verified statement sets the window to its `statementDate` instead.

**Standard stored cycle:** a `CycleState` is listed for every occurrence that holds email state; its `dueDate`
equals the host occurrence's; `closedRedacted false`; `cycleRevision 1`; `planRevision 1`; `planDigest ""`;
other optional fields absent unless listed.

**Standard attempt:** `PaymentAttempt{revision 1, bindingRevision 1, source reported, lifecycle accepted,
firstShownAt absent, evidenceIds [obs-0]}`; **standard allocation:** `Allocation{live: no reversedAt, suspendedAt,
mergedAt}`. A scheduled attempt is tied to its cycle by its allocation (NOTES section 4 "Allocation").

## 4. Standard expected shapes, so working files can cite them

- Ignore: `changes []`, `cards []`, `effects []`.
- Ask: `changes []` (the Ask changes nothing; the answer is S6's `act`), `effects []`, one card.
- `acceptedSigner` is asserted wherever the decision's trust is `verified_accepted`: the first of
  `verifiedSigners[].domain` that is in the owner revision's `signingDomains` (lower case).
- `reasons` are asserted only where NOTES or 05 names a code (`copy`, `inherits_rejection`,
  `whole_bill_prefilled`, `not_contradicted`, `card_below_balance`); other codes are not asserted. Comparing review:
  `not_contradicted` is settled by 03 rule 6; the others are reading stated: section 3 and section 6 item 18 (A9: a
  reason code is the rule's own).
- `owner` for a correction tied to an existing payment: the test asserts the bill, the occurrence and (where the
  representation exposes it) the attempt; whether the representation is `existing_attempt` or `owner` on that
  cycle is open (see INDEX-A "Open points", O-5). Comparing review: now asserted, reading stated: A9: owner
  `{kind existing_attempt, attemptId}`, and the proposal's `occurrence` is that payment's cycle. For a correction
  tied to no payment, `owner` on the home cycle (reading stated: section 4 "Corrections"). For an attach, a receipt
  kept as evidence, a receipt after a return and a credit, the test asserts the bill and the occurrence only; the
  representation kind is not asserted (neither the passages nor the notes fix it).
- Comparing review: a statement belongs to the first occurrence due on or after its date (reading stated: A9); a
  DD-28 past-due claim takes the occurrence immediately before that one (settled: HANDOFF C4 "Past-due statements";
  02 "Statements": "counts as past due for the previous cycle").
- `replay`: every proposal's `inputs` replays to the same outcome and rule ID.
