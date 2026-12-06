# Premise verification 3 (fix C18)

- Checkout: `/home/claude/billtap---emailpayments-src` at `f91b06bc17197723cd85dcfa5470a7666c38262e` (working tree clean, `git status --short` empty). Design copies in `/home/claude/billtap---emailpayments-design` (same revision) were read only for P10 (C6/DD-47) and P20.
- Paths below are relative to `src/` unless they start with a design file name.
- Reproductions used the grant: a disposable copy at `/tmp/vp3` (`npm ci`, `npx jest <file>`). Two kinds of run:
  - **Order probe.** `decide` and `displace` were wrapped in the copy so an env var reverses supply order before the real code runs. Variants: S = state collections, H = host bills/occurrences/payments, C = claims in each interpretation, I = interpretations, E = events, V = verified signers, D = displace inputs, and all of them together. A logging variant records the shape of every `decide` input the suite feeds.
  - **Probe tests.** `/tmp/vp3/src/engine/__tests__/zzprobe.test.ts` calls the unmodified `decide`, `replay`, `displace`, `combinedOf` and `cycleFacts` on hand-built inputs. Each result below is what the code returned, not an expected figure.
- Built vs available: none of `decide`, `displace`, `replay` or `applyChanges` has a production caller at this revision. The only callers are `engine/decide.ts:123,132,429` and tests (`grep` of `decide(|displace(|replay(|applyChanges(` outside `__tests__`). They are exported from `engine/index.ts:19-26`. S6, which would assemble `EngineState` and map `Change`s to store writes, is not built, and neither is C6 (`src/app/ingest.ts` is absent; `src/app/` holds only `types.ts`). Everything below describes **built** engine behavior. Whether it is **available** depends on unbuilt callers.

---

## P01. Which allocations does displace's lineage branch re-key to the successor, and which stay on the replaced key?

**Answer.**
- **Re-keyed.** Only the allocations whose `occurrence` equals the displaced key and that are live. Live means `reversedAt`, `suspendedAt` and `mergedAt` are all absent. Each gets one `reallocate` to `successor.key`, in id text order. The move also carries one `move_cycle_state`.
- **Stay on the replaced key.** Reversed, suspended and merged allocations, whatever their attempt's lifecycle.
- **Lifecycle is not checked.** A live allocation of a scheduled, accepted or withdrawn attempt is moved the same way.
- **Billing is not checked.** The allocation filter compares only `occurrence`, never `billId`.
- **When the branch runs at all.** Only for a cycle that passes every gate:
  - its bill is in the read and neither `deleted` nor `canceled`;
  - its `dueDate` is on or after `today` and inside the window;
  - its key is absent from the read;
  - `displacedAt` is unset;
  - `holdsEmailState` is true.

  A cycle whose only records are reversed, suspended or merged allocations, with no other email field, is not moved at all.

**Status:** answered.

**Citations.**
- `engine/displace.ts:37`: `live` = no `reversedAt`, no `suspendedAt`, no `mergedAt`.
- `engine/displace.ts:43-47`: `holdsEmailState` (a live allocation or any `MOVED_FIELDS`-type field).
- `engine/displace.ts:54-58`: the gates.
- `engine/displace.ts:59`: `successor = bill.occurrences.find(o => (o.replaces ?? []).includes(cs.occurrence))`, the first in host read order.
- `engine/displace.ts:60-61`: `here` = allocations on the key that are `live`, sorted by id text.
- `engine/displace.ts:62-70`: the move is `reallocate` for each of `here`, plus `move_cycle_state`.
- `engine/state.ts:134-136`: `reallocate` sets only `occurrence`.
- `engine/state.ts:184-198`: `move_cycle_state` copies the defined `MOVED_FIELDS` to `to`, deletes them on `from`, and sets `from.displacedAt`.
- Probe P01: of `al-live`, `al-rev` (reversed), `al-sus` (suspended) and `al-mer` (merged) on the replaced key, only `al-live` got a `reallocate`.

**Conflicting observations.**
- The ended row of a failed or cancelled attempt stays on the replaced key, because its allocation was reversed (`engine/decide.ts:325`). `cycleFacts` places that row from its last-held allocation (P02), so it stays on a key marked `displacedAt`.
- `move_cycle_state` only adds the `from` fields that are defined (`state.ts:189-190`). A successor that already has its own `CycleState` keeps any field `from` lacks. For example, a `closedAsOf` with no matching `closedBy`.

**Reach:** enumerated (`displace` is the only lineage writer; its branch was read whole).

---

## P02. From which allocation does cycleFacts place the row of a failed, cancelled or withdrawn payment, and which readers add that payment's amount back to a balance?

**Answer.**

*Which allocation places the row.*
- Across all of the attempt's allocations, on every occurrence, `cycleFacts` keeps one "last held" allocation.
- **Ranking.** Any allocation with neither `reversedAt` nor `mergedAt` ranks highest (`'￿'`). Others rank by the text of `reversedAt ?? mergedAt`. Ties go to the greater id text.
- **Suspension is ignored in the ranking.** A suspended allocation with no `reversedAt` ranks as "live".
- **The row appears** only when the cycle being built is that allocation's occurrence and the allocation is not suspended. The row-building loop skips suspended allocations, so a last-held allocation that is suspended puts the row on no cycle.
- **Withdrawn rows** go to `withdrawnPayments` with the allocation's `amountCents`.
- **Failed or cancelled rows** go to `emailPayments`, with `status` = lifecycle, `endedOn`, and the allocation's `amountCents` (not the attempt's).
- **Excluded.** A failed or cancelled attempt whose `source` is `'scheduled'` produces no row at all.

*Readers that add the amount back.*
1. **`combineFacts` step 5 (balance basis).** It adds back:
   - email rows with `status !== 'accepted'`, no `linkedTo`, `paidOn <= asOf` and `endedOn > asOf`;
   - the user's entries that failed (an overlay, or an ended linked pair) with `paidOn <= asOf` and `failedOn > asOf`.
2. **`billtapSide` when `host.reconciled`.** For every user entry that does not count (failed or flagged), it adds the entry's `originalCents` to `host.remainingCents`, capped at `owedCents`. It never adds back an ended email row.

*Effects that are not add-backs.*
- `billtapSide`'s `stillSettles` voids a "settled" premise when an ended email row or a withdrawn row is dated on or before the entry (see P21).
- Withdrawn rows are never added back anywhere.
- A linked ended email row is excluded from step 5, but its user entry fails through `pairEnded` and is added back as a BillTap row.

**Status:** answered.

**Citations.**
- `engine/combine.ts:293-298`: the `lastHeld` rank, with an id tie-break.
- `engine/combine.ts:299-301`: occurrence and suspension filter on rows.
- `engine/combine.ts:304`: `oneRow`.
- `engine/combine.ts:305-307`: the withdrawn row.
- `engine/combine.ts:313,321-326`: the ended row, only when `source !== 'scheduled'`.
- `engine/combine.ts:148-158`: step 5 add-back.
- `engine/combine.ts:241-247`: the reconciled add-back.
- `engine/combine.ts:249-261`: `stillSettles`.
- `engine/combine.ts:98-101,107,115-116`: `pairEnded` makes the entry fail.

