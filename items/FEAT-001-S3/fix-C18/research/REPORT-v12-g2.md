# Research report: round v12, group 2 (M06 to M10)

Application `/home/claude/ep-src`, revision `baa5d7c9a2d40520cb320217923307745d285579`, detached and clean before and after.
Paths are relative to `src/`. No web access. Isolation: procedural. I read the dispatch `in/`, `src/`, `context/`, the build configuration, the method files, the Workers section of `AGENTS.md`, and Git history of `src/`. I did not read the `ep-ref/` design files, anything else under `items/`, or any forbidden BillTap path.

**Method.** Source reading, plus execution on disposable copies under `/tmp` (`npm ci --ignore-scripts`; Jest scripts that call the engine). Traces come from a copy with logging added to `relate.ts` and `owner.ts`. That copy also has two off-by-default switches, used only in M10. `tsc --noEmit` was clean; `jest src/engine` passed 801 tests with the logging, and the `review*` and `decide*` suites (622 tests) passed after the switches were added. The full `npm test` / `npm run check` were not run. Harness, instrumentation diff and raw output are in `out/evidence/`.

**Reach words.** *Observed*: seen in a run. *Enumerated*: every member of a stated finite set was checked. *Derived*: follows from the cited source. *Excluded*: searched for and not found, with the search stated. *Unresolved*: not established. An observed case does not cover a class.

---

## 0. Orientation

`decide(input)` takes one email's claims plus a state (bindings, host bills, cycle records, payment attempts, allocations, overlays, pending entries), and returns proposals. Each proposal has a rule ID, record changes, cards, effects and stored inputs. `applyChanges` applies the changes. The "combined view" (`combineFacts`) derives from those records what a cycle still owes and whether it is settled.

