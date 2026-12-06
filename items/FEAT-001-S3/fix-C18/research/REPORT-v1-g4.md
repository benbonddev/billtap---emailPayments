NOTE ON DELIVERY: the Write tool refused `out/REPORT.md` ("Subagents should return findings as text, not write report files"), so I did not write any file. I did not route around the refusal. The three output files are given inline below: REPORT, FOLLOWUP, RESULT. The caller should persist them to `/home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/65-plan2-v1-g4/out/`. Files written: none. Only scratch files exist, in `/tmp/g4work`, a disposable copy that holds two throwaway probe tests. The roots are untouched; `git status` was clean.

(Coordinator note under D-010: the worker's RESULT and FOLLOWUP texts are transcribed to `dispatch/65-plan2-v1-g4/out/RESULT.md` and `research/FOLLOWUP-v1-g4.md`; its REPORT text follows verbatim.)

# REPORT: Group 4, cards: what they name, and what makes them stale

Revision read: `f91b06bc17197723cd85dcfa5470a7666c38262e` (`git rev-parse HEAD`).
Roots: SRC = `/home/claude/billtap---emailpayments-src/src`; CTX = `.../context`; DES = `/home/claude/billtap---emailpayments-design`. In DES, HANDOFF = `FEAT-001-design-08_HANDOFF.md`, DECISIONS = `FEAT-001-design-04_DECISIONS.md`, NOTES = `FEAT-001-S3-DESIGN-NOTES.md`.

Runs: `npm ci --ignore-scripts` and `npx jest` in `/tmp/g4work`, a copy outside the roots. The engine's output was used only to show what the code builds, never as a figure a governing text requires.

Naming facts the missions asked for:
- `CardSpec`, `DecisionProposal`, `Change` and `CombinedCycle` are in `SRC/engine/types.ts`.
- `SRC/core/types.ts` defines `OccurrenceKey`, `PaymentId`, `EmailPaymentRef` and `CardToken`.
- `SRC/app/types.ts` defines the public `Card`.
- There is no `engine/effects.ts` and no `engine/records.ts`. The cited `effects.ts` is `SRC/store/effects.ts`. The cited `records.ts` is `SRC/records/records.ts`.
- The cited `effects.ts:115-118` holds the `Allocation` case. The `PaymentAttempt` case is `effects.ts:108-114`.

Allocation states used below: live (no `reversedAt`, `suspendedAt` or `mergedAt`), suspended, reversed, merged, or none.
- The user's own entries (`PaymentId`) have no Allocation records. They sit on the host occurrence that lists them (`SRC/ports/host.ts:22-27`). Their state is an `Overlay`.
- Allocations belong to `PaymentAttempt` ids (`records.ts:122-126`).

## M10 · every `CardSpec` producer and the occurrences it lists

**Reach.**
- Producers are enumerated.
- The relation between listed occurrences and allocation state is derived from reading each resolver and `applyChanges`.
- Cases marked [probe] were reproduced in `/tmp/g4work`.

**Producers.** Only `SRC/engine/decide.ts` and `SRC/engine/displace.ts` build a `CardSpec`.
- Of the 24 `CARD_KINDS` (`records.ts:24-30`), 16 are produced: `payment_row`, `which_payment_failed`, `failure_unverified`, `two_bills`, `refund_matches`, `two_cycles`, `another_payment_email`, `receipt_differs`, `receipt_after_return`, `early_payment`, `card_below_balance`, `partial`, `ask`, `earlier_open`, `past_due_after_payments`, `displaced_payment`.
- 8 are produced by no code: `autopay_unconfirmed`, `re_ask`, `reopened_after_delete`, `offer_assume_autopay`, `offer_usual_range`, `catch_up_row`, `passive_receipt`, `payment_refused`.
- The rule `RA.backup_ask` (reason `autopay_unconfirmed`, `rules.ts:208`) needs `trigger: 'settlement_end'`. `decide.ts:187,194,202` only ever set `trigger: 'claim'`.

**The cited `decide.ts:524` holds no card.** It is the `DecisionProposal.candidates` field. It is `optionsOf(single)` only when `single.cycles !== undefined`, and `[]` otherwise. Line 527 is `cards: built.cards`. Single-owner cards are built in `buildProposal` (`decide.ts:573-646`) and its helpers.

**How a card's occurrence is chosen.** Every `decide.ts` card comes from one `CandidateResolution` (`owner.ts:40-60`). `res.occurrence` is "the cycle the event concerns (for an existing payment: its cycle)" (`owner.ts:44`). For an attempt, that cycle is `occurrenceOfAttempt` (`relate.ts:94-98`):
1. the occurrence of the first LIVE allocation in input-array order;
2. otherwise the occurrence of the LAST allocation in input-array order, whatever its state (reversed, suspended or merged);
3. otherwise `undefined`.

`cycleFacts` places an ended payment's row by a different rule, `lastHeld` ranked by `reversedAt` (`combine.ts:293-298`).

**Table of producers.** Abbreviations: `occ` = `occurrences`, `att` = `attempts`, `pay` = `payments`, `opt` = `options`.

| # | Card kind | Site | Reached when | `occ` | `att` | `pay` | `opt` | Allocation state of named payment vs listed `occ` |
|---|---|---|---|---|---|---|---|---|
| 1 | `payment_row` | `decide.ts:753-756` (`autoChanges` R9.auto branch, 746-750) | a new Auto payment | `[res.occurrence]` | `[{local:0}]`, the attempt created in the same proposal | none | none | The attempt gets one allocation `{local:1}` on `res.occurrence` (`decide.ts:750`). It is live on the listed occurrence by construction. |
| 2 | `which_payment_failed`, single owner | `decide.ts:607-615` | rules R6.several (link several), R6.date_unknown, R6.failed.reconcile, R6.past_due.date_unknown (`rules.ts:82-125`) | `[occ ?? res.occurrence]`, where `occ` is `occurrenceForUnit` (`decide.ts:221`): `res.occurrence`, or `pastDueCycle` for past-due | `res.attemptIds` if non-empty or `res.paymentIds` defined; otherwise `acceptedOn(occ)`, the accepted email payments live on `occ` (`decide.ts:648-650`) | `res.paymentIds` if defined; else, when `attemptIds` is empty, `entriesOn(bill, occ)`: every entry the host lists on `occ` (`decide.ts:653-656`) | none | Link `one`: the occurrence of the attempt's live allocation, or its array-last allocation if none is live (`owner.ts:668-673`). Link `none` or past-due: the lists are read off `occ`, so they agree. Link several: only `occurrences[0]` is listed (`owner.ts:679-686`), see disagreement case 2. |
| 3 | `failure_unverified`, single owner | `decide.ts:616-623` | R5.review (`rules.ts:76-80`) | `occ === null ? [] : [occ]` | `res.attemptIds` | `[res.paymentId]` if defined, else `res.paymentIds`, else none | none | Same resolvers as #2. Past-due lists the previous cycle and names no payment. |
| 4 | `two_bills` | `decide.ts:679-684` (`several()`) | owner kind `several`, outcome ask | options' occurrences, not de-duplicated | none | none | one `{billId, occurrence}` per candidate, from `r.cycles ?? [r.occurrence]` (`decide.ts:672`) | Names no payment. |
| 5 | `failure_unverified` / `which_payment_failed`, several owners | `decide.ts:686-691` | outcome review / reconcile | same as #4 | none | none | same as #4 | Names no payment even when a candidate has `attemptIds` or `paymentIds`. A candidate whose correction is link several contributes only its first occurrence, because `r.cycles` is unset. |
| 6 | `refund_matches` | `decide.ts:769-771` (helper `card()`, 766-768, sets `[res.occurrence]`) | credit claim, R4.credit.ask | `[res.occurrence]` | the matched accepted attempt (`owner.ts:704-715`) or `[]` | `res.paymentId` or `res.paymentIds` (`owner.ts:720-735`) | none | Attempt: live, else array-last, cycle. Entries: `res.occurrence` is the first refunded entry's cycle, while `paymentIds` can span cycles. |
| 7 | `two_cycles` | `decide.ts:774-780` | received claim with several open cycles (`res.cycles`, `owner.ts:526-527`) | `res.cycles` | only when `res.places === true`: the scheduled attempt the receipt would place | none | one per cycle | `places` is set only when the attempt has no allocation with `reversedAt` undefined (`owner.ts:392-393`). Its allocations are none or all reversed, never live, suspended or merged (NOTES A26 (1), lines 686-687). The reversed ones sit on the cycle it was moved off, which may or may not be among `res.cycles`. |
| 8 | `another_payment_email` (relations same_payment, confirms_scheduled, user_payment_same) | `decide.ts:784-788` | R9.ask | `[res.occurrence]` | `res.attemptIds` | `entry` spread (`decide.ts:765`) | none | Live (else array-last) cycle, except: (a) `confirms_scheduled` with `places` (`owner.ts:392-402`) lists where the receipt would place it, and the attempt has no live allocation; (b) `confirmChecks` (`owner.ts:372-384`) names `[a.id, ...accepted on the checked cycle]`, so the named payments are on two cycles. |
| 9 | `another_payment_email` (relation other_accepted) | `decide.ts:792-794` | withdrawn (`owner.ts:423-433`); number with other amount (434-443); several same-payment attempts (444-457); `laterCycle` (449-452, 243-251); several entries or `laterCycle` for an entry (480-515); `heldPayment` (348-364) | `[res.occurrence]` | `res.attemptIds` | `entry` spread | none | Disagrees in `laterCycle` [probe P3], in several same-payment attempts (the first one's cycle only), in several entries [probe P1], and in withdrawn (array-last of reversed allocations). Agrees in `heldPayment`, which reads the checked cycle. |
| 10 | `receipt_differs` | `decide.ts:789-791` | `user_payment_differs` | `[res.occurrence]` | none, even when `confirmChecks` set `attemptIds` | `[res.paymentId]` | none | The entry is on the checked cycle, which is `res.occurrence`. The confirmed scheduled attempt is not named. |
| 11 | `receipt_after_return` | `decide.ts:795-797` | `failed_after` | `[res.occurrence]` | `res.attemptIds` | `entry` spread | none | An ended attempt has its allocations reversed (`decide.ts:319-333`). The listed cycle is the array-last allocation's. For an ended entry, its host occurrence. |
| 12 | `early_payment` | `decide.ts:801-804` | `res.early` | `[res.occurrence]` | none | `entry` spread | none | A confirmed early scheduled attempt is not named. |
| 13 | `card_below_balance` | `decide.ts:809-811` | `match === 'below'` on a card bill with minimum | `[res.occurrence]` | none | `entry` spread | none | No payment named except an entry on `failed_on_or_before`. |
| 14 | `partial` | `decide.ts:812-814` | `match === 'below'` otherwise | `[res.occurrence]` | none | `entry` spread | none | same as 13 |
| 15 | `ask` (3 reason variants) | `decide.ts:816-824` | remaining R9.ask | `[res.occurrence]` | none | `entry` spread | none | same as 13 |
| 16 | `earlier_open` | `decide.ts:919-925` (loop starts 915) | an Auto-eligible statement with explicit $0.00 past due, on a statement-balance bill or with the statement date unreadable | `[o.key]`, one card per earlier open cycle | none | none | none | The cycle is `isOpen` and may hold live allocations (partial payments) or entries. None are named. |
| 17 | `past_due_after_payments` | `decide.ts:942-947` | R6.past_due.reopen | `[occ]`, the previous cycle | none | none | none | The cycle is closed with counted payments live on it (`rules.ts:122-125`). None are named. |
| 18 | `displaced_payment` | `displace.ts:85-89`, proposal 90-95 | one per attempt with live allocations on a displaced cycle `cs` | the bill's occurrences with `state === 'open'` in the watch read (`displace.ts:73`). The guard at `displace.ts:57` means `cs.occurrence` is never among them. | `[{id: attemptId}]` | none | the same open occurrences | The attempt's live allocations on `cs.occurrence` are suspended in the same proposal (`displace.ts:79`). They sit on a key that is neither listed nor offered. Test pin: "Offers O1 and O3, never CS2's own key" (`displace.test.ts:98`). |

Kinds #6 to #15 come from `askCard` (`decide.ts:760-826`). Kinds #6 to #15 list a single occurrence (`decide.ts:767`) except `two_cycles`.

**Disagreement cases.** In each, a named payment's allocations (or an entry's host cycle) are not on the listed occurrence.
1. Two entries on two cycles [probe P1].
   - Setup: `p-1` ($50, 2026-11-10) on NOV; `p-2` ($50, 2026-11-12) on DEC; a $50 receipt dated 2026-11-11.
   - Result: rule R9.ask, card `another_payment_email`, `occurrences:[NOV]`, `payments:[p-1,p-2]`, `attempts:[]`.
   - DEC is not listed. Code: `owner.ts:480-515` (`first = tied[0]`).
2. A failure linked to two accepted attempts on two cycles [probe P2].
   - Setup: `att-1` live on NOV, `att-2` live on DEC, same amount.
   - Result: R6.several, card `which_payment_failed`, `occurrences:[NOV]`, `attempts:[att-1,att-2]`.
   - The proposal's `owner` is `{candidates, options:[NOV,DEC]}`. `proposal.occurrence` is NOV. `proposal.candidates` is `[]`.
   - The proposal's `owner` carries both cycles and the card carries one.
   - Code: `owner.ts:679-686`, `decide.ts:554-566`, `decide.ts:524`.
3. `laterCycle` [probe P3].
   - Setup: `att-1` ($100) live on NOV, NOV settled, DEC open with its window opened, a $100 receipt dated 2026-11-12.
   - Result: card `another_payment_email`, `occurrences:[DEC]`, `attempts:[att-1]`. The attempt's live allocation is on NOV, which is not listed.
4. `places` and `confirmChecks`: see rows 7 and 8.
5. An attempt whose allocations are all suspended (after displacement) resolves to its array-last allocation's cycle (`relate.ts:94-98`). That is the displaced key, absent from the host read. A later claim that resolves to that attempt (for example `resolveCorrection` link one, `owner.ts:668-673`) would list it. Derived, not reproduced.
6. Ended attempts: `cycleFacts` uses `lastHeld` (`combine.ts:293-298`) and `occurrenceOfAttempt` uses array-last. They can name different cycles for an attempt reversed on more than one cycle. Derived, not reproduced.

**The `displaced_payment` card (`displace.ts:85-89`).**
- Fields: `billIds:[bill]`, `actions:['pick','reject']`, `priority:'medium'`, `wording.reasonCode:'displaced_payment'`, `attempts`, `options`.
- `amountCents` is the sum of that attempt's live allocations on `cs.occurrence` only (`displace.ts:84`). [probe P4]: a $40 payment with $10 live on the displaced cycle and $30 live on O1 gave one card with `amountCents:1000` and `occurrences:[O1,O3]`. Its $30 allocation on O1 stays live.
- `paidOn` is `attempt.effectiveDate` when the attempt record is found (`displace.ts:87`).
- `verified` is `attempt?.source === 'reported'` (`displace.ts:87`).
- Cards are not limited to accepted attempts. `here` takes every live allocation on `cs.occurrence` (`displace.ts:60-61`), with no `lifecycle` check. [probe P4]: a `scheduled` attempt got `suspend_allocation` and its own picker.
  - `cycleFacts` then neither shows it as scheduled (suspended allocations are skipped, `combine.ts:300`) nor lists it in `needsPlacing` (accepted only, `combine.ts:367-375`).
  - DECISIONS DD-09 (1) says "live allocations of accepted payments are suspended".
- The first picker of the cycle carries `end_hold` and `set_displaced` (`displace.ts:80-83`).
- An occurrence with no live allocation gets no card, only a "move to itself" (`displace.ts:97-103`).
- A lineage successor yields a move with no card (`displace.ts:59-70`).
- If no occurrence is open, the card has `occurrences:[]` and `options:[]`.

**Disconfirming cases checked.**
- No other card builder exists (searches below).
- The displaced card never lists its own key.
- `grep -rn mergedAt` finds no engine `Change` that sets it, so merged allocations are S6's.

**Surprises.**
- Card `occurrences` come from one "event cycle" (`res.occurrence`), not from the cycles of the payments the card names. For link several, the proposal's own `owner` is wider than the card.
- A split payment's displaced card states only the displaced part's amount. The design's wording is "Which cycle is this $X payment for?" (DD-09 (2)).

**Declared complete** for producers in SRC at this revision.

**Coverage (M10).**
- Read: `decide.ts` (all except 330-440, which was skimmed by symbol); `displace.ts`; `owner.ts`; `relate.ts` 1-130; `state.ts`; `combine.ts` 270-389; `types.ts` 150-319; `records.ts`; `rules.ts` 1-135 and 195-246; `facts.ts` (parts).
- Tests: `displace.test.ts`, `reviewCycle17.test.ts` read; `decideOwners.test.ts` grepped.
- Searches: `CardSpec`, `cards`, `wording`, `cards.push`, each of the 24 kind names, `put_card`, `displaced_payment`, `mergedAt`, `trigger`, across SRC excluding `__tests__`.
- Probes P1 to P4 in the disposable copy.

## M11 · the Card record, its revisions, and staleness

**1. `CardSpec` (`types.ts:225-241`).**

| Field | Optional | Filled by | On the `Card` record? |
|---|---|---|---|
| `kind`, `billIds`, `occurrences`, `actions` | no | each site in M10 | yes |
| `wording{reasonCode, params}` | no | `rule.reason` or a fixed code; `params` is always `{}` | yes |
| `amountCents`, `paidOn` | yes | `amountFields(claim)` (`decide.ts:658-661`) or the claim | no (public `Card` has them, `app/types.ts:52-53`) |
| `verified`, `priority` | no | per site | no (public `Card` has them) |
| `attempts`, `payments`, `options` | yes | M10 | no |

`CardSpec` has no revision, fingerprint, decision-id, token or `state` field.
- It travels only in `DecisionProposal.cards` (`types.ts:298`).
- Nothing maps it to a `Card` record at `f91b06b`. NOTES 385-386 say `put_card` "is the proposal's `cards` list".
- `SRC/app/` holds only `types.ts`; there is no `src/index.ts`.

**2. The persisted `Card` (`records.ts:153-158`).**
- Fields: `id`, `kind`, `decisionId`, `decisionRevision`, `billIds`, `occurrences`, `cycleRevisions: dict(int)`, `hostFingerprints: dict(str)`, `attemptRevision?`, `bindingRevision?`, `actions`, `state: open|answered|stale`, `wording`.
- Keyed by `id`. A `CardToken` is "A Card record id (DD-13)" (`core/types.ts:20-21`).
- Producers at `f91b06b`: none. No non-test code writes a `Card`. The only references are the kernel guard (`kernel.ts:313-345`), the write-effect case (`effects.ts:140-142`) and test fixtures (`storeSuite.ts:1541-1551`, `kernel.test.ts:128-222, 380-415`).
- The only finalizers in the tree are `noopFinalizer` and `recordingFinalizer` (`storeSuite.ts:62-75`). The module finalizer is specified in `src/app/openStore.ts` (HANDOFF 309-315), and that file does not exist.
- Built kernel rules for a finalizer:
  - It may not create a card (`kernel.ts:320`).
  - On a card written in the same commit it may change only `cycleRevisions`, `hostFingerprints`, `attemptRevision`, `bindingRevision`, `decisionRevision` and `state` (`kernel.ts:322-325`).
  - On any other card it may change only `state`, and only `open` to `stale` (`kernel.ts:322-328`).
  - No card field is store-managed (`MANAGED_FIELDS`, `effects.ts:34-37`).
- `RaisedRevisions.occurrences` holds only occurrences raised in that commit (`port.ts:60-61`). A finalizer must read `CycleState` for the other occurrences a card shows.
- Specified stamping (not built):
  - HANDOFF 201: `cycleRevisions` are "post-commit values, DD-23"; `hostFingerprints` come "from the same host read that supplied the card's amount"; `attemptRevision` is for picker and payment-row cards.
  - DD-23: cards "store the decision ID and revision, the post-commit `cycleRevision` of each occurrence they show (stamped by the wrapper after revisions are computed), and the binding revision".

**3. Operations that raise a `cycleRevision`.** All are built, in `store/effects.ts` and `store/kernel.ts`.
- The kernel raises each distinct occurrence once, by exactly 1, sorted (`kernel.ts:476, 491-504`), before the finalizer (`kernel.ts:519-523`).
- Identical writes are dropped first (`kernel.ts:437-446`).
- A removed cycle leaves a revision floor (`kernel.ts:457-474, 301-308`).

| Record change | Occurrence(s) raised | Where | Engine `Change` kinds that map here (S6 maps them; derived) |
|---|---|---|---|
| `PaymentAttempt` create/remove/change, except bookkeeping (`firstShownAt`; `evidenceIds` with no evidence added) | every Allocation's occurrence of that attempt after the commit, in any allocation state; also the attempt's own `revision` and the bill | `effects.ts:108-114` | `create_attempt`, `reschedule_attempt`, `attach_evidence`, `set_attempt_status` |
| `Allocation` create/remove/change | the occurrence on each side: a `reallocate` raises old and new; a removal goes to `removedOccurrences`; also the bill. It does not raise the attempt's `revision` | `effects.ts:115-118`; probe: suspend gives `occ:[occ-1], attempts:[]`; move gives `occ:[occ-1, occ-2], attempts:[]`; remove gives `removedOcc:[occ-1], attempts:[]` | `allocate`, `reverse_allocation`, `suspend_allocation`, `reallocate` (`types.ts:150-160`); `mergedAt` is set by no engine change |
| `CycleState` create, or change other than `dueDate` and managed fields | that cycle; a removal raises nothing | `effects.ts:124-128`, 34-44; test S-25 `storeSuite.ts:1287-1323` | `set_settled_amount`, `apply_statement`, `set_balance_assertion`, `set_closure`, `clear_closure`, `end_hold`, `set_displaced`, `move_cycle_state` (writes from and to); `set_hold` writes nothing at S3 (`state.ts:170`) |
| `PendingManualPayment` | its occurrence | `effects.ts:129-132` | S6 `i_paid` |
| `Decision` with result `applied`, `held` or `resolved_by_user` | its `occurrence` field, if a string | `effects.ts:133-139`, `MONEY_RESULTS` at 47 | proposal `occurrence` (`decide.ts:518`), null for no-single-owner events |
| `BillEmailBinding` create/remove, or change of revision, billId, senderDomain, signingDomains, kind, accountId, status, assumeAutopay, rangeIsWholeBill | every `CycleState` of the bill with `closedBy === undefined` (read from the store, not the host) | `effects.ts:93-107`, `kernel.ts:478-483` | `update_binding` (`statementSeen` only) raises the bill only |
| `EmailAccount.homeTimeZone` | every open `CycleState` of the account's bills | `effects.ts:143-150` | not an engine change |

No cycle raise comes from:
- `Card` (bill only, `effects.ts:140-142`);
- `Overlay` (bill only, `effects.ts:119-123`; CONTRACTS.md 144-146; the C3a row at HANDOFF 288 says it should raise "the occurrence of its user payment");
- asks-only `Decision`;
- the evidence-side records (`effects.ts:153-157`).

Triggers named in the mission:
- Reversal raises that allocation's occurrence only.
- Suspension raises its occurrence, plus the displaced `CycleState` in the same `displace` commit.
- Move raises both the old and the new occurrence.
- Closure or balance assertion raises that cycle's `CycleState`.
- A user assertion (`resolved_by_user` decision) raises the decision's occurrence.

**4. What the governing texts say makes a card stale.**
- Spec 07:252: "A tap on an outdated card returns `stale` with the current card, records no money and teaches no sender." `ActResult` stale reasons are `decision_changed`, `cycle_changed`, `sender_changed` (07:242). The worked case is 07:532.
- Spec 06:40: `resolveReview(claim, decisionId, decisionRevision, cycleRevision, bindingRevision, action)` returns "Applied, already applied, stale with the current decision, cycle changed, or sender changed". "A stale action changes nothing".
- Spec 05:531: "Every card and notification action carries a decision ID and revision, and acting on a stale one changes nothing."
- DD-13: the record "carries the decision ID and revision, the email revision and the binding revision it showed; `act` resolves the token and answers `stale` when any has moved".
- DD-23: question cards do not raise a `cycleRevision`. "**Cards** store the decision ID and revision, the post-commit `cycleRevision` of each occurrence they show (stamped by the wrapper after revisions are computed), and the binding revision; a card is stale exactly when one of those moved (06 `resolveReview`)". "Payment-row tokens (Undo, remove) stamp the attempt's own `revision` instead of the cycle's."
- DD-26 (clarified): "The store finalizer only marks cards whose stamps moved `stale`; it never creates or re-stamps a card. A replacement card comes only from a new decision made with a fresh host read (`act` step 3, or `reevaluate`)."
- DD-37: reason precedence `sender_changed`, then `cycle_changed`, then `decision_changed`.
- HANDOFF 316-323 (Finalizer): marks `stale` "every open card whose stamps moved. It never creates or re-stamps a card on its own".
- HANDOFF 325-340 (`act` order):
  - Step 1: the same action already answered gives `already_applied`.
  - Step 2: a superseded decision gives `stale` with the current card.
  - Step 3: "the stamps of the card's kind, from the table below, differ → re-decide the subject against the fresh host read in one commit and answer `stale` with the new card".
  - The reason is `sender_changed` if the binding revision moved, "else `cycle_changed` if a cycle revision or host fingerprint moved, else `decision_changed`".
- HANDOFF stamp table (342-347):
  - Question kinds: "decision revision; `cycleRevisions`; `hostFingerprints`; binding revision".
  - `payment_row` and `passive_receipt`: "the attempt's `revision` only (an unrelated change on the cycle never stales it)".
  - `displaced_payment`: "the attempt's `revision`; `hostFingerprints` of the offered occurrences".
  - Offers: binding revision only.
- HANDOFF 293: "`Decision` or `Card` that only asks, notices or reviews ... a new question never stales another card". HANDOFF 283: other binding fields "guard only; no open card goes stale".

What a card's answer acts on:
- In general, each button is one `CardAction`, applied by `act(token, action)` in the order above. `i_paid` takes its amount and `expectedFingerprint` "from the host read stamped on the card" (HANDOFF 348, DD-25).
- For the displaced card, DD-09 (2) says its answer "re-allocates it under the matching rules of the chosen cycle, never by Auto". DD-09 (6) says suspension "ends only by the user's picker answer or by lineage". The picker's subject is `{cycle, occurrence, prompt:'displaced_payment', attemptId}` (HANDOFF 200; `records.ts:140-146`).

**5. Which stage builds what.**

| Piece | Stage | Evidence |
|---|---|---|
| `CardSpec` production | S3 | HANDOFF 917-950; NOTES 392-423 |
| Kernel rules for a finalizer, C3a raises, `RaisedRevisions` | S2, built | CONTRACTS.md 120-146 |
| Module finalizer (`src/app/openStore.ts`), `act` step 3, tokens, `reevaluate` | S6 (`src/app/*`, HANDOFF 986-990) | not built: `SRC/app` is `types.ts` only |
| SQLite store | S7, "another backend of the same kernel" (CONTRACTS.md 129-131), no staleness logic of its own | not built |

So the staleness check is S6's. S3 and S7 add none. NOTES 25-27: "Left to S6 ... card tokens and links, what a card's answer does (`act`)".

**6. Specified, built, available.**

| Item | Specified | Built at f91b06b | Available to a consumer |
|---|---|---|---|
| `CardSpec` from `decide` and `displace` | yes | yes | engine output in process only |
| `Card` record shape | yes | yes (`records.ts`, codec and store tests) | by `put`; nothing in the module writes one |
| Finalizer write rules for cards | yes | yes (`kernel.ts:313-345`, tested at `kernel.test.ts:380-415`) | to any finalizer a store is given; no module finalizer exists |
| `cycleRevision` raises | yes | yes, except Overlay's occurrence | via `RaisedRevisions` |
| Stamping `cycleRevisions`, `hostFingerprints`, `attemptRevision`, `bindingRevision`, `decisionRevision` | yes | no | n/a |
| Marking cards `stale` | yes | only the permission (`kernel.ts:326-329`); no code decides which card moved | n/a |
| `act`, stale reasons, step 3 | yes | no (declared at `app/types.ts:188`, not implemented) | n/a |
| Per-kind stamp table | yes | no (no code ties a kind to a stamp set) | n/a |
| `Change` to record-write mapping, `${decisionId}:${n}` ids | yes (S6) | no (`state.ts:3-5`) | n/a |

**7. What this implies for whether a later cycle change reaches a card.** These points are derived from the cited lines.
- Stamps cover only the occurrences a card lists. In M10 cases 1 to 3 and every displaced picker, named payments sit on unlisted cycles.
  - A change confined to such a cycle raises that cycle's revision only (`effects.ts:115-118, 124-128`). The card's `cycleRevisions` do not include it.
  - For question kinds the attempt `revision` is not a compared stamp, so it does not help either.
- The picker compares the attempt's `revision` and the offered occurrences' host fingerprints.
  - Reversing, re-suspending or `reallocate`-ing the picker's suspended allocation raises the displaced key's `cycleRevision` and the bill, but not the attempt's `revision` (`effects.ts:115-118`, probe).
  - The picker has no `cycleRevisions` entry for the displaced key.
  - Changes to the attempt record itself (lifecycle, amount, date, `linkedPaymentId`, evidence added) do raise it (`effects.ts:108-114`).
- `payment_row` stamps the attempt's `revision` only. Allocation-level changes to its attempt do not reach it.
- A binding sender, pause or settings change raises every open `CycleState` of the bill (`effects.ts:93-107`). A card is compared only on its own listed occurrences and its own `bindingRevision`.
- The bill-level `emailRevision` is raised by every write and guards `transact`. The `Card` record has no field for it, although DD-13 lists "the email revision" among a card's stamps.

**Contradictions between texts.**
- DD-13 (card carries "the email revision") versus DD-23 and HANDOFF 201 (per-occurrence cycle revisions, fingerprints, attempt revision, binding revision). The record schema follows HANDOFF 201.
- DD-23 says the finalizer "supersedes any open card made stale ... with a fresh one". DD-26 (clarified) and HANDOFF 316-323 say it never creates or re-stamps.
- HANDOFF 288 says Overlay raises its occurrence. Built `effects.ts:119-123` raises the bill only.
- DD-29 lists "open question cards" among plan-digest inputs. HANDOFF 319-320 says question cards are not inputs. Recorded only; outside this mission.
- DD-09 (1) says suspended allocations are those "of accepted payments". `displace.ts:60-61` suspends all live allocations of any lifecycle.

**Disconfirming cases checked.**
- `grep -rn "'Card'" SRC` shows no card writer.
- Allocation changes do not raise the attempt's `revision` (`effects.ts:115-118`, probe).
- `openOccurrencesOf` reads `CycleState` records with no `closedBy`, so a displaced cycle is included and a statement-closed one is excluded.

**Surprises.**
- No code ties a card kind to a stamp set. HANDOFF 342-347 has no implementation.
- The operations that make up the picker's lifecycle (suspend, reallocate, reverse) do not raise the stamp the picker is specified to compare, the attempt's `revision`.
- The stored `Card` cannot express the payments, attempts or options a card names. For a picker, `Decision.subject.attemptId` is the only link back to the attempt.

**Coverage (M11).**
- SRC files read: `records/records.ts`; `store/effects.ts`; `store/kernel.ts` 280-540; `store/port.ts` 40-99; `app/types.ts`; `core/types.ts` 15-30; `engine/types.ts` 150-319; `engine/state.ts`; `testing/storeSuite.ts` 61-75, 1249-1323, 1518-1551; `store/__tests__/kernel.test.ts` (grepped for Card and stale).
- CTX: `CONTRACTS.md` 120-150; spec 06 line 40; spec 07 225-258 and 525-535; spec 05 line 531; `grep -n stale` across all of CTX.
- DES: DECISIONS DD-09, 13, 22, 23, 25, 26, 29, 37; HANDOFF 184-232, 262-350, 866-1075; NOTES (grepped for card, stale, fingerprint, picker; read 20-30, 383-440, 482-490, 512-518, 538-545, 578-582, 596-600, 619-623, 684-690).
- Searches for `hostFingerprints|cycleRevisions|attemptRevision|bindingRevision` across SRC.
- Probe: `raisesOf` on synthetic `Allocation` changes.

## Cross-mission discoveries
1. `CardSpec.occurrences` is the only link between a card and cycles. It is built from `res.occurrence`, `res.cycles` or the offered options, not from the cycles of the payments the card names. Staleness stamps cover only those occurrences. The unlisted cycles are exactly where named payments' allocations sit in M10 cases 1 to 3 and in every displaced picker.
2. `RaisedRevisions.occurrences` lists only occurrences raised in the commit. A DD-23 finalizer must read the revisions of the other listed occurrences itself. Nothing built does.
3. `occurrenceOfAttempt` (array-last when nothing is live) feeds `res.occurrence` for most attempt-bearing cards (rows 2, 3, 6 to 9, 11) and the watch period (`relate.ts:101-103`). It depends on input array order, unlike `cycleFacts`' `lastHeld` rule.

## Partial or `trail cold` missions
None. Not read: the workspace `decisions/DECISIONS.md` and `decisions/IN-FORCE.md`, which are outside the named roots. Per the repository's `CLAUDE.md` they could supersede the DECISIONS entries quoted above. Reading them would settle whether DD-13, DD-23 and DD-26 as quoted still govern.

Files written: none (the Write tool refused; see the note at the top).