**Conflicting observations.**
- A suspended allocation that is later also reversed is possible: `correctionChanges` reverses every allocation with no `reversedAt`, suspended ones included (`decide.ts:324-326`). It then ranks by `reversedAt`, and the row is still skipped as suspended. The ended payment shows on no cycle.

**Reach:** enumerated (every reader of `emailPayments` status, `withdrawnPayments` and `failed` rows in `combine.ts`). The tie-break interacts with P16.

---

## P03. Which functions decide an attempt's occurrence or an allocation's live, held or suspended status, and what rule does each use?

**Answer.**

| Function | Rule |
|---|---|
| `relate.occurrenceOfAttempt` (`relate.ts:94-98`) | The first allocation **in array order** with no reversed, suspended or merged marker. Otherwise the **last array element** of all the attempt's allocations, whatever its state. |
| `displace` `live` / `holdsEmailState` (`displace.ts:37,43-47`) | Live = no reversed, suspended or merged marker. |
| `combine.cycleFacts` `lastHeld` (`combine.ts:293-298`) | "Live" = no reversed and no merged marker (suspension ignored). Otherwise the latest `reversedAt ?? mergedAt` text, with ties to the greater id. |
| `cycleFacts` accepted rows (`combine.ts:300,315-320`) | Skips suspended; counts each allocation on the key that is not reversed and not merged (unless the attempt has `linkedPaymentId`). |
| `cycleFacts` scheduled sum (`combine.ts:308-312`) | Not suspended, not reversed, not merged. |
| `cycleFacts` `needsPlacing` (`combine.ts:366-376`) | `suspendedAt` set, on another key of the same bill, attempt `accepted`. `reversedAt` is not checked. |
| `owner.resolveReceived` `at` (`owner.ts:395`) | "Counted on no cycle" = no allocation with `reversedAt` undefined. Suspended and merged allocations count as counted. |
| `owner.withoutPayment` (`owner.ts:363-365`) | Drops every allocation of the attempt. |
| `decide.correctionChanges` (`decide.ts:324-326`) and the reschedule (`decide.ts:840-842`) | Reverse every allocation with `reversedAt` undefined, including suspended or merged ones. |
| `relate.watchEnds` (`relate.ts:101-103`) | Uses `occurrenceOfAttempt`. |
| Users of `occurrenceOfAttempt` | `owner.ts:406,429,450,567,586,645,671,680,712` and `decide.ts:844`. Each returns null or falls back to `homeCycle` when the attempt has no allocation. |
| `decide.pairOf` (`decide.ts:306-312`) | `linkedPaymentId`, else `emailHeldByBilltap` on the given occurrence. |

**Status:** answered.

**Conflicting observations.** Three different "live" predicates coexist:
- three markers (`relate.ts`, `displace.ts`);
- two markers (the `lastHeld` rank);
- one marker (`owner.ts:395`, `decide.ts:325,841`).

**Reach:** enumerated (`grep` for `reversedAt|mergedAt|suspendedAt` and for `occurrenceOfAttempt` across non-test `src/`).

---

## P04. Which supplied collections does the engine read by position (first match, last element, last-wins map), and which does it sort before reading?

**Answer.**

*Sorted before reading.*
- Candidates, by `(billId, bindingId, revision)` (`owner.ts:103`).
- Occurrences, by `(dueDate, key)` (`relate.ts:48-51`).
- Entries, by `(paidOn, paymentId)` (`relate.ts:57-60`).
- A bill's attempts, by `(effectiveDate, id)` (`owner.ts:381-384`).
- `cycleFacts.emailPayments`, by `(paidOn, ref)` (`combine.ts:329`).
- Pairing candidates and email rows (`combine.ts:216-221`).
- `displace` cycles by key and `here` by id (`displace.ts:52,60-61`).
- Claims, by `KIND_RANK` with a stable sort, so equal ranks keep supply order (`owner.ts:113`; `decide.ts:79-81`).
- `decide` units, by `(KIND_RANK, eventIndex)`, stable (`decide.ts:91-97,107`).
- `paymentIds` lists (`owner.ts:501,732`; `decide.ts:654`).

*Read by position (supply order decides).*
- **First match:**
  - `state.bindings.find`: exact revision first, else `current` (`owner.ts:88-89`).
  - `state.host.find` by billId (`owner.ts:93`; `relate.ts:102`; `displace.ts:54`).
  - `findOccurrence`, the first bill and first occurrence with the key (`combine.ts:272-277`).
  - `bill.occurrences.find` by key (`decide.ts:157,248,495,914`; `owner.ts:204,247-248,400,410,526`).
  - `cycleOf` / `cycleStateOrNew` / `cycleFacts` `state.cycles.find` (`relate.ts:63`; `state.ts:34`; `combine.ts:282`).
  - `state.attempts.find` by id (`decide.ts:307,427,436,717`; `displace.ts:78`).
  - `amountOf` / `anyAmount` (`relate.ts:141-158`), the first amount of the meaning(s) in `claim.amounts`.
  - The `zeroPastDue` find (`decide.ts:907`).
  - `acceptedSignerOf`, the first accepted signer (`relate.ts:22-26`).
  - `resolveCandidate` past-due find (`owner.ts:161`).
  - `several()` claim find (`decide.ts:676`).
  - Replay unit and claim finds (`replay.ts:43,49`).
  - `displace` successor find in host order (`displace.ts:59`).
  - `reportedFailuresOf(...).find`: this candidate's claims, then other events' claims in email order, then `state.reportedFailures` in supply order, none sorted (`owner.ts:307-313,468-473`).
- **Last element / last wins:**
  - `occurrenceOfAttempt` fallback (`relate.ts:97`).
  - `overlayFor`: the first failed one, else the last (`combine.ts:60-70`).
  - `correctionFor`: per field, the last (`combine.ts:47-57`).
  - The `put_overlay` copy, per field, the last (`state.ts:210-214`).
  - `attemptsById` Map, the last duplicate id wins (`combine.ts:283`).
  - `notLinkable` Map, the last pending per paymentId wins (`combine.ts:205-206`).
- **First set wins:** the `resolved` Map by `eventIndex` (`decide.ts:113-116`).
- **Supply order passes straight through:**
  - `cycleFacts.overlays` (`combine.ts:331-341`), then read by `overlayFor` and `correctionFor`.
  - Change lists that loop `state.allocations` (`decide.ts:324,840`).
  - `displace` card `options`, in host occurrence order (`displace.ts:73`).
  - `contextOf` copies (`decide.ts:993-1002`).

**Status:** answered.

**Conflicting observations.**
- Reversing supply order changed no existing test assertion (see P11), yet the code is order-sensitive. Probe P07 shows a reversed `reportedFailures` order changing the decision.