A payment is either a **host entry** (the user's payment in the host read) or an **attempt** (a BillTap record, with source `scheduled`, `reported` = email-derived, or `manual`, allocated to a cycle).

A claim carries **one** date, `effectiveDate`, with a `dateMeaning` of `payment | scheduled | statement | due | sent` (`engine/types.ts:39-42`, `records/records.ts:108`). It has no separate payment-date field.

### Date bounds found

`mark` = the date the payment was paid; `next` = the occurrence after the payment's cycle in due-date order.

| ID | Bound | Definition | Inputs | Where |
|---|---|---|---|---|
| B1 | provisional opening | due − 21 days if monthly, else due − round(0.7 × cycleDays) | host due date, recurrence | `engine/relate.ts:67-70` |
| B2 | window opening | the cycle's recorded `statementDate`, if any. Otherwise B1, raised to the day after the latest counted payment of the **previous** occurrence, only if that one is settled with counted payments | cycle record; host occurrences; the previous cycle's whole combined view | `relate.ts:80-98` |
| B3 | ordinary watch end | `min(max(B2(next), mark+14), mark+35)`; `mark+35` if no next | B2(next), mark | `relate.ts:109-131` |
| B4 | correction watch end | later of B3 and `min(max(X, mark+14), mark+35)`, where X = the later of B1(next) and the day after **every counted payment on the same cycle**; `mark+35` if no next | B3; B1(next); the own cycle's combined view | `relate.ts:135-146` |
| B5 | earlier-revision filter | attempt is eligible only if claim date ≤ B3, and it has the same binding revision | B3 | `engine/owner.ts:626-628` |
| B6 | correction by amount | gone-out payment: `mark ≤ claim date ≤ endpoint`. Endpoint is B4 only if the binding is current **and** the kind is `failed`/`returned` **and** `dateMeaning = payment`; otherwise B3. Never-gone-out (scheduled): `claim−35 ≤ date ≤ claim` (returned) or `claim+35` (other kinds) | B3/B4 | `owner.ts:637-659` |
| B7 | credit | `mark ≤ claim ≤ B3` | B3 | `owner.ts:717, 733` |
| B8 | same payment | accepted: ±5 days; scheduled/assumed: −2 days to +5 banking days; receipt against a reported failure: the failure falls within the receipt date's watch, or the receipt is 1 to 5 days after it | attempt date; calendar | `relate.ts:155-168`, `owner.ts:454-455, 474-479, 564` |
| B9 | receipt on a paid cycle | `B2 ≤ date ≤ due+5` | B2, due | `owner.ts:216-222` |
| B10 | cycle for a date | cycles with `B2 ≤ date` (latest, or open ones) | B2 | `owner.ts:254-259, 544-557` |
| B11 | pairing email payment with host entry | ±5 days | dates, amounts | `engine/combine.ts:203-233` |
| B12 | balance as-of | adds back payments paid ≤ as-of that failed after it; subtracts counted payments after it; a `sent`-dated correction after it is "date unknown" | balance assertion, closure date | `combine.ts:139-150`, `engine/decide.ts:438-469, 506-508` |
| B13 | statement / past-due cycle | first due date ≥ claim date / latest due date < it | due dates | `owner.ts:183-210` |
| B14 | displacement window | cycle due ≥ today and inside the read window | due | `engine/displace.ts:59` |

Reach: B1 to B11 come from a search for `addDays|addBankingDays|withinDays` across `engine/*.ts` and reading the hits. B12 to B14 are plain date comparisons found while reading; I do not claim that group is closed.

**No bound is stored.** Each is recomputed from the state at the moment of each decision or replay (see M10).

---

## M06. Path trace with execution

### Literal setup

- Bill `bill-A`: amount fixed; monthly, cycleDays 30; lastPaid null; captureComplete true; active; debt null.
- K1 `bill-A@2026-11-06` (due 11-06, owed 20000, open, host remaining = 20000 − host payments; host payments have intent `partial`).
- K2 `bill-A@2026-12-06` (due 12-06, so B1 = 11-15; K1's B1 = 10-16).
- Binding `bnd` revision 1, current, active, not on probation, autoLevel auto, signing domain `acme.example`; verdict verified by that domain; inbox; fresh; no calendar closures; homeZone America/New_York; now 2026-11-20T15:00Z (11-25 for runs with a third payment dated 11-20); copyOf null; no cycle record unless a variant adds one.
- p100 $100 paid 10-10; p50 $50 paid 11-01.
- X: `returned`, $100, effectiveDate 11-02. Y: `returned`, $50, effectiveDate 11-03. `dateMeaning payment`, amount meaning `paid`, no identifiers, no confirmation number.
- Email-derived = attempt (`reported`, accepted) + allocation on K1. User entry = `manual` attempt, and separately host payment + recorded `PendingManualPayment` ("host+pending"). "email-scheduled" = attempt with source and lifecycle `scheduled`.

**Value the mission leaves open.** It says each correction carries its payment's amount and payment date. A claim has only one date, so I used the effective date in that field. "Payment date present/absent" was run as `dateMeaning payment` vs `sent`, plus a run with effectiveDate equal to the payment's own date.

"Schedule revision" is ambiguous in code. I ran it as an older binding revision (live view revision 2, claim read under 1), and separately as a changed K2 host due date. `planRevision` on a cycle record is not read by these bounds.

### Base runs (observed)

Both kinds of base setup, both orders: every step is `R6.open.alert`, outcome alert, `link=one`, `cycle=open`, matched to its own payment, effect `payment_failed`, no cards. Start K1: remaining $50.

| Order | Step | Bound consulted | Changes: host entry / email attempt | K1 remaining after |
|---|---|---|---|---|
| XY | X | B4(mark 10-10) = 11-14: ordinary 11-14, provisional 11-14, B2(K2) = 11-15, counted [10-10, 11-01] | `put_overlay(p100, failed, failedOn 11-02, evidence obs-X)` / `set_attempt_status(p100, failed, endedOn 11-02)` + `reverse_allocation` | 150 |
| XY | Y | B4(mark 11-01) = 11-15: counted [11-01] | same shape for p50, 11-03 | 200 |
| YX | Y | B4(mark 11-01) = 11-15: counted [10-10, 11-01] | p50 | 100 |
| YX | X | B4(mark 10-10) = 11-14: counted [10-10] | p100 | 200 |

End states are equal across orders (overlay list order by ID aside): K1 remaining 200, settled false; K2 remaining 200. Stored evidence: the overlay's `evidenceIds`, or the attempt's (`[obs-p, obs-X]`).

Source: canonical input (`decide.ts:171`); open cycle (`decide.ts:486-490`); match (`owner.ts:637-685`); changes (`decide.ts:387-428`); rule (`engine/rules.ts:139-145`); the outcome adds `end_hold` and the effect (`decide.ts:1116-1125`).

### One dimension at a time (observed)

| Variation | Result |
|---|---|
| failed / returned / cancelled × host / email / manual / host+pending / email-scheduled × number present / absent × `payment` / `sent` | 60 titled pairs, all `R6.open.alert` in both orders. K1 ends at 200 (email-scheduled starts at 200: scheduled money is not counted) |
| effectiveDate = payment's own date; host/email mixed; X failed with Y cancelled | same as base |
| number on one side only | same as base |
| claim numbers that conflict with stored ones | both `R6.open.alert` with **no changes** (link none), still emitting `payment_failed`; K1 stays 50 |
| host entries with intent `settled` (K1 starts settled) | first delivered X → `R6.failed.reopen`, then Y `open.alert`. First delivered Y → `R6.failed.correct`, then X `failed.reopen`. End state equal |
| older binding revision | host entries are never linked: `R6.no_owner`, ignore, K1 stays 50 (`owner.ts:664-673, 696`). Email and manual attempts of revision 1 link as in base via B5 + B3. Attempts of revision 2 read under claim revision 1: `R6.no_owner` |
| K2 due moved to 11-25 or 12-20 | both link; end 200 |
| K2 recorded `statementDate` 10-09 or 10-28 | `returned`+`payment`: both link (B4 keeps the provisional range). `sent` returns and `cancelled`: B3(10-10) = max(B2(K2), 10-24), so 10-24 or 10-28, and X (11-02) is past it: **X links nothing** (no change, attributed to K2); Y links; K1 ends at 100. Both orders alike |
| K2 recorded 11-03, 11-20, 12-04 | both link; end 200 |
| repeat of X | second is `R6.already_ended` (ignore). Host: no changes. Email: `attach_evidence` |

### Statement figure or closure on K1 (observed; host, email-`payment`, email-`sent`; both orders)

End remaining and settled state matched between orders in every one of these runs. **The rule a given claim receives did not** in several.

| K1 record | Result (`payment`-dated; `sent` noted) |
|---|---|
| balanceAssertion $0 as of 10-09 | `failed.correct` both; remaining 0. `sent`: `date_unknown`, no change |
| $0 as of 10-10 | XY: X `failed.reopen`, Y `open.alert`. YX: Y `failed.correct`, X `failed.reopen`. End 100 |
| $0 as of 11-01 | first delivered `failed.reopen`, second `open.alert`. End 150 |
| $0 as of 11-02 | XY: X `failed.correct`, Y `failed.reopen`. YX: Y `failed.reopen`, X `open.alert`. End 50. `sent`: X correct, Y `date_unknown` |
| $0 as of 11-03, 11-04 | `failed.correct` both; 0 |
| $50 as of 10-09 | first delivered `correct`, second `reopen`. End 50 |
| $50 as of 10-10 | first `reopen`, second `open.alert`. End 150 |
| $50 as of 11-01 to 11-04 | `open.alert` both; end 200 (11-01), 100 (11-02), 50 (11-03, 11-04) |
| $200 as of 10-09 to 11-04 | `open.alert` both; end 200, **300** (10-10), **350** (11-01), **250** (11-02), 200 (11-03, 11-04). Remaining can exceed the cycle's $200 owed |
| `expected` $150 or `settledAmount` $150 | first `failed.reopen`, second `open.alert`; end 150 |
| `expected` $200; `statementDate` 10-20; openRedacted.toCheck [p100] | `open.alert` both; end 200 |
| closedBy `nothing_due` (as of 11-04), `skipped`, or closedRedacted | `failed.correct` both; remaining 0 |
| closedBy `settled_per_statement` with no as-of date | `date_unknown` both; no change; 0 |

For `sent`-dated claims, any claim dated after the balance's as-of date is `date_unknown` with no change (`decide.ts:506-508`; `rules.ts:98-103`).

### Effective dates around each bound (observed: single correction, initial state, sampled dates)

Sampled for p100: 09-05, 09-06, 10-09, 10-10, 10-11, 10-27 to 10-29, 11-04, 11-05, 11-13 to 11-16, 12-06, 12-07. For p50: 09-27, 09-28, 10-27, 10-31, 11-01, 11-02, 11-14 to 11-16, 11-19 to 11-21, 12-06, 12-07.

| Setup | p100 linked | p50 linked |
|---|---|---|
| host, email, manual (returned `payment`/`sent`, cancelled) | 10-10 to 11-14 | 11-01 to 11-15 |
| email-scheduled, returned | 10-10 to 11-14 | 11-01 to 12-06 |
| email-scheduled, cancelled | earliest sample to 11-14 | earliest sample to 12-06 |
| K2 recorded 10-28: returned `payment` | to 11-14 | to 11-15 |
| K2 recorded 10-28: `sent`, cancelled | to 10-28 | to 11-15 |
| K2 recorded 11-20 (all three) | to 11-14 | to 11-20 |
| older revision | 10-10 to 11-14, outside is `no_owner` | 11-01 to 11-15, outside is `no_owner` |

Outside the range with a current binding: `open.alert`, link none, no change.

### Both corrections in one call (observed; host and email)

- Two claims of the same kind in one interpretation **throw** `malformed evidence: repeated_key`, in either supply order (`decide.ts:130-165`).
- Different kinds in one interpretation: both decided and linked; supply order does not matter.
- One event with two interpretations (same binding), one claim each: `R6.several`, reconcile, one `:owner` proposal, `which_payment_failed` card listing no attempts or payments, no change.
- Two events (index 0 and 1, either assignment): both link, decided in index order.

### Three payments, three corrections, every order (observed: 6 delivery orders, and 6 event-index assignments within one email)

X (p100) eff 11-02 in all. `expected 180` = a $180 expected amount on K1, so it starts settled.

| Run | Third payment and effs | Outcome |
|---|---|---|
| A (host, email, manual) | $30 11-05; Y 11-03, Z 11-06 | all `open.alert`; end 200 in every order |
| C | as A, expected 180 | first delivered `failed.reopen`, others alert; end 180 in every order |
| **B** | $30 **11-20**; Y 11-18, Z 11-21 | XYZ, YXZ, YZX: end **200**. XZY, ZXY, ZYX: Y is `open.alert` with **no change**; end **150**, p50 still counted |
| **D** | as B, expected 180 | same split: **180** vs **130** |
| **E** | as D, `dateMeaning sent` | Y lost in XYZ, XZY, ZXY, ZYX (**130**); only YXZ, YZX link all (**180**) |

The same split happens inside one email according to event index.

**Why (observed values, derived mechanism).**
- **B, D:** B4 for p50 reaches 11-21 only while Z's $30 (paid 11-20) is still counted on K1 (`relate.ts:139-143`). Once Z is marked failed it is 11-15, and Y (11-18) falls outside.
- **D, E:** while K1 is settled, B2(K2) is raised to 11-21 (`relate.ts:87-96`). The first correction unsettles K1 and B2(K2) returns to 11-15.
- **E:** `sent` dates use B3 only, so Y links only if it is decided while K1 is still settled.
- A lost Y is attributed to K2 (`homeCycle`, `owner.ts:705-708`), emits `payment_failed`, and writes no record of the failure.

### Not run

Cross-products beyond the rows above. Manual and host+pending under statement figures, sweeps or older revision. Supplied `reportedFailures`. Unsigned or spam mail, probation, multiple bills, calendar closures, `dateMeaning` `scheduled`/`due`/`statement`. A recorded K1 opening. Confirmed or amount-corrected overlays (one probe in M08).

### Tests that pin the path

`engine/__tests__/reviewCycle18.test.ts`: `:952-1003` identifier precedence; `:1012-1026` same-rank correction order; `:2376-2535` pins B3/B4 endpoints inclusive and exclusive, including "a counted payment dated Nov 01 raises the cutoff to Nov 02" (the other-payment floor). In the S-77 block (`:2376-2635`) each bound case applies a single correction. I found no test that applies two corrections where one payment's presence sets the other's cutoff; I searched test titles for order wording and read that block, not all 27 suites.

**Coverage:** `engine/{decide,relate,owner,state,combine,rules,canonical,claimOrder,replay,types}.ts`; `engine/__tests__/reviewCycle18.test.ts` (parts), fixtures; `records/records.ts`; `ports/host.ts`.
**Surprises:** a second payment's presence decides whether the first correction links; a recorded opening earlier than the provisional one pulls B3 back (never below mark+14, `relate.ts:127-131`) for `sent`-dated returns and cancellations, while `payment`-dated returns keep the provisional range through B4.

---

## M07. Outcome writers

For one payment's recorded outcome and one cycle's remaining amount.

### Operations

| Operation (entry point) | Records written | Bound inputs added / removed / altered |
|---|---|---|
| Receipt (`decide`) | new attempt + allocation (`decide.ts:873-878`); or `attach_evidence`, with scheduled→accepted upgrade and possible `allocate` (`:841-857`); or a `confirmed` overlay on a host entry (`:862-868`); `set_settled_amount` for variable bills (`:825-835`); `end_hold` | adds a mark and a counted payment (B4 floor of that cycle; B2 of the next if it settles) |
| Scheduled notice | new scheduled attempt + allocation; or `reschedule_attempt` (amount, effective date), `reverse_allocation`, `allocate` (`decide.ts:953-993`); `set_hold` records nothing (`state.ts:172-174`) | changes the mark; moves the allocation |
| Failed / returned / cancelled | attempt: `lifecycle`, `endedOn`, `linkedPaymentId`, evidence; `reverse_allocation` of every unreversed one; overlay `failed` for a paired or directly matched host entry (`decide.ts:387-428`); on reopen, `clear_closure`, possibly `set_balance_assertion` 0 (`:744-754`); `end_hold` | removes a counted payment: B4 floor, and B2 of the next cycle through settledness |
| Past due | `set_balance_assertion`, `clear_closure` (`decide.ts:1096-1114`) | settledness and as-of date |
| Statement | `apply_statement` (`statementDate`, `expected`, `minimumDue`; deletes `settledAmount`), closure or balance assertion, `update_binding` (`decide.ts:995-1094`; `state.ts:144-153`) | `statementDate` sets B2 directly; the figure sets settledness and B12 |
| Credit, ask, review, reconcile outcomes | cards and effects; no payment record change observed in these runs | none |
| Displacement (`displace`) | with successor: `reallocate`, `move_cycle_state` (moves `statementDate`, expected, closure, balance and others: `state.ts:28-31, 186-201`). Without: `suspend_allocation`, `end_hold`, `set_displaced` (`displace.ts:51-115`) | moves or removes counted payments and the cycle's recorded opening. Iterates **cycle records only**: with none, it does nothing (observed; `displace.ts:56`) |
| New host read | replaces host bills | due dates, recurrence, occurrence set, host entries: B1 to B4 directly |
| Store write layer | raises revisions and keeps floors (`store/effects.ts:35, 72-161`; `store/kernel.ts:300-345, 460-520`) | none of the bound inputs above |
| **User answers to cards** | **no writer**: `CardAction` and `act` are interface only (`app/types.ts:24-40, 188`) | none |
| **User entry** | **no writer**: `recordUserPayment` is a port (`ports/host.ts:91`); nothing creates `PendingManualPayment` or `manual` attempts | none |
| **Undo, remove, merge, skip, lifting a closure by the user** | **no writer** of `withdrawn`, `mergedAt`, `closedBy: skipped`, `closedRedacted: true`, `openRedacted`, overlay `amountCents`/`effectiveDate` (only carried over, `state.ts:207-216`). Readers exist (`combine.ts:308-310, 320, 350`; `allocation.ts:14-19`) | none |
| Settlement end (RA rules) | rules exist; no producer of that trigger found | none |

Exclusion searches: emitters of all 19 change kinds in `decide.ts` and `displace.ts`; grep over non-test `src` for the field names; no module outside `engine/` imports the engine, and `state.ts:1-3` says a later layer (S6) will map changes to writes.

### Pairs: does the second depend on the first?

**Enumerated over 18 operation instances, sampled over values.** Instances: receipts (new $20; confirming scheduled $40; about host entry $30), notices (new $20; reschedule), returns (p100; p50 dated 11-18), cancel of the scheduled, return of the host entry, statements ($200 due; $0 due), past due $50, displacement (gone; successor), host read changes (entry added; entry dropped; owed 150; K2 due 12-12). Base: p100 $100 10-22 (email), p50 $50 11-01 (email), h30 $30 10-20 (host), scheduled $40 11-05, a K1 cycle record; once open, once with expected $180 (settled). "Not observed" is not proof of independence.

238 ordered pairs per base (second is an engine operation): second's result differed in **67** (open) and **71** (expected 180). 153 unordered pairs: end state differed by order in **26** and **32**.

Second operation → first operations that changed its result (union of both bases; `E` = only expected-180):

| Second | Changed by | Where the dependence arises |
|---|---|---|
| new receipt | scheduled notice (E), return of entry, both displacements, host entry added/dropped | held-payment tests and placement: `owner.ts:525-541`; B2 |
| receipt confirming scheduled | cancel, return of entry, displacements, entry dropped | lifecycle and held payments: `owner.ts:387-541` |
| receipt about entry | return of entry, displacements, entry dropped | entry standing: `owner.ts:233-236, 335-340` |
| new scheduled notice | return p100, return of entry, statement $0, past due, displacements, host changes, statement $200 (E) | cycle open test and B2/B10: `relate.ts:73-98` |
| reschedule | cancel, statement $0, displacements, entry added, owed 150; returns, statement $200, past due, entry dropped (E) | named ended attempt wins: `owner.ts:568-577` |
| return p100 | statement $0, successor displacement, entry added, owed 150; return of entry, statement $200, past due, gone, entry dropped (E) | open/closed and coverage: `decide.ts:486-503` |
| return p50 (11-18) | displacement gone, **K2 due moved** | B4 via B1(next) |
| cancel | reschedule, statement $0, successor displacement, entry added, owed 150; more under E | attempt state; open/closed |
| return of entry | statement $0, displacements, entry added/dropped, owed 150; return p100, statement $200, past due (E) | as above |
| statement $200 / $0 | each other, past due, displacements | newer-evidence test: `decide.ts:453-469` |
| past due | statement $0, displacements, entry added, owed 150; returns, statement $200, entry dropped (E) | cycle contradiction test |
| displacement | notices, returns, cancel, the other displacement | which allocations exist and are live: `displace.ts:39-49` |

The full order-dependent end-state list is in `evidence/m07.txt`. The lines that create dependence in general: `decide` reapplies each proposal to the state before the next unit (`decide.ts:187`); every bound reads current records (table B); attempts and overlays are keyed by identity, so two operations on different payments still interact through the cycle's combined view (`combine.ts:97-181`).

**Coverage:** `engine/*.ts`; `store/effects.ts`; `store/kernel.ts` (grep and sections); `records/records.ts`; `ports/{host,feat002}.ts`; `app/types.ts`.
**Surprises:** several state fields the combined view reads have no writer; displacement ignores a cycle that has allocations but no cycle record.

---

## M08. Joint consistency

### What is retained after a status change

| Field | Writer | Readers | Source of value |
|---|---|---|---|
| attempt `effectiveDate` (paid or scheduled date) | create/reschedule (`state.ts:86-105`) | B3 to B8, combine | claim |
| attempt `lifecycle` (`failed` covers both failed and returned) | `set_attempt_status` (`state.ts:116-123`; value from `decide.ts:393`) | owner, combine | claim kind |
| attempt `endedOn` | same | `combine.ts:147-149` (add-back), failure relations | claim date |
| attempt `source`, `amountCents`, `bindingRevision`, numbers, `noticeSentAt` | create, reschedule, attach | matching | claim / email `sentAt` |
| attempt `evidenceIds` | create, attach, status | replay context, records | observation IDs |
| attempt `linkedPaymentId` | status change (`decide.ts:381-397`) | pairing (`combine.ts:101-104, 212-216`) | pairing |
| allocation `occurrence`, `amountCents` | allocate, reallocate | combine | resolution / claim |
| allocation `reversedAt` | `reverse_allocation` | `allocation.ts:14-62` | **device clock** (`decide.ts:399`) |
| allocation `suspendedAt` | displacement | same | caller's `now` |
| overlay `status`, `failedOn`, `evidenceIds`, `decisionId: null` | `put_overlay` (`state.ts:202-220`) | `combine.ts:62-72, 106-131` | claim date; observation ID |
| overlay `amountCents`, `effectiveDate` | carried from earlier overlays only | `correctionFor` | (no producer) |
| host entry `paymentId`, `amountCents`, `paidOn`, `intent` | host | everything | host. **No status, failure date or observed time** (`ports/host.ts:22-27`) |
| pending entry `paidOn`, `paidAt`, `timeZone`, amounts, state | no producer | pairing, entry matching | (schema, `records/records.ts:127-133`) |
| cycle statement fields | statement, past due, unclose, move | combine, bounds | claim dates |

- **Observed date:** not on attempt, allocation or overlay, except as `reversedAt` for attempts. The `Observation` record has `observedAt` and `sentAt` (`records.ts:95-99`) and is reachable through `evidenceIds`; `EngineState` does not hold it.
- **Prior status:** no field. **Claim kind, `dateMeaning`:** not on these records; `Claim` records have them by schema (`records.ts:100-111`), with no producer in `src`.

By payment kind after a failure:
- **Host entry:** host fields unchanged, plus a failed overlay.
- **Email attempt:** attempt ended + allocation reversed.
- **Paired entry and attempt:** both, plus `linkedPaymentId`.
- **Manual attempt:** as email.
- **Cancelled:** same, lifecycle `cancelled` for attempts. For a host entry the overlay says `failed`.
- **Undone / merged:** no writer (M07). Readers: `withdrawn` rows come from the last-held allocation (`combine.ts:308-310`); a `merged` allocation on an accepted attempt counts only as the linked entry (`combine.ts:320`).

### Coupling rules and combinations that cannot coexist

All **derived** for histories written by this engine; the record schema enforces none of them.
- `endedOn` is set exactly when `lifecycle` is `failed` or `cancelled` (only `set_attempt_status` writes either).
- An ended attempt has no unreversed allocation in the state it was decided from (`decide.ts:398-400`). Displacement moves allocations afterward, with marks unchanged.
- A reschedule can reverse an allocation while the attempt stays `scheduled`.
- At most one failed and one confirmed overlay per entry after `applyChanges`; a new overlay replaces only the one of the same failed-ness (`state.ts:216-218`). A `confirmed` one therefore survives beside a `failed` one (**observed**), and `overlayFor` lets failed win.
- A later failed overlay would replace `failedOn` and evidence, but `decide` sends a repeat to `R6.already_ended` with no changes (**observed**).

### Later operations that erase or alter

`reschedule` overwrites date and amount. Receipt upgrade overwrites source and lifecycle (`state.ts:106-115`). `apply_statement` deletes `settledAmount`. `clear_closure` deletes `closedBy`/`closedAsOf`. `move_cycle_state` moves cycle fields off the old key. A host read can drop an entry: for a paired payment the overlay and `linkedPaymentId` then point at nothing (**observed**; remaining stays 200). After displacement with no successor, a later return still matches and reverses the suspended allocation (**observed**).

### Distinct histories, identical records (observed; same observation IDs)

1. **Host entry:** failed, returned and cancelled, each `payment`- or `sent`-dated, same date → identical:
   `{"overlays":[{"id":"d-0:0","billId":"bill-A","paymentId":"p100","status":"failed","failedOn":"2026-11-02","evidenceIds":["obs-c"],"decisionId":null}]}`.
   Observing on 11-03 or 11-13 also gives identical records.
2. **Email attempt:** failed vs returned, `payment` or `sent` → identical. Cancelled differs (lifecycle). Observation day differs only in `reversedAt`.
3. H1: scheduled notice (11-05) → receipt upgrades it → return (11-12). H2: receipt → second receipt → return. Both leave:
   attempt `{source:"reported", lifecycle:"failed", effectiveDate:"2026-11-05", endedOn:"2026-11-12", evidenceIds:["obs-1","obs-2","obs-3"]}` plus one reversed allocation. They would differ through `noticeSentAt` if `sentAt` were supplied, or through stored Claim records.
4. A correction that links nothing changes no payment or cycle record (M06).

Reach: the groups are observed for the setups listed; other histories are unresolved.

**Coverage:** `engine/{state,decide,combine,allocation,owner,displace}.ts`; `records/{records,codec,schema}.ts`; `ports/host.ts`.
**Surprises:** history 3; a `cancelled` host entry is recorded as `failed`.

---

## M09. Producer execution model

**One call receives** (`types.ts:92-102`): the state for the candidate bills, **one** observation, `events[]` (each with an `eventIndex` and interpretations, each with claims), copy, freshness, calendar, zone, clock.

**Phases of `decide` (`decide.ts:168-208`)**

| Phase | State visible |
|---|---|
| 1. Refuse malformed evidence (`:169`); throws, deciding nothing | none |
| 2. Canonicalize everything (`:171`, `canonical.ts:124`) | input |
| 3. Provisional units for every event, sorted (`:176-178`) | **starting** state |
| 4. Main loop (`:180-200`): at an event's first turn, resolve its owner against the **current** state and cache it with that state (`selectionState`); then decide each unit and apply its changes (`:187`) | owner: state at the event's first turn. Facts and changes: current |
| 5. Units gained at actual resolution run last, same cached owner (`:201-206`) | current |

A later claim of a single-owner event that is not the primary claim or past due is **re-resolved against the current state** within the cached owner (`refineUnit`, `:563-576`). So claims in one call do see each other's changes, except in which owner or bill their event was given.

`decide` returns proposals only; it writes nothing. It is synchronous and has no internal stopping point. Committing them atomically is stated by the specs (`context/specs/BillTap-Email-Payment-Detection/07-BillTap-App-Integration.md:350`), with no code in `src` doing it for decisions.

**Order keys**
- Units: kind rank (statement 0, past due 1, failed/returned 2, cancelled 3, received 4, scheduled 5, credit 6), **then event index**, then effective date, kind, claim JSON (`decide.ts:101-112`, `claimOrder.ts:4-6`). Across events of one rank, **position beats date**.
- `SEVERAL_PRECEDENCE` picks the kind of an `:owner` unit (`decide.ts:82-99`).
- Claims: (rank, date, kind). Interpretations: (bindingId, revision). Events: index (`canonical.ts:56-80`).
- Host occurrences: (due date, key); entries: (paidOn, id) (`canonical.ts:82-95`, `relate.ts:49-61`). Cycle, attempt, allocation, overlay and pending lists are keyed too (`canonical.ts:18-26, 110-122`), so supply order does not decide.

**Who supplies order.** The caller assigns `eventIndex` (a position; duplicates are refused). The order of separate calls, and so of separate emails, is entirely the caller's.

**Caller obligations found** (types, comments, `context/`): one index per event; `reportedFailures` supplied "while within 35 days" (`types.ts:61-67`); `sentAt` when known (`types.ts:93-94`); "An email's claims are decided in the order Decisions and scheduling sets" (`06-Contracts-and-ownership.md:38`, which also says the pure function reruns after a conflict); "Arrival order never decides what happened to the money" (`03-Decisions-and-scheduling.md:21`). I found **no obligation about the order between emails**.

**Re-evaluation.** None in `src`. Searched non-test `src` for `supersedes`, `re_ask`, `reevaluate`, `re-evaluat`: only schema fields and the method `reevaluate(billIds)` declared at `app/types.ts:185`, with no implementation. A correction already decided is never revisited. `reportedFailures` is read only by later receipts and scheduled notices (`decide.ts:348`, `owner.ts:308-314, 474`), not by corrections, and no change records an unlinked correction, so a caller would have to derive it. Specs say new evidence produces a new superseding decision (`04-Data-privacy-and-compliance.md:208`).

**Observed**
- Events Y(0), Z(1): both link. Z(0), Y(1): Y links nothing (M06 B mechanism).
- One interpretation: order follows (rank, date, kind) whatever the supply order.
- `returned(X) + failed(Z)`: the second unit's `selectionState` is the pre-event state and its evaluation state shows X ended.

Capacity: no count limit on events or claims found in `decide`; limits on reruns are in the specs (`06…:75`), with no code.

**Coverage:** `engine/{decide,canonical,claimOrder,owner,types,replay}.ts`; `context/{CONTRACTS,MODULE}.md`; grep of specs 03, 04, 06, 07.
**Surprises:** the owner is cached per event while facts are read live; across events, position outranks date.

---

## M10. Already-issued state

### Shape

`Decision.inputs` is plain JSON in the record (`records/records.ts:150-151`; also `rulesVersion`, `supersedes`, `decidedAt`). No producer of `Decision` records exists in `src`.

Current (`types.ts:253-278`; produced by `contextOf`, `decide.ts:1127`):
- `{version: 2, facts, context}`
- `context`: `eventIndex, eventKey, kind:'claim', interpretations, claimKind, observation{id, location, setAside, sentAt?}, otherEvents, copyOf, freshness, calendar, homeZone, now, state, selectionState|null`
- `state`: `bindings, host, cycles, attempts, allocations, overlays, pending, reportedFailures?`

**No bound, deadline, calendar version or rules version is stored in `inputs`.** Every bound is recomputed. `context/CONTRACTS.md:81-82` states that "every decision stores `version` and each deadline it computed", "so replay never recomputes a date". The engine's inputs do not do that.

### Validators (`engine/replay.ts`)

- `decodeDecisionInputs` (`:78-88`): exact top-level keys; `version === 2`; `checkFacts` on facts (`facts.ts:179-200`); exact context keys; `claimKind` a known kind; state arrays exist (`:69-73`). No check of array elements.
- `replayProposal` (`:32-60`): throws on version ≠ 2 and on malformed evidence; rebuilds the environment, resolves the owner from `selectionState ?? state`, requires exactly one unit matching `eventKey` and `claimKind` or throws "the stored inputs do not give the decision they were recorded for"; then `decideUnit` with stored `state`.
- `replay` (`:26-29`) returns only `{outcome, ruleId, facts}`, with **recomputed** facts. Stored facts are validated, never read; stored changes are not inputs.

### Before and after another payment changed status (observed; expected 180, payments 100/50/30, Y dated `sent` 11-18)

| Y decided | Stored state | Decision | Replay |
|---|---|---|---|
| before X | all accepted | `R6.failed.reopen`, link one, status change + reverse | same |
| after X | p100 failed | `R6.open.alert`, link none, no change | same |

Each replays from its own snapshot; later state changes do not affect it.

### When a bound function returns a different value

Forced with the test switches (observed):

| Stored decision | Change | Replay |
|---|---|---|
| open cycle, `open.alert`, link one, 2 changes | B4 − 10 days | same rule and outcome; **link none, no changes** |
| closed cycle, `failed.correct` | B4 − 10 days | **`R6.failed.reconcile`** |
| older revision, `open.alert` | window = due − 40 | **throws** (unit not reproduced) |
| receipt, `R9.auto` | window = due − 60 | **throws** |

Nothing checks for this; a replay that silently differs is possible in the first two.

**This has already happened in history.** Version 2 arrived in `1e2e58c` (2026-12-20 21:14). B4 (`correctionWatchEnd`) was added later, in `2c14f48` (22:45), with the version unchanged. I decided a case with the `1e2e58c` engine (email p100, K2 statementDate 10-28, return dated 11-02): `R6.open.alert`, **link none, no changes**. The `baa5d7c` engine decodes the same JSON and replays it as `R6.open.alert`, **link one, `set_attempt_status` + `reverse_allocation`** (`evidence/m10-cross-version.txt`).

### Shapes by writer era (from history)

| Shape | Writer era | Current handling | Observed in a store? |
|---|---|---|---|
| v1, no `unitOwner` | from `d5667a3` (12-05) | decode → null; replay throws | no: producible only |
| v1 with `unitOwner` (cycle 5) | `e69c995` to before `1e2e58c` | same | producible only |
| v2, earlier bound code | `1e2e58c`, `b8f1d77` | decodes; **not distinguishable** from current v2 | producible only |
| v2, current | from `2c14f48` | decodes | producible only (my runs) |

Version and context keys distinguish v1 from v2. Nothing distinguishes the two v2 bound behaviors. `context/MODULE.md:58` records that this repository has saved no payment-decision records outside tests (DF-01, 2026-12-07); `engine/__tests__/syntheticS71.json` holds inputs, not stored decisions. What any device holds is beyond the repository.

### Literal-shape probes (observed, current engine)

| Edit to stored JSON | Decode | Replay |
|---|---|---|
| tampered `facts.link` | ok | recomputed value returned |
| `version: 1` | null | — |
| extra context key | null | — |
| extra key in `state` or `state.cycles[0]` | ok | same rule |
| attempt without `effectiveDate` | ok | same rule |
| host occurrence without `dueDate`; bill without `recurrence` | ok | throws while computing |

Next operations (restore, retry, reverse, reconcile) on a stored decision: only decode and replay exist in `src`; no code retries, reverses or supersedes one.

Unresolved: whether `EngineState` element shapes changed within v2; history of non-bound logic within v2 beyond what is listed.

**Coverage:** `engine/{replay,types,decide,canonical,facts}.ts`; `records/{records,codec}.ts`; `git log` on `engine/{replay,types,relate,owner,combine}.ts`; `context/{CONTRACTS,MODULE}.md`.
**Surprises:** the CONTRACTS obligation; the bound change under an unchanged version.

---

## Cross-mission discoveries

1. **Bounds read the records that corrections change.** B4 reads the own cycle's counted payments; B2 reads the previous cycle's settledness. A correction changes both. This is the source of the M06 order differences (B, D, E), part of M07's pair dependences, and, through stored snapshots, what M10 replays.
2. **The same input can leave no trace.** A correction outside a bound writes no record (M06, M08), nothing re-evaluates it (M09), and only its stored decision inputs would hold it (M10), for which `src` has no writer.
3. **Which bound applies depends on claim wording.** `dateMeaning` and kind choose B3 or B4 (`owner.ts:642-643`), and neither is retained on the payment records (M08).
4. **A host read alone can change a link.** For Y (11-18) with payments p100 and p50 only: base → link none; K2 due 12-10, weekly recurrence, or K2 absent from the read → link one; adding an occurrence due 11-21 left it at none (observed).

## Partial or cold

None cold. Each mission is answered for the reach stated. Open items and what would settle them:

- **M07 pairs:** sampled over values. Settled only by a generated sweep over dates, amounts and closures.
- **M07/M08 undo, merge, card answers, user entry, settlement end:** no producer in `src`. Settled when producers exist.
- **M06 cross-products** listed under "Not run": run the harness with those combinations.
- **M10 stores:** only an actual store from a device could turn "producible" into "observed".