**Reach:** enumerated over `src/engine/*.ts` (reads of `.find`, `[0]`, `.pop()`, `[length-1]`, `new Map`, `.sort`).

---

## P05. Can the engine's own writes leave two overlays of one payment whose amounts or dates differ?

**Answer.** Not from a state whose overlays of a payment agree field by field. The engine's own writes never introduce a new amount or date.
- **The only overlay writer.** `put_overlay` (`types.ts:200-208`) carries no `amountCents` or `effectiveDate`.
- **What `applyChanges` does with it.** The new overlay copies the last-supplied `amountCents` and `effectiveDate` from all of that payment's overlays. It then removes every overlay of that payment with the **same failed-ness** and appends the new one.
- **Result.** At most one confirmed and one failed overlay per payment remain. Their fields agree when the input's did.
- **When divergence can carry through.** If the input already holds disagreeing overlays (written by a non-engine writer: the user's correction, S6), the new overlay takes the last-supplied values while the other-status overlay keeps its own. So two overlays with different amounts can remain, order-dependently.
- **Field-partial case.** An input overlay with only an amount and another with only a date yields a new overlay with both, beside a remaining one with one field. `correctionFor` merges per field, so readers see the same figures.

**Status:** partial. Built engine behavior is answered. Whether S6 maps `put_overlay` to "remove the replaced overlay records" is not built, so what the store would hold is unresolved.

**Citations.**
- `engine/state.ts:200-218`: the `put_overlay` copy, filter and push.
- `engine/decide.ts:328-331,337-341,738-740`: the only `put_overlay` producers (none sets amount or date).
- `records/records.ts:119-122`: `Overlay` is keyed by `id`, with no uniqueness per `paymentId`.
- `engine/combine.ts:47-70`: the readers.

**Reach:**
- Derived for engine writes: the one writer, read whole.
- Observed: one suite test feeds two overlays of one payment, confirmed and failed with the same amount (`reviewCycle10.test.ts:22`, logged).

**Would settle the partial:** S6's mapping of `put_overlay` and of user corrections to `Overlay` writes.

---

## P06. In resolveReceived, in what order do the undone-payment test and the confirmation-number test run, and what does each return when both match?

**Answer.**
- **Order.** The withdrawn (undone or removed) test, step 0, runs first. Then the confirmation-number test, step 1.
- **Step 0's match.** It matches a withdrawn attempt that has either:
  - the claim's confirmation number; or
  - an equal paid amount, no conflicting number, and a date within 5 days.

  It returns `relation 'other_accepted'`, `attemptIds [withdrawn.id]`, owner `ownerOf(cand, occ, false)` on the withdrawn attempt's occurrence (else `homeCycle`).
- **Step 1 never sees withdrawn attempts.** Its `attempts` list excludes them (`owner.ts:389`).
- **When both could match**, step 0 wins. It wins even when the claim's number names a different, live attempt and the withdrawn one only matches by amount: step 0's amount branch checks only for a conflict with the *withdrawn* attempt's own number.
- **Step 1's own rule.** Among attempts with the number it takes the first live one, else the first (date then id order). An ended one returns `failedRelation(endedOn)`. A live one returns `knownRelation` when amounts are equal, else `'other_accepted'`.
- **Fall-through.** Step 0 falls through to step 1 only when its occurrence resolves to null.

**Status:** answered.

**Citations.**
- `engine/owner.ts:423-433`: step 0.
- `engine/owner.ts:434-443`: step 1.
- `engine/owner.ts:389`: withdrawn excluded from `attempts`.
- `engine/relate.ts:119-122`: `conflictingNumber`.
- Probe P06: withdrawn `att-w` ($100, no number, 10-02) against live scheduled `att-l` ($100, `C-9`), with a receipt of $100 dated 10-03 carrying `C-9`. Result: Ask `R9.ask`, card `another_payment_email`, `attempts [att-w]`.

**Reach:** observed (one probe) plus derived (the branch order is unconditional).

---

## P07. How do resolveReceived's failed-attempt and reported-failure tests choose among several fitting failures, and what decides the relation they return?

**Answer.**
- **Failed-attempt test (step 3).** `attempts.find` over the bill's non-withdrawn attempts, sorted by `(effectiveDate, id)`, picks the **first** failed or cancelled attempt that has:
  - an equal paid amount;
  - no conflicting number;
  - a date within 5 days.

  There is no ambiguity check. The relation is `failedRelation(failed.endedOn)`: `'failed_on_or_before'` if `endedOn` is defined and the receipt date is on or before it, else `'failed_after'` (an undefined `endedOn` gives `'failed_after'`).
- **Step 1, ended attempts.** When a number names only ended attempts, step 1 takes `numbered[0]` in the same sorted order with the same relation rule.
- **Reported-failure test (step 3b).** `.find` over an **unsorted** concatenation, in this order:
  1. this candidate's failure claims, in supply order;
  2. failure claims of the email's other events for this bill, in event and interpretation order;
  3. `state.reportedFailures` for the bill, in supply order.

  It picks the first that matches, either:
  - by equal confirmation number; or
  - by equal amount, without both numbers present, and either `watchedAt(receipt date, failure date)` or the receipt within 5 days after the failure.

  The relation is `failedRelation(reported.effectiveDate)`: the failure's own date stands for `endedOn`. Occurrence = `assignReceipt(...)` else `homeCycle`; `attemptIds []`.
- **Entries (step 4).** The user's entries that failed relate by `failedRelation(first.ended ?? undefined)`. When several entries tie, the result is `other_accepted` with every `paymentIds`, not a failed relation.

**Status:** answered.

**Citations.**
- `engine/owner.ts:418-419`: `failedRelation`.
- `engine/owner.ts:437-441`: step 1.
- `engine/owner.ts:458-462`: step 3.
- `engine/owner.ts:307-313,468-479`: step 3b.
- `engine/owner.ts:497-510`: step 4.
- Probe P07: two reported failures, $100 on 10-02 and $100 on 10-08, with a receipt of $100 on 10-05.
  - Supplied `[10-02, 10-08]`: relation `failed_after`, Ask `R9.ask`, card `receipt_after_return`.
  - Supplied `[10-08, 10-02]`: relation `failed_on_or_before`, Ignore `R9.kept_as_evidence`.

**Reach:** observed (the order-dependence is reproduced) plus derived.

---

## P08. How does resolveCredit choose among several matching accepted attempts?

**Answer.**
- **Rule.** `billAttempts(...)` sorted `(effectiveDate, id)`, then `.find` the **first** accepted attempt matching either:
  - by confirmation number; or
  - by equal amount, `effectiveDate <= credit date <= watchEnds`.
- **Number gets no priority.** An earlier attempt matching only by amount beats a later one named by number.
- **No several-check.** Unlike the user's entries, which are gathered and named together as `paymentIds`, there is no ambiguity check for attempts.
- **Fall-through.** If the chosen attempt has no allocation (`occurrenceOfAttempt` undefined), it falls through to entries, then to `homeCycle`.

**Status:** answered.

**Citations.**
- `engine/owner.ts:704-714`: attempts.
- `engine/owner.ts:717-735`: entries, several named together.
- Probe P08: `att-z` ($50, 10-01, no number) and `att-a` ($50, 10-02, `R-1`), with a credit of $50 carrying `R-1`. Result: owner `existing_attempt att-z`, card `refund_matches` with `attempts [att-z]`.

**Reach:** observed plus derived.

---

## P09. Which occurrences and candidates do cards and proposals carry when a resolution names payments on several cycles?

**Answer.**

*Correction with `link: 'several'`* (`resolveCorrection`):
- `owner` = `candidates` over the distinct occurrences, in this order: linked attempts' occurrences, then entries'.
- `occurrence` = the first of those. `attemptIds` = all linked; `paymentIds` = the entries.
- The proposal's `owner` is that candidates list. `occurrence` = the first. **`candidates` = `[]`**: it is filled only for `several` owners or `res.cycles`.
- The Reconcile card `which_payment_failed` has `occurrences: [first]` only, with `attempts` and `payments` naming payments on all cycles and no `options`.
- The Review card `failure_unverified` likewise has `occurrences: [occ]` and `attempts` / `payments` lists.

*Receipt, step 2, several equal email payments.* `at(same[0], 'other_accepted')` sets the occurrence to the first attempt's, with all `attemptIds`. The `another_payment_email` card has `occurrences: [that one]` and `attempts` across cycles.

*Receipt, step 4, several entries.* `occurrence` = the first tied entry's cycle, with `paymentIds` sorted. The card has `occurrences: [first]` and `payments` = all.

*Credit with several entries.* The same pattern on `refund_matches`.

*Only true multi-cycle cases fill `options` and `candidates`.* These are `res.cycles` (`two_cycles`) and the no-single-owner `several()` cards (`two_bills`, `which_payment_failed`, `failure_unverified`). They carry `options` and `occurrences` over every candidate cycle, and the proposal's `candidates` = `optionsOf`.

**Status:** answered.

**Citations.**
- `engine/owner.ts:679-688`: link several.
- `engine/owner.ts:454-457`: step 2.
- `engine/owner.ts:497-503`: step 4.
- `engine/owner.ts:728-733`: credit.
- `engine/decide.ts:513,518,524`: proposal occurrence and candidates.
- `engine/decide.ts:554-565`: `ownerResolutionOf`.
- `engine/decide.ts:607-615`: reconcile card.
- `engine/decide.ts:616-623`: review card.
- `engine/decide.ts:760-793`: `askCard`.
- `engine/decide.ts:664-692`: `several()`.
- Probe P09: a failure of $100 tied to `att-1` (OCT) and `att-2` (NOV). Result:
  - Reconcile `R6.several`, `occurrence` OCT;
  - owner candidates OCT and NOV;
  - `candidates []`;
  - card `occurrences ["…10-07"]`, `attempts [att-1, att-2]`.

**Reach:** enumerated (every resolution that returns several payment IDs, and every card builder).

---

## P10. What key does decide give two claims of one kind in one interpretation, which claim does replay rebuild for that key, and does C6 refuse such input?

**Answer.**
- **Key.** Under a single owner both get `eventKey = ${eventIndex}:${kind}`, the same key. Both are decided, in supply order, into two proposals with the identical `subject`:
  - `now` is filtered before the loop adds keys, so both units pass;
  - the `decided` set then hides them from later passes.

  Under several cycles only the first (after the `KIND_RANK` sort) becomes a `:owner` unit. With several or no owners, one `:owner` unit stands for the event.
- **Replay.** `units.find(u => u.kind === claimKind && u.claim !== null)` and the fallback `cand.claims.find(c => c.kind === claimKind)` both rebuild the **first** claim of that kind, for either decision.
- **C6.**
  - *Specified:* yes. DD-47 says "repeated keys in one interpretation are refused". C6 answers `ignored: 'malformed_evidence'` when one interpretation repeats a key.
  - *Built:* no. `src/app/ingest.ts` does not exist. `decide` and `decodeDecisionInputs` do not check for repeats.

**Status:** answered.

**Citations.**
- `engine/decide.ts:76-84`: `unitsOf` keys.
- `engine/decide.ts:111-124`: `decided` and `now`.
- `engine/replay.ts:42-57`: replay finds.
- `engine/replay.ts:67-82`: the decoder checks only shapes.
- `FEAT-001-design-04_DECISIONS.md:176` (DD-47) and `FEAT-001-design-08_HANDOFF.md:640-642` (C6).
- Probe P10: received $40 (matches stored `att-1`) and received $60 in one interpretation.
  - Two proposals, both `0:received`: Auto `R9.same_payment`, then Ask `R9.ask`.
  - Replay of the second gives `auto / R9.same_payment`, which does not match its recorded `ask / R9.ask`.

**Reach:** observed plus derived.

---

## P11. Do any existing tests decide claims of equal kind rank, or several collection members, in a fixed supply order that a canonical order would change?

**Answer.** None observed.
- **Under reversal.** All 417 tests in `src/engine` pass, and every proposal replays, with supply order reversed for each of S, H, C, I, E, V and D separately and all together.
- **Shapes logged from every suite `decide` input:**
  - no interpretation with two claims of one kind;
  - no interpretation with two claims of equal `KIND_RANK` (failed+returned);
  - no claim with two amounts of one meaning;
  - no duplicate `eventIndex`, ids, cycles, bindings, bills or occurrence keys;
  - no more than one reported failure;
  - no more than one verified signer;
  - no two attempts of one bill on one date;
  - no two entries of one occurrence on one date.
- **The only multi-member inputs:**
  - two overlays of one payment, confirmed and failed with the same amount 9500, in one test (`reviewCycle10.test.ts:22`, "a second notice of its failure is kept as evidence");
  - two allocations of one attempt (`att-s`) in four tests (`reviewCycle9.test.ts:32` ×3, `reviewCycle12.test.ts:60` ×1). Both pass reversed.
- **Order-insensitive helpers.** Tests compare options as sets and sorted lists (`fixturesA.ts:360-373`).

**Status:** partial.

**Citations.** Order probe and shape log in `/tmp/vp3`. The hook was confirmed active by a forced failure (5 of 6 tests failed under the sentinel).

**Conflicting observations.** The engine *is* supply-order-sensitive where no test feeds several members (P07). Tests do not pin those cases either way.

**Reach.** Observed, not enumerated:
- Reversal is one permutation, not every canonical order.
- Tests that call `cycleFacts`, `combineFacts`, `resolveOwner`, `applyChanges` or `replay` directly were not permuted. Their inputs were spot-read: `combined.test.ts` overlay arrays each hold one overlay per payment.
- States inside one `decide` call after `applyChanges` were not logged.

**Would settle:** run the suite under the specific canonical order the design proposes, and log intermediate states.

---

## P12. When applyChanges adds a record to a collection, where in the collection does it go, and in what order do the later decisions of the same decide call, and the state stored in their decision contexts, see it?

**Answer.**

*Where each record goes.*
- **New attempts and allocations** are **appended at the end**. Their ids are provisional `@<proposal>:<local>`.
- **A new overlay** is appended at the end after the same-status overlays of that payment are removed. So the relative order of a payment's overlays changes, e.g. `[F, C] + confirmed` becomes `[F, C']`.
- **A cycle update** replaces the existing `CycleState` at its index. A cycle not yet present is appended, built from the host read with `cycleRevision 0`.
- **Updates to attempts, allocations and bindings** replace in place every record with the id.

*How later decisions see them.*
- Each later unit gets the accumulated state (`state = applyChanges(state, proposal.changes, proposals.length - 1)`).
- Position-reading readers (P04) see new records **after** the supplied ones. For example:
  - `occurrenceOfAttempt` finds a stored live allocation before a new one;
  - `correctionFor` and the overlay copy take the new overlay's values as last;
  - `overlayFor` returns a failed overlay wherever it sits.
- Sorting readers order the new records by their keys, with provisional ids by text (P16).

*What the decision contexts hold.*
- `contextOf` filters the accumulated state to the candidate bills **preserving array order**. So `DecisionContext.state` holds new records after stored ones, with provisional ids and `decisionId: null`.
- Replay reads that array as-is, and a JSON round trip preserves it.
- The context holds the state the decision **saw**: before its own changes, after earlier proposals'.

**Status:** answered.

**Citations.**
- `engine/state.ts:10-12`: `provisionalId`.
- `engine/state.ts:50-54`: copies.
- `engine/state.ts:72-80`: `updateCycle`.
- `engine/state.ts:84-94,122-127,200-217`.
- `engine/decide.ts:119-124,128-133`.
- `engine/decide.ts:964-1004`: `contextOf`.

**Reach:** enumerated.

---

## P13. Which code writes, reads, replaces or removes a cycle's balanceAssertion, and what does an apply_statement change do to it?

**Answer.**

*Writers* (each a `set_balance_assertion` change, which overwrites whole):
- `pastDueChanges` writes `{amount, statementDate}` only when the past-due claim's statement date can be read (`dateMeaning` `statement` or `sent`).
- `unclose` writes `{0, closedAsOf}` when:
  - the closure is a statement closure with `closedAsOf`; and
  - there is no assertion, or the assertion is older than `closedAsOf`.

  It is reached from `correctionOutcome` on Reopen, and hypothetically inside `correctionFacts`'s coverage check (`statementClosureAsBalance`, applied to a throwaway state).

*Move and remove.*
- `move_cycle_state` copies it to the successor and deletes it on the source.
- No other change removes it: not `clear_closure`, `set_closure`, `apply_statement` or `end_hold`.

*Readers.*
- `decide.balanceAsOf` and `balanceRestsOn` / `olderThanBalance`, which gate statement and past-due staleness and coverage.
- `unclose`.
- `matchAmount`'s `statementBacked`.
- `variableSettlement`.
- `cycleFacts`, which maps it to `balanceAsOf`, which `combineFacts` step 5 reads **before** `expected`.
- `displace.holdsEmailState`.

*`apply_statement`.* It never touches `balanceAssertion`. It sets `statementDate` and `expected` (deleting `settledAmount`) and `minimumDue`. A newer statement's expected amount therefore leaves an older assertion in place, and the combined view keeps the balance basis.

**Status:** answered.

**Citations.**
- `engine/types.ts:179-184`.
- `engine/state.ts:142-156,184-198`.
- `engine/decide.ts:365-395,398-401,429,635-645,702,939,956`.
- `engine/relate.ts:171-172`.
- `engine/combine.ts:148-160,358-360`.
- `engine/displace.ts:45`.
- Probe P13: assertion {5000 as of 10-01}, then a qualifying statement dated 10-15 for 8000. Changes: `apply_statement(expected 8000)`, with no change to the assertion. Combined after: `basis 'balance'`, `remainingCents 5000`, `owedCents 8000`.

**Reach:** enumerated (`grep balanceAssertion` and `set_balance_assertion` across `src/`).

---

## P14. Which readers choose among several amounts of one claim, several overlays of one payment, several verified signers, or several claims of equal kind rank, and by what rule does each choose?

**Answer.**

*Several amounts of one claim.*
- `amountOf`: the first in `claim.amounts` of the given meanings, in usd, with cents.
- `anyAmount`: the first usable, of any meaning.
- `statementAmount`: a meaning-preference chain by `cardTarget`, then `amountOf` within each meaning.
- `zeroPastDue`: the first past-due amount of 0.
- `withSigner`'s `templateDigest` and `ownerLocator`: via `amountOf` / `anyAmount`.
- `statementFacts` `generic`: `some`.

*Several overlays of one payment.*
- `overlayFor`: the first failed, else the last.
- `correctionFor`: per field, the last that defines it.
- The `put_overlay` copy: per field, the last.
- `combineFacts`, `emailHeldByBilltap`, `entryEnded` and `entryNow` use these two helpers.

*Several verified signers.*
- `acceptSigner`: accepted when **any** signer matches.
- `trustOf`: every candidate view must accept some signer.
- `acceptedSignerOf`: the **first** matching signer, in `verifiedSigners` order, recorded as `acceptedSigner`.

*Claims of equal kind rank* (only `failed` and `returned` share rank 2).
- `primaryClaim`: a stable sort, so the first supplied decides ownership.
- `unitsOf`: a stable sort, so the decision order is supply order.
- `refineUnit`: the claim identical to `primaryClaim` keeps the event's resolution; the other is re-resolved alone.
- `SEVERAL_PRECEDENCE` (no single owner) puts `failed` before `returned`.
- `several()` card: the first claim of `unit.kind`.

**Status:** answered.

**Citations.**
- `engine/relate.ts:15-26,141-158`.
- `engine/decide.ts:140-147,280-286,299,498,534-546,676,907`.
- `engine/combine.ts:47-70`.
- `engine/state.ts:210-214`.
- `engine/owner.ts:68-75,112-114`.

**Reach:** enumerated.

---

## P15. Can an engine state supplied to decide, replay or displace hold two records with one id, or two cycles or occurrences with one key, and what does each reader do then?

**Answer.**
- **Nothing refuses it.** No engine function checks uniqueness. `decodeDecisionInputs` checks only that the arrays exist.
- **The store holds at most one record per kind and key.** Ids for most records; `occurrence` for `CycleState`. So one snapshot cannot hold duplicates. A state assembled by concatenation, or a host read repeating a key, can.

*Readers' behavior with duplicates.*
- **Duplicate attempt id:**
  - `state.attempts.find` takes the first;
  - the `cycleFacts` `attemptsById` Map takes the last;
  - `billAttempts` lists both (e.g. step 2 `same.length 2` gives `other_accepted` with a repeated id);
  - `updateAttempt` changes all.
- **Duplicate allocation id:**
  - `updateAllocation` changes all;
  - `lastHeld` keeps the first on a full tie;
  - `correctionChanges` emits one reverse per copy.
- **Duplicate cycle occurrence:**
  - `cycleOf`, `cycleFacts` and `updateCycle` use the first;
  - `displace` iterates both.
- **Duplicate host occurrence key, or one key in two bills:**
  - `findOccurrence` takes the first bill and occurrence;
  - `occurrencesInOrder` iterates both (`assignReceipt` / `newPaymentCycle` could list the key twice in `cycles`);
  - allocation filters match by `occurrence` alone, across bills.
- **Duplicate binding (id, revision):** `candidatesOf` uses the first; `update_binding` changes all.
- **Duplicate `eventIndex` across events:** the later event's units are never resolved or decided (`resolved` Map by `eventIndex`). `contextOf` drops the twin from `otherEvents`.

**Status:** partial. Engine behavior is answered. Whether S6 or the host can supply duplicates is unresolved.

**Citations.**
- `records/records.ts:254-274`: `keyOf`.
- `store/kernel.ts:286-349`: put by key.
- `engine/decide.ts:113-118,127,985`.
- `engine/combine.ts:272-283,296-297`.
- `engine/state.ts:56-80`.
- `engine/owner.ts:88-93,381-384`.
- `engine/displace.ts:52-58`.
- `engine/replay.ts:67-82`.
- Probes:
  - P15.dupEvent: events `0:received` and `0:scheduled` with the same `eventIndex` 0 gave one proposal (`0:received`); the scheduled claim was never decided.
  - P15.dupCycle: two `CycleState`s for one key, the second with `expected 5000`; `combinedOf` used the first (`basis 'billtap'`).
  - P15.dupDisplace: two cycles with one key gave 2 moves.

**Reach:** derived plus observed.

**Would settle:**
- S6's `EngineState` assembly;
- the host contract on occurrence-key uniqueness across bills (no statement found in `context/HOST-REFERENCE.md` or `context/CONTRACTS.md`; trail cold: searched "unique", "occurrence key", "slot");
- the parser's `eventIndex` uniqueness. "The event's position in the email" is specified at `FEAT-001-design-08_HANDOFF.md:195`; C6 is not built.

---

## P16. Where are provisional record ids (@N:M) and stored ids compared with each other or sorted together, and how do they order as text?

**Answer.**

*Where they meet.* Within one `decide` call, provisional ids join stored ones in:
- `billAttempts` sort, tie-break on `id` after `effectiveDate` (`owner.ts:381-384`);
- `cycleFacts` `lastHeld` tie-break `a.id > held.id` (`combine.ts:297`);
- the `cycleFacts.emailPayments` sort and the `heldByBilltap` pairable sort, by `ref` (attempt id) after date (`combine.ts:219,329`).

*Equality checks* (no ordering): `refTo` / `refId` (`state.ts:15-22`), `e.ref !== except` (`owner.ts:358`), and `a.id === …` finds.

*Where they don't meet.* `displace` sorts `here` by id (`displace.ts:60-61`), but it receives stored state only (no provisional ids unless a caller passes them). The store sorts raised ids (`kernel.ts:485,492,506`) over stored ids only.

*Text order.*
- `'@'` is U+0040. It sorts after digits and `':'`, and before `'A'–'Z'` and `'a'–'z'`.
- Numbers are not padded, so `@10:0 < @2:0`, and stored `inst:PaymentAttempt:10 < inst:PaymentAttempt:9`.
- The stored id forms are:
  - `${installationId}:${kind}:${counter}` (`store/kernel.ts:360-364`; `store/port.ts:48-49`);
  - `${decisionId}:${local}` for S6-renamed records (comment `engine/state.ts:9`, not built).

**Status:** answered.

**Citations.** Probe P16: the sorted list was `["0abc","@0:0","@10:0","@2:0","Z:1","a:1","d1:0","inst:PaymentAttempt:10","inst:PaymentAttempt:9"]`.

**Reach:** enumerated for engine comparisons. Text order observed. The S6 rename form is unresolved (not built).

---

## P17. Are the record instants the engine compares as text (an allocation's reversedAt and mergedAt) always in one canonical form, so that their text order is their time order, and what checks or produces that form?

**Answer.** Not guaranteed inside the engine.

*Where the comparison happens.* `cycleFacts` compares `reversedAt ?? mergedAt` as text, with `'￿'` standing for live (`combine.ts:296-297`).

*What produces the instants.*
- The engine writes `reversedAt` and `suspendedAt` from `DecideInput.now.device` / `DisplaceInput.now` unchanged (`decide.ts:325,841`; `displace.ts:79,81`; `state.ts:128-133`).
- No engine code validates or canonicalizes them. `isCanonicalInstant` and `canonicalInstant` exist (`core/time.ts:36-38,68-70`) and have no engine caller.
- The engine never writes `mergedAt`.

*What gives the canonical form.*
- The record codec: `instant` schema `check` returns `canonicalInstant(v)` for every instant field on `encode` and decode (`records/schema.ts:65-68`; `records/records.ts:124-125`; `store/kernel.ts:347`). So allocations stored through the store are canonical `YYYY-MM-DDTHH:MM:SS.sssZ`, where text order equals time order (`core/types.ts:7-10`).
- `systemClock.now` emits canonical text (`core/systemClock.ts:15`).

*Where non-canonical text could survive.*
- In-memory states inside one `decide` call: possible if a caller passes non-canonical `now.device`.
- `Decision.inputs`, which is stored as plain `json` and not canonicalized (`records/records.ts:151`). Replay's `ctx.state` keeps whatever text `decide` saw.
- Example: the valid but non-canonical `…T00:00:00Z` sorts after `…T00:00:00.500Z` (`'Z' > '.'`).

**Status:** partial.

**Reach:** derived. What the unbuilt S6 passes as `now.device`, and whether it re-reads states from the store, is unresolved.

**Would settle:** S6's construction of `DecideInput.now` and `DisplaceInput.now`.

---

## P18. Which ids and keys can a CardSpec name (its attempts, payments and options fields), and can a card name a reported failure supplied in EngineState.reportedFailures?

**Answer.**

*The fields.*
- `attempts: RecordRef[]`: a stored attempt `{id}`, or a provisional `{local, proposal?}` via `refTo` of an `@N:M` id.
- `payments: PaymentId[]`: the host's user-entry ids.
- `options: {billId, occurrence}[]`: host occurrence keys.

*What each card builder fills.*

| Card | Fields filled |
|---|---|
| `payment_row` | `attempts [{local:0}]` |
| `which_payment_failed` (single owner) | `attempts` = `res.attemptIds`, or the cycle's accepted email refs (`acceptedOn`, which may be provisional); `payments` = `res.paymentIds`, or `entriesOn` (sorted entry ids) |
| `failure_unverified` | `attempts` = `res.attemptIds`; `payments` = `paymentId` / `paymentIds` |
| `refund_matches`, `another_payment_email`, `receipt_after_return` | `attempts` = `res.attemptIds`; `payments` (via `entry`) |
| `two_cycles` | `options` = the cycles, plus `attempts` when `places` |
| `two_bills`, `several()` `which_payment_failed` / `failure_unverified` | `options` only |
| `displaced_payment` | `attempts [{id}]` plus `options` |
| `earlier_open`, `past_due_after_payments`, `partial`, `card_below_balance`, `ask`, `early_payment`, `receipt_differs` | none of `attempts` / `options`; `payments` only via `entry` where the builder spreads it |

*Reported failures.* A card cannot name one. `ReportedFailure` carries `billId`, `claim` and `observationId`, and `CardSpec` has no field for an observation or claim. Step 3b returns `attemptIds: []` with no `paymentId`, so its `receipt_after_return` card carries `attempts: []` and no `payments`. `wording.params` is `{}` throughout.

**Status:** answered.

**Citations.**
- `engine/types.ts:70-75,225-241`.
- `engine/decide.ts:607-623,664-692,753-756,760-825,920-924,943-946`.
- `engine/displace.ts:85-89`.
- `engine/owner.ts:474-478`.

**Reach:** enumerated (every `cards.push` in `src/engine`).

---

## P19. Which record writes raise a PaymentAttempt's revision, and which raise only an Allocation's occurrence and the bill, in the store's write effects?

**Answer.**

*Raise the attempt's revision.* Only a `PaymentAttempt` content change. That is:
- a creation; or
- an update that changes any field other than the bookkeeping `firstShownAt` / `evidenceIds`; or
- an update that **adds** an evidence id.

Its key goes into `raises.attempts`, which is skipped on removal. The kernel then writes `revision + 1` once per commit. On creation, `withManaged` first sets `revision` to 0, so the stored value ends at 1. The same write also raises the bill and the occurrences of **every** allocation of that attempt (any state).

*Raise bill and occurrence only, never an attempt.*
- An `Allocation` write raises the bill and the occurrence of each side: `reallocate` raises old and new keys, and a removal goes to `removedOccurrences`. This covers create (`allocate`), `reversedAt`, `suspendedAt`, `mergedAt` and `reallocate`.
- `PendingManualPayment` writes (`occurrence`) and `CycleState` content changes (key) do the same.

*Raise only the bill.* `Overlay` and `Card` writes. A `Decision` adds its occurrence only for money results.

*No change.* Stripping evidence only, or changing `firstShownAt` only.

**Status:** answered.

**Citations.**
- `store/effects.ts:34-44`: managed and bookkeeping fields.
- `store/effects.ts:62-66`: `addsEvidence`.
- `store/effects.ts:108-118`: the `PaymentAttempt` and `Allocation` cases.
- `store/effects.ts:119-139`.
- `store/kernel.ts:78-88`: `withManaged`.
- `store/kernel.ts:505-512`: the attempt raise.

**Conflicting observations.**
- The allocation-write test (`testing/storeSuite.ts:1259-1281`) checks only `bills` and `cycles` (`:1256`), so "does not raise the attempt" is not pinned there.
- Lines `:1234-1245` pin attempt raises for attempt writes.

**Reach:** enumerated (`raisesOf` read whole).

---

## P20. What stamps do the governing design texts give the displaced_payment picker card, and what does that card list as its occurrences and options in the code?

**Answer.**

*Design (specified).*
- The handoff's stamp table: "`displaced_payment` (picker) | the attempt's `revision`; `hostFingerprints` of the offered occurrences".
- DD-09: the picker offers the bill's open occurrences, and "the picker lists the returned key among its choices".
- S3 notes item 19: "a `displaced_payment` card offering the bill's open occurrences". The card table gives actions pick and reject, priority medium.

*Code (built).*
- `options` = every occurrence of the bill in the watch read with host `state === 'open'`, in **host read order** (not sorted, and not the engine's `isOpen`). `occurrences` = those same keys.
- The displaced key itself is never among them: the branch runs only when the key is absent from the read.
- The card also carries:
  - `attempts [{id: attemptId}]`;
  - `amountCents` = the sum of that payment's live allocations on the displaced key;
  - `paidOn` = the attempt's `effectiveDate` when the attempt is found;
  - `verified` = `attempt.source === 'reported'`;
  - actions `['pick','reject']`, priority medium, reason `displaced_payment`.
- The proposal's `occurrence` is the displaced key. `end_hold` and `set_displaced` are added only to the first payment's proposal for that cycle.
- `CardSpec` carries no stamps. Stamping is the finalizer's (S6), which is not built.

**Status:** answered.

**Citations.**
- `FEAT-001-design-08_HANDOFF.md:346`.
- `FEAT-001-design-04_DECISIONS.md:84` (DD-09).
- `FEAT-001-S3-DESIGN-NOTES.md:413,428`.
- `engine/displace.ts:57,73-96`.

**Conflicting observations.**
- Per P19, `suspend_allocation` and `reallocate` (Allocation writes) never raise the attempt's revision, which is the design's stamp for this card.
- DD-09's "returned key among its choices" is not reachable within one `displace` call. Whether a later run rebuilds the picker is S6's concern.

**Reach:** enumerated.

---

## P21. On a cycle with no expected amount and no balance figure, how do an ended email payment and a user's entry with settlement intent 'settled' dated after it combine into what the cycle still owes?

**Answer.**
- **Basis.** `'billtap'`: `remaining = max(0, billtapSide - Σ countedEmail)`.
- **The ended payment** is never counted in `countedEmail` (only `accepted` rows count).
- **The settled premise fails.** In `billtapSide` (not `reconciled`), the entry's `stillSettles` is false because an email row with `status !== 'accepted'` has `paidOn <= entry.originalOn`. With no other entry still settling, `billtapSide = max(0, owedCents - Σ counted entries)`.
- **Result.** The cycle owes the host's owed amount less the entry's amount, less any counted email payments, even though the entry was marked "settled".
- **Dates compared.** The email row's `paidOn` (the attempt's `effectiveDate`) against the entry's host `originalOn`, not its corrected date.
- **If the ended payment is `linkedTo` the entry** (DD-30), the entry itself fails (`pairEnded`) and counts for nothing.
- **Which cycle the row sits on.** The ended row is on this cycle only if its last-held allocation is here (P02). A `source: 'scheduled'` ended attempt has no row, so it does not void the premise.
- **If `host.reconciled`,** the reconciled branch applies instead.

**Status:** answered.

**Citations.**
- `engine/combine.ts:123-128,160-168,235-264,313-326`.
- Probe P21: owed 10000, entry p-1 6000 "settled" on 10-05.
  - Without the ended payment: `remainingCents 0`, settled.
  - With a failed $100 email payment dated 10-01 (ended 10-03, allocation reversed on this cycle): `remainingCents 4000`, not settled, `basis 'billtap'`.

**Reach:** observed plus derived.

---

## P22. What do a $0.00 statement's closure write, unclose, and the past-due writer do with a closure (closedBy) the cycle already holds, and which closure kinds can a statement's own cycle hold?

**Answer.**

*The $0.00 statement's closure write.* When the amount qualifies as zero, `sets` holds, and the statement is not `staleBalance`, `statementChanges` emits `set_closure nothing_due` (with `asOf` when the statement date is readable). `applyChanges` overwrites `closedBy` unconditionally and sets or deletes `closedAsOf`.
- There is no check for an existing closure. A `skipped` closure is replaced.
- A `settled_per_statement` closure (or an existing `nothing_due`) with a later `closedAsOf` makes the statement stale. Then there is no closure, no expected amount, and `apply_statement` carries only the date. With an earlier `closedAsOf`, it is replaced.
- The earlier-cycle branch writes `settled_per_statement` only on cycles that are `isOpen`, which excludes any cycle with a `closedBy`.

*`unclose`.*
- No closure: nothing.
- Any closure: `clear_closure`.
- A statement closure (`nothing_due` or `settled_per_statement`) with `closedAsOf`, and no assertion or an older one: also `set_balance_assertion {0, closedAsOf}`.
- `skipped` (or a statement closure with no `closedAsOf`) is cleared with no balance.

*The past-due writer (`pastDueChanges`).*
- On Reopen (`R6.past_due.reopen`, which requires `cycle 'closed'`), `clear_closure` for **any** kind, with no conversion to a balance. Separately, `set_balance_assertion` from the past due itself when its date is readable.
- On Alert (the cycle is open, so it has no `closedBy`), no closure change.
- `R6.not_contradicted` / `R6.past_due.date_unknown` are not routed to `pastDueChanges` (ignore / reconcile), so the closure is untouched.

*Closure kinds a statement's own cycle can hold.* The schema allows `nothing_due`, `settled_per_statement` and `skipped`.
- The engine writes `nothing_due` on the statement's own cycle, and `settled_per_statement` on earlier cycles. A cycle owned by statement X can therefore already hold `settled_per_statement` from a later statement Y read earlier.
- `skipped` has no engine writer (`set_closure` allows only the two). It comes from a non-engine writer (not built).
- `move_cycle_state` can also carry any of the three onto a successor.

**Status:** answered.

**Citations.**
- `engine/decide.ts:357-359,365-395,635-645,867-931` (notably `:897-905`).
- `engine/decide.ts:933-951,953-961`.
- `engine/state.ts:157-169`.
- `engine/types.ts:185-194`.
- `records/records.ts:195-198`.
- `engine/rules.ts:119-146`.
- Probe P22:
  - `skipped` with a $0 statement dated 10-20 or 10-28: `set_closure nothing_due` with `asOf` that date.
  - `settled_per_statement` asOf 10-25, with a $0 statement dated 10-20: no closure, no expected.
  - The same with the statement dated 10-28: `set_closure nothing_due` asOf 10-28.

**Reach:** enumerated (every `set_closure` / `clear_closure` producer) plus observed.

---

## P23. What key does decide use to order units, does the sort span the units of different events of one email, and what decides the order of equal-key units?

**Answer.**
- **Key.** `(KIND_RANK[kind], eventIndex)`. The third tuple element is a constant 0 and is unused.
- **Spans every event.** Units of every event of the email are gathered into one array (resolved against the starting state) and sorted together. A rank-2 claim of event 3 is decided before a rank-4 claim of event 0.
- **Equal keys.** `Array.prototype.sort` is stable, so equal-key units keep supply order: events in `input.events` order, then each event's `unitsOf` order (claims by `KIND_RANK`, stable, so supply order within an equal rank). In practice equal keys are failed+returned of one event, two claims of one kind (P10), or a duplicate `eventIndex` (P15).
- **The actual decision order is not purely the sort.**
  - At an event's first provisional unit, the event is re-resolved against the current state, and every undecided unit of that event of the same kind is decided. Or every undecided unit of the event, if the re-resolved units lack that kind.
  - Units gained on re-resolution are decided last, re-sorted by the same key.

**Status:** answered.

**Citations.** `engine/decide.ts:91-97,104-107,111-125,126-133`; `engine/owner.ts:68-70`.

**Reach:** enumerated (`decide` read whole).

---

## Questions the set did not ask

1. **Equal instants within one `decide` call.** When several allocations of one attempt carry the same `reversedAt` (one `now.device`), which wins `cycleFacts`'s `lastHeld`? The tie falls to id text, mixing `@N:M` provisional and stored ids. Prompted by `engine/combine.ts:296-297`, `decide.ts:325,841`.
2. **A suspended payment that later fails.** `correctionChanges` and the reschedule reverse suspended allocations too, while `cycleFacts` skips suspended allocations as rows but ranks them in `lastHeld`, and `needsPlacing` lists only `accepted` attempts. On which cycle, if any, does the ended row appear? Prompted by `decide.ts:324-326,840-842`, `combine.ts:293-300,366-376`.
3. **A receipt for a scheduled payment whose only allocation is suspended.** `owner.ts:395` treats a suspended (or merged) allocation as "counted", so the `places` branch is skipped and `occurrenceOfAttempt` falls back to the last array element. Which cycle does such a receipt confirm on?
4. **Allocations matched by occurrence alone.** `cycleFacts` (`combine.ts:300`) and `displace` (`displace.ts:44,60`) match allocations by `occurrence` without `billId`. Can two bills' occurrences share a key in a host read?
5. **A successor that already has its own `CycleState`.** `move_cycle_state` copies only `from`'s defined fields (`state.ts:187-192`). What does the successor hold afterwards, e.g. `closedBy` from one cycle and `closedAsOf` from the other?
6. **Several occurrences naming one key in `replaces`.** The successor is the first in host read order (`displace.ts:59`). Is the host's `replaces` single-valued per key?
7. **`decide` input validation.** Does anything validate `eventIndex` uniqueness, record-id uniqueness or `now.device` form? `decide` and `replay` don't (`decide.ts:100-135`, `replay.ts:67-82`); S6 and C6 are not built.
8. **`displaced_payment` options.** They are taken from host `state === 'open'`, not from the engine's `isOpen`, and kept in host read order (`displace.ts:73`). Should a host-open cycle the email side has closed or settled be offered? Is the offered order meant to be stable?
9. **`acceptedSigner` with several signers.** It records the first matching signer in `verifiedSigners` order (`relate.ts:22-26`). Is the verdict's signer order canonical (FEAT-002's verifier, not built)?
10. **Rule mismatch between withdrawn and reported failures.** A withdrawn attempt matched by amount within ±5 days (`owner.ts:424-427`) and a reported failure matched by watch period or within 5 days after (`owner.ts:468-473`) are both chosen by first match. Is there an ambiguity rule for several withdrawn attempts? (`billAttempts` is sorted, so the earliest wins.)
11. **The reconcile card for `link: 'several'`** lists `occurrences: [first]` while its `attempts` / `payments` span cycles, and the proposal's `candidates` is `[]` (`decide.ts:524,607-613`). Which occurrences does the card's stamping (hostFingerprints, cycleRevisions) cover?

Files written: `out/VERIFICATION.md`, `out/RESULT.md`.
