# Research report: group 2, receipts and failures of one transfer, and the sender of each (M06–M11)

## 0. Read, run, and how to read this report

**Revision.** `/home/claude/ep-src` at `baa5d7c9a2d40520cb320217923307745d285579`. It was clean after the research. Paths are relative to `src/` unless they start with `context/` or `ep-ref/`.

**Reproductions.** Done in a copy, `/tmp/g2c12/app`. `npm ci --ignore-scripts`, then `npx jest`: 35 suites and 1128 tests passed. `npm run typecheck` was not run. My probes are `/tmp/g2c12/app/src/engine/__tests__/zz_probe{07,08,09,11,12}.test.ts`, with output in `/tmp/g2c12/out/`. "Observed" below means a probe or test produced it. These files are temporary.

**Reach words.** *observed* = produced by running code. *enumerated* = every site found by search and read. *derived* = follows from source, not run. *excluded* = searched for and not there. *unresolved* = not settled.

**Terms.**
- The module is a pure function, `decide(input)` (`engine/decide.ts:168-207`). It returns `DecisionProposal[]`: rule id, outcome, `changes` (writes to apply), `cards` (questions or rows with actions), `effects` (monitoring events) and `inputs` (for replay). Those proposals are the **final observation**. No app layer consumes them: nothing outside `engine/` imports `decide`, there is no `src/index.ts`, and nothing builds a stored `Decision` record from a proposal (excluded by search). Everything below is **built** in the engine and not **available** to a user.
- A **binding** ties a sender to a bill. It has numbered **revisions**, one `current` and others earlier (`engine/types.ts:15-36`).
- An **attempt** is a payment record; an **allocation** counts it on a billing **cycle** (occurrence).
- A receipt is a `received` claim. A "correction" is a `failed`, `returned`, `cancelled` or `past_due` claim (`engine/facts.ts:171-173`).

---

## M06. Claims from the email's other events

### Answer

**Type.** `emailClaims: readonly ClaimView[]` on `Candidate` (`engine/owner.ts:19-30`, field at 23-24). `ClaimView` is `kind, amounts, effectiveDate, dateMeaning, identifiers, confirmationNumber, scheduleId, plainTextAgrees` (`engine/types.ts:39-42`).

**Build** (`engine/owner.ts:93-97`), once per candidate:
1. Every event of the email whose `eventIndex` differs from this event's. All interpretations of the **same** event are excluded.
2. Of those, each interpretation whose `bindingId` matches any supplied binding view with the candidate's `billId` (line 96). Revision, `current`, status (including `paused`), account-suffix rule-out and verification are **not** tested.
3. All claims of those interpretations. No kind filter.

The list is not deduplicated. It follows the canonical event, interpretation and claim order. Every reader uses `some` or `filter` followed by `every`/`some`, so order and duplicates do not change a decision (derived). Duplicates do remain in the list (observed: two identical `returned` entries).

**Identity.** At build time the event index, `bindingId` and `revision` of each source are available. After `flatMap` only the claim objects remain. Observed keys: `kind, amounts, effectiveDate, dateMeaning, identifiers, plainTextAgrees` (plus `confirmationNumber` and `scheduleId` when present). A reader therefore cannot tell which event, binding or revision a sibling claim came from.

**Readers (enumerated: exactly three).**

| Reader | Claims kept | Fields used | Decision | Path to final observation |
|---|---|---|---|---|
| `reportedFailuresOf`, `owner.ts:308-314` (own claims + `emailClaims` + state list) | failed, returned, cancelled | `confirmationNumber`, amount, `effectiveDate` (at 474-479) | receipt relation `failed_on_or_before` or `failed_after` | `R9.kept_as_evidence` (nothing written) or `R9.ask` card `receipt_after_return` |
| `resolveCorrection` same-email test, `owner.ts:699-705` | scheduled (`namesScheduled`), received (`namesReceived`); `c !== claim` | `scheduleId`, `confirmationNumber`, amount, date | correction `link: 'same_email'` | `R6.same_email` (ignore), or `R5.review` first if untrusted or on probation |
| `scheduledFacts`, `decide.ts:343-356` (own + `emailClaims` + state list) | cancelled, failed, returned (`namesScheduled`, `c !== claim`) | same | `current: false` | `R8.notice` instead of `R8.pending`: no attempt, no hold |

- `watchedAt` (`owner.ts:329-332`) and `namesReceived` (`owner.ts:293-301`) do **not** read `emailClaims`. They receive single dates or claims from the callers above.
- `c !== claim` is reference identity. A sibling claim equal in every field still counts.
- **Other handling of `Candidate`:** sorted by `billId, bindingId, view.revision` (`owner.ts:100`); held by reference in `CandidateResolution.cand` (`owner.ts:33-34`) and reused by `refineUnit` (`decide.ts:563-576`), so `emailClaims` is **not** recomputed for later claims of the same event. No spread, serialization or equality comparison of a `Candidate` was found. The decision context stores `otherEvents` instead (`decide.ts:1145-1148`).
- **Declarations, exports, tests:** `Candidate` is exported from `engine/owner.ts` and type-imported by `decide.ts:16`; it is not exported by `engine/index.ts`. No test or fixture constructs or asserts `emailClaims`, or imports `Candidate`/`candidatesOf` (excluded by grep).

**Observed filter cases** (a receipt, with a sibling failure event):

| Sibling failure read by | Its own decision | The receipt |
|---|---|---|
| a `paused` binding of the same bill | `R4.unbound` | `R9.kept_as_evidence` |
| a binding ruled out by account suffix | `R6.no_owner` | `R9.kept_as_evidence` |
| a binding of another bill | `R6.no_owner` | `R9.auto` |
| the other interpretation of the **same** event | two candidates → one `R6.several` | (no separate receipt decision) |

**Surprise.** A sibling failure that is itself rejected (paused or suffix-ruled-out sender) still stops the receipt from being recorded.

**Reach.** Build and readers: enumerated and observed. The filter has no verification input because verification is per email (`observation.verdict`, `types.ts:92-101`).

**Coverage.** `engine/*.ts` (grep for `emailClaims`, `Candidate`, `candidatesOf`, `resolveEvent`, spreads and stringification of `cand`), `engine/__tests__/`, `engine/index.ts`, `probe07`.

---

## M07. Which sender revision a claim came from

### Rule
`engine/owner.ts:84-92`:
- `view` = the supplied view with exactly `(bindingId, revision)`, else the `current` view of that `bindingId` (85-86).
- Skipped if there is no view or its status is not `active`/`broken` (74, 87).
- `earlier = interp.revision < view.revision || (view.revision === interp.revision && !view.current)` (92).

### Every site deciding or using the fact (enumerated)

| Site | Test | Value compared |
|---|---|---|
| `owner.ts:92` | `Candidate.earlier` | interpretation revision vs chosen view |
| `owner.ts:626-627` | pool: `a.bindingRevision === cand.revision && claim.effectiveDate <= watchEnds(a)` | attempt's revision **number** vs interpretation's; **no binding id** |
| `owner.ts:642` | earlier never gets `correctionWatchEnd` | `cand.earlier` |
| `owner.ts:664` | earlier never matches the user's entries | `cand.earlier` |
| `owner.ts:697` | earlier stops before the same-email and "no link" routes | `cand.earlier` |
| `decide.ts:260` | `facts.revision` for a single owner | `cand.earlier` |
| `decide.ts:267`, `:275` | several / none: `'earlier'` only if **all** candidates are earlier | `cand.earlier` |
| `rules.ts:66-69` `R4.earlier_sender` | `revision === 'earlier' && !isCorrectionRole` | `facts.revision` |
| `decide.ts:873`, `:979` | new attempt stores `bindingRevision: view.revision` | view, not interpretation |

`resolveReceived`, `resolveScheduled`, `resolveStatement` and `resolveCredit` do not consult `earlier`; the rule gate at `rules.ts:66-69` is what stops them.

**Where two sites can differ.**
- `PaymentAttempt` has `bindingRevision` and no `bindingId` (`records/records.ts:112-118`). With two bindings on one bill, an earlier `bnd-B` rev 1 return reopened a payment recorded at rev 1 by `bnd-A1` (observed).
- The pool filter uses the interpretation's revision; owner references and new attempts use the view's revision.
- A revision **newer** than the current view (rev 3 named, views 1 and 2) is `current`: the receipt auto-records under `br2` (observed).
- Rev 1 named with only the rev 2 view supplied: `earlier` is true, but trust and probation are read from the rev 2 view (the signer part is derived from `decide.ts:266/274`, `trustOf` 212-219). Its own payment's return still reopens (observed).

### Edge inputs (observed)

| Input | Result |
|---|---|
| binding id not supplied (removed) | `R4.unbound`, `revision: current` |
| removed and re-added under a new id; claim names the old id | `R4.unbound` |
| same; claim names the new id (rev 1); payment was recorded at rev 1 under the old id | `R6.failed.reopen` (a current sender reaches all payments) |
| earlier view `paused`, current `active` | `R4.unbound` |
| earlier view `broken` | works as earlier |
| one event, `A.rev1` + `B.rev2`, both receipt | `R9.ask` card `two_bills` |
| one event, `A.rev1` + `A.rev2`, both receipt | `R9.ask` card `two_bills` |
| one event, `A.rev1` + `A.rev2`, both returned, one `br1` payment | `R6.several`, card `which_payment_failed`, though one payment exists |

### Presence of binding id and revision
- Required in types: `EngineEvent.interpretations[].binding` (`types.ts:46-49`) and the stored `Claim.interpretation` (`records/records.ts:100-111`).
- `decide` validates neither at run time (`refuseMalformed`, `decide.ts:158-165`, covers other things).
- Replay decoder does not check them (`replay.ts:78-87`). A context with the binding removed decodes, then replay throws `TypeError … reading 'bindingId'`; with only the named revision removed it replays `R9.auto` (observed).
- Entry routes: live reading/ingest is specified (`ep-ref/08_HANDOFF.md:626-656`) and **not built**. Stored records: no code turns `Claim` records into `decide` input. Replay: from `inputs.context`. Tests: `interp()` defaults to revision 1 (`engine/__tests__/fixturesA.ts:187-189`).

### What an earlier revision can do
Setup: rev 1 earlier, rev 2 current; a payment recorded at `br1` ("own") or `br2` ("other"). Observed, except where a cell says derived.

| Claim from rev 1 | Own payment | Other payment | User's entry only |
|---|---|---|---|
| receipt, scheduled, statement, credit | `R4.earlier_sender`: no change, card or effect | same | same (derived from the rule gate) |
| failed / returned, inside watch | `R6.failed.reopen`: attempt failed, allocation reversed, `payment_reopened` | `R6.no_owner` | `R6.no_owner` (a current sender writes an overlay and reopens) |
| cancelled, inside watch | `R6.cancelled.accepted`: cancelled, reversed, `payment_reopened` | `R6.no_owner` | not probed; `owner.ts:664` excludes entries (derived) |
| failed/returned after the ordinary watch, even with the matching number | `R6.no_owner` (a current sender with the number reopens) | | |
| **past_due**, signed | `R6.past_due.reopen`: `set_balance_assertion`, card `past_due_after_payments` {didnt_go_through, will_pay}, `payment_reopened` | **same** | **same** |
| past_due, unsigned | `R5.review` | | |
| past_due dated before the cycle's due date, no earlier cycle | `R6.no_owner` | | |

Scheduled notices: an earlier sender's **sibling cancellation** still makes a current sender's notice `current: false` (`R8.notice`, no attempt or hold), while the cancellation itself is `R6.no_owner` (observed; `decide.ts:348-350` applies no revision test).

Attempts keep their creator's `bindingRevision` when a later revision's receipt or reschedule touches them (derived, `engine/state.ts:98-115`).

### Spec text
`context/specs/BillTap-Email-Payment-Detection/03-Decisions-and-scheduling.md:133`: the earlier sender is read "for corrections to payments recorded under it, until their watch periods end", and "Its claims can only correct those payments; they never create one." Also `02-Detection-and-trust.md:55`.

**Document and code disagree (literal reading):** an earlier revision's past due reopens cycles whose payments were recorded by the current revision or by the user. It creates no payment.

**Coverage.** `engine/{owner,decide,rules,facts,relate,replay,state,types}.ts`, `records/records.ts`, grep for `earlier`, `bindingRevision`, `current`; `decideCorrections.test.ts:251-298, ~373`, `reviewCycle2.test.ts:96-117`, `reviewCycle5.test.ts:79`; `probe07`, `probe12`.

---

## M08. Life of a reported failure

### Shape
`EngineState.reportedFailures?: readonly ReportedFailure[]` (`engine/types.ts:61-75`):

| Field | Optional? | Meaning and use |
|---|---|---|
| `billId` | required | the only join key (`owner.ts:312`, `decide.ts:348`) |
| `claim: ClaimView` | required | below |
| `claim.kind` | required | any claim kind by type; readers keep failed/returned/cancelled (`owner.ts:309,312`; `decide.ts:350`) |
| `claim.effectiveDate` | required | compared with the receipt date |
| `claim.dateMeaning` | required | **not read** by any consumer of the entry |
| `claim.amounts` | required array | via `claimAmount` (`relate.ts:210-224`) |
| `claim.confirmationNumber` | optional | number route; two different numbers block the amount route (`owner.ts:474-479`) |
| `claim.scheduleId` | optional | `namesScheduled` only |
| `claim.identifiers`, `plainTextAgrees` | required | not read from the entry (suffix rule-out uses the event's own claims) |
| `observationId` | required | canonical sort only (`canonical.ts:98-103`) |

There is **no** sender, binding, revision, event index or verification field.

### Producers
**None in `src/`** (excluded by grep). No code writes the field, `decide` returns nothing of this type, and no record kind persists it. The type comment (`types.ts:61-66`) and `ep-ref/S3-DESIGN-NOTES.md` A21 (about line 630) say a later slice (S6) supplies entries that are "verified", "tied to no known payment", within 35 days of their effective date.

So, as built, **no correction of any kind or revision produces an entry**, whether or not it relates to a payment. The engine outcomes in which a correction changes no payment are `R6.open.alert` and `R6.failed.reconcile` (`link: none`), `R6.not_contradicted`, `R6.no_owner`, `R6.same_email` and `R5.review`. Which of these a future producer would supply is **unresolved**.

### Readers
`owner.ts:308-314` (receipt relation, at 474-484), `decide.ts:348-350` (notice "still current"), `canonical.ts:120` (sort), `decide.ts:74` and `replay.ts:72` (carry and shape check). `resolveCorrection` and credit matching do not read it.

### Life walk (observed, `probe08`; output `m08.txt`)

| State | Receipt sees | Scheduled notice sees |
|---|---|---|
| absent / empty | `R9.auto` (same) | `R8.pending` |
| other bill's entry | ignored | ignored |
| non-failure kind | ignored | ignored |
| matching entry | `kept_as_evidence` or `receipt_after_return` ask | named → `R8.notice`, `current: false` |
| "consumed": two receipts in one email, one entry | both matched | |
| second email, same state | matched again: nothing removes or marks an entry (derived: `applyChanges` spreads it through, `state.ts:227`) | |
| aged: 2025 entry **with the same number** | still matched (`failed_after`) | |
| aged: 2025 amount-only entry | not matched (date window) | |
| aged: 2025 `cancelled` entry, same `scheduleId` | | still suppresses (`R8.notice`, no hold) |
| no amount and no number | matches nothing | |
| `dateMeaning: sent` | counted like any date | |
| binding or revision changed since | no effect: entry carries neither | |
| bill edited | no effect: joined by `billId` only | |
| same email read again, its own failure also in the list | same results as without the duplicate | |
| the failure read again | alerts again (`R6.open.alert`); entry not consulted | |
| credit | ignores entries | |
| state reset | nothing in the engine stores it; the only copy that would be persisted is inside `DecisionInputs.context.state` and `selectionState`, which hold the whole supplied list (all bills) | |

The 35-day limit is **not** enforced by the engine, nor is verification.

**One further observed path.** A notice that reschedules a scheduled payment while an entry names it gives `R8.notice` with `reschedule_attempt` + `reverse_allocation` and **no new allocation** (`decide.ts:960-975`): the attempt stays `scheduled`, unallocated, and the cycle owes the full amount.

### Observed vs producible
No store data exists in what I could read. Entries appear only in test fixtures: `reviewCycle7.test.ts:50,127`, `reviewCycle9.test.ts:93`, many in `reviewCycle18.test.ts` (about 1205-1280, 1406, 1570, 1679, 2534, 3055), and permuted in `permute.ts:50`. All shapes are **producible** only.

**Coverage.** grep `reportedFailures|ReportedFailure` over `src/`; `engine/{types,owner,decide,canonical,replay,state}.ts`; `records/`; the design notes' A21; `probe08`.

---

## M09. One receipt and one failure, by route of arrival

### How each route compares them

Correction claims are decided before receipts in one email (kind rank: failed/returned 2, cancelled 3, received 4; `engine/claimOrder.ts:4-6`, `decide.ts:101-111`). So the two event orders give identical results (observed).

| Route | Correction is decided by | Receipt is decided by | End date applied | Receipt's mark and cycle |
|---|---|---|---|---|
| Same email | `resolveCorrection` → nothing stored matches → same-email test `owner.ts:699-705` → `namesReceived` | `resolveReceived` reported route `owner.ts:474-484` | `watchEndsFor`, via `watchedAt`; receipt-after-failure also allowed up to failure+5 (479) | mark = receipt claim date; cycle = `assignReceipt` else `homeCycle` (`owner.ts:330`) |
| Receipt first (stored) | `resolveCorrection` pool match `owner.ts:636-657` | already an attempt | current sender, failed/returned, `dateMeaning: payment`: `correctionWatchEnd`; otherwise `watchEndsFor`; earlier sender also needs `<= watchEnds` (627) | mark = `attempt.effectiveDate`; cycle = `occurrenceOfAttempt` |
| Failure first, entry supplied ("FF-reported") | `link: none` | reported route, from `state.reportedFailures` | as same email | as same email |
| Failure first, as built ("FF-none") | `link: none` | ordinary new receipt | none | `assignReceipt` |

`watchEndsFor` (`relate.ts:114-131`): no next cycle → mark+35; else max(mark+14, next window opening) capped at mark+35. `correctionWatchEnd` (`relate.ts:135-146`): the later of that and the same formula using the next cycle's provisional opening (or day after a counted payment).

The confirmation-number route has **no date limit** for a current sender (`owner.ts:629-631`, `440-452`, `475`). For an earlier sender the watch still caps it (627). A number on only one side falls back to the amount route (derived: `owner.ts:294`, `relate.ts:149-152`, `owner.ts:477`).

**Cycle for the correction.** Same-email: `newPaymentCycle(failure date)` else `homeCycle` (702). No link: `homeCycle(failure date)` (706). So a later failure date can be shown on the next cycle.

**Receipt in no cycle (observed).** All cycles closed and receipt dated before every window: alone → `R9.no_owner`; with a sibling or supplied failure → `R9.kept_as_evidence` on the 10-15 cycle (the reported route runs before placement). No occurrences at all → `R6.no_owner` and `R9.no_owner`.

### Grid

Setup: fixed $100 monthly bill; cycles O due 2026-10-15 and N due 11-15; N statement dated 10-18; receipt dated 10-05; views rev 1 earlier, rev 2 current; binding level `auto`; verified. End dates: `watchEndsFor` = **10-19**, `correctionWatchEnd` = **10-25**. Without N's statement both are 10-25. Failure dates probed: 09-29, 09-30, 10-02, 10-05, 10-12, 10-19, 10-20, 10-22, 10-25, 10-26, 10-30. All cells **observed** (`grid.jsonl`).

Columns are **receipt sender, correction sender** (C current, E earlier). In the receipt-first route, the E receipt was recorded while its revision was current.

**Outcome codes.**
- Failure: **A** `R6.open.alert`, link none, effect `payment_failed` · **S** `R6.same_email` (nothing) · **N** `R6.no_owner` (nothing) · **RO** `R6.failed.reopen`: attempt failed, allocation reversed, $100 owed, `payment_reopened` · **RC** `R6.failed.reconcile`: card `which_payment_failed`, `payment_needs_review`, payment stays · **W** `R6.several`, card `which_payment_failed`.
- Receipt: **P** `R9.auto`, relation `new`: attempt + allocation, $0 owed, card `payment_row{undo,remove}`, `payment_confirmed` · **Q** `R9.ask`, `failed_after`, card `receipt_after_return{record,reject}`, nothing written · **K** `R9.kept_as_evidence`, `failed_on_or_before`, nothing written, no card · **X(r)** `R4.earlier_sender`, nothing written (relation r computed).

#### Same email (both event orders), no number

| Failure date vs receipt | CC | CE | EC | EE |
|---|---|---|---|---|
| >5 days before (09-29) | A, P | N, P | A, X(new) | N, X(new) |
| ≤5 days before (09-30, 10-02) | A, Q | N, Q | A, X(after) | N, X(after) |
| same day (10-05) | S, K | N, K | S, X(on/before) | N, X(on/before) |
| to `watchEndsFor` end (10-12, 10-19) | S, K | N, K | S, X(on/before) | N, X(on/before) |
| between ends (10-20..10-25) | A, P | N, P | A, X(new) | N, X(new) |
| after both (10-26, 10-30) | A, P | N, P | A, X(new) | N, X(new) |

In CE the earlier failure never reaches the same-email test (`owner.ts:697`), yet the receipt still counts it (`emailClaims` has no revision filter).

**Matching number:** 09-29..10-02 → CC S,Q; CE N,Q; EC S,X; EE N,X. Every date from 10-05 to 10-30 → CC S,K; CE N,K; EC S,X; EE N,X.
**Conflicting number:** every date → CC A,P; CE N,P; EC A,X; EE N,X.

**Both claims in ONE event under two interpretations** (any dates): CC as above; **CE: a single decision, P; the failure gets no decision at all**; EC: a single `R6.several` (W); EE: a single N, the receipt gets no decision. Whether a real pipeline can produce mixed revisions inside one event is **unresolved**; the engine accepts it.

#### Receipt read first (P each time), then the failure

| Failure date | CC, EC (no number) | EE (no number) | CE |
|---|---|---|---|
| 09-29..10-02 | RC (paid stays) | N | N |
| 10-05..10-19 | RO | RO | N |
| 10-20..10-25 | **RO** | N | N |
| 10-26..10-30 | A (paid stays) | N | N |

End applied: CC/EC 10-25; EE 10-19; CE excluded by the revision filter.
**Matching number:** CC, EC: RO on **every** date 09-29..10-30. EE: RO 09-29..10-19 (no lower bound), N from 10-20. CE: N.
**Conflicting number:** CC, EC: RC for 09-29..10-12, A for 10-19..10-30 (cycle of the failure date changes once N's window opens; without N's statement the change is at 10-25). The payment is never changed. CE, EE: N.

#### Failure read first

With the entry supplied (FF-reported): the failure gives A (current correction) or N (earlier). The receipt then gets **the same relation and outcome as the same-email table** for each date and number.
As built with no producer (FF-none): **P on every date and number** for a current receipt; X(new) for an earlier one.

### Cancellation and other date meanings

| Variant | Difference from payment-dated `failed` (of 792 cells each) |
|---|---|
| `returned` | none |
| `failed` with `dateMeaning` sent, due, scheduled or statement | 6 cells: receipt first, no number, CC/EC, 10-20..10-25: A (stays paid) instead of RO (`owner.ts:642-643`) |
| `cancelled` | 59 cells, all receipt-first: (i) 37: `R6.cancelled.accepted` (attempt `cancelled`) instead of RO; (ii) 16: `R6.not_contradicted` (no card or effect) instead of RC, CC/EC no or conflicting number, 09-29..10-12; (iii) the 6 cells above give A |

Without N's statement, 10-20..10-25 falls inside the ordinary end, so the "between ends" differences disappear.

### Inputs where routes end in different states (statement variant)

| Senders, number | Failure date | Same email | Receipt first | FF-reported | FF-none |
|---|---|---|---|---|---|
| CC none | 09-30..10-02 | owes | **paid** (RC) | owes | paid |
| CC none | 10-05..10-19 | owes | owes | owes | **paid** |
| CC none | 10-20..10-25 | paid | **owes** | paid | paid |
| CC match | any | owes | owes | owes | **paid** |
| CE none / match | dates where same email owes | owes (two events), **paid** (one event) | paid | owes | paid |
| EC, EE (any) | many | owes (receipt ignored) | paid where RC, A or N | owes | owes |
| conflict CC, CE | any | paid | paid | paid | paid |

Records and messages also differ where balances agree:
- Receipt first leaves a `failed` attempt with a reversed allocation; the other routes leave no record of the receipt's payment.
- Same email emits **no effect** (S); failure first emits `payment_failed`; receipt first emits `payment_reopened`.
- With a matching number and a failure dated before the receipt: same email asks (`receipt_after_return`); receipt first reopens with no question.
- Receipt asked but not stored (level `ask`), then failure: `R6.open.alert`; the engine does nothing to the earlier ask card.

### Other observed cases
- **Probation or unsigned, same email:** `R5.review` precedes `R6.same_email` (card `failure_unverified`, `payment_needs_review`), even with link `same_email`. The receipt still gets `failed_after` or `kept_as_evidence`.
- **Confirmed schedule:** a receipt dated 10-09 confirms a schedule dated 10-05; the attempt keeps 10-05, so a failure dated 10-07, before the receipt, reopens it.
- **Older stored payment (09-20) plus one new email with receipt 10-01 and failure 10-03:** the failure reopens the **old** September payment **and** the new receipt is `kept_as_evidence` against the same failure; September and October both owe. Receipt first: receipt records, then `R6.several` changes nothing. Failure first (no entry): old payment reopens, then receipt asks `two_cycles`.

### Tests that pin cells
- `reviewCycle7.test.ts:36-45` (same email, number match, both one and two events), `:47-55` (supplied return, then receipt), about `:95-110` (user entry), `:127` (supplied cancellation and notice).
- `reviewCycle9.test.ts:85-98` (supplied return outside watch → receipt recorded).
- `reviewCycle1.test.ts:95-105`, `:125-139`.
- `reviewCycle18.test.ts` S-73 (about 1676-1800): stored and supplied failure dates, events E, F1-F5, H. S-77 (2376 onward): `watchEndsFor` vs `correctionWatchEnd` edges; earlier revision uses the ordinary end (about 2478-2486); same-email and supplied failure dated 10-25 is not linked (about 2530-2540).
- `decideOutcomes.test.ts:672-731`; `decideCorrections.test.ts:251-298`.
- I located **no** test for: an earlier-sender receipt with a failure in one email; same-email failure dated before the receipt, amount only; same-email cancellation with a receipt; same-email conflicting numbers. This rests on test names, greps and partial reads of `reviewCycle18`, not a full read.

**Spec text** (`03-Decisions-and-scheduling.md:157`): a receipt ties by number or "by amount and a date within 5 days of the payment"; `:159`: on the same day the return or failure wins. A21 in the design notes says "within 35 days" for the same-email receipt; the code uses the watch end (`owner.ts:299-300`).

**Coverage.** `engine/{owner,relate,decide,rules,claimOrder,facts}.ts`; tests above; `probe09` (11,088 grid rows), `probe12`; outputs `x.txt`, `x12.txt`, `x13.txt`, `x14.txt`.

---

## M10. From the receipt's relation to its observation

### Before the relation matters
`R1` (trash, copy, set aside), `R2` spam, `R3`, `R4.unbound` and `R4.earlier_sender` win first (`rules.ts:55-69`). With no owner: `R9.no_owner`. An unresolved owner among several candidates or cycles gives an ask with a picker and no write. `R9.same_payment`, `R9.user_payment` and `R9.auto` also need trust (`rules.ts:169-197`).

### Each relation (`engine/facts.ts:22-24`; observed, `m08.txt` section M10)

| Relation | How reached (`owner.ts`) | Rule | Writes | Card / effect |
|---|---|---|---|---|
| `new` | 525-534 | `R9.auto` | `create_attempt` (reported, accepted), `allocate`, settlement for a variable bill if in range, `end_hold` if a hold exists (`decide.ts:870-884`) | `payment_row{undo,remove}`; `payment_confirmed` |
| `new`, level `ask`, unsigned, or other gate | | `R9.ask` | none | `ask{record,reject}` (or `two_cycles`, `early_payment`, `partial`, `card_below_balance`; `decide.ts:899-950`) |
| `same_payment` | 424, 445, 462-465 | `R9.same_payment` | `attach_evidence` only (`decide.ts:840-860`) | `payment_confirmed` |
| `confirms_scheduled` | 424 | `R9.same_payment` | `attach_evidence` with upgrade to reported/accepted, `allocate` if it was on no cycle, settlement, `end_hold` | `payment_confirmed` |
| `confirms_scheduled`, demoted binding | | `R9.ask` | none; hold stays | `another_payment_email{same_payment,separate_payment}` |
| `user_payment_same` | 519 | `R9.user_payment` | `put_overlay` `confirmed` (`decide.ts:862-868`); **no `end_hold`** | `payment_confirmed` |
| `user_payment_differs` | `heldPayment`, 533 | `R9.ask` | none | `receipt_differs{update_entry,separate_payment,reject}` |
| `other_accepted` | 445-449, 464, 469, 505, 518 | `R9.ask` | none | `another_payment_email{same_payment,separate_payment}` |
| `failed_on_or_before` | 419-420 via 450, 482-484, 514 | `R9.kept_as_evidence` | **none at all**, not even `attach_evidence` (`decide.ts:697-701`) | none |
| `failed_after` | same | `R9.ask` | none | `receipt_after_return{record,reject}`; `attempts` = ended ids, empty for supplied or sibling failures |

`R9.unverified_evidence` (ignore, nothing) covers untrusted `same_payment`, `confirms_scheduled`, `user_payment_same`, `user_payment_differs`, not `other_accepted` or `failed_after` (`rules.ts:184-189`).

- **Balances and settlement** follow allocations (`combine.ts:282-386`). Settlement was not exercised by my fixed-bill probes; read from `decide.ts:825-835` (derived).
- **Holds:** only `R9.auto` and the upgrade end one. `set_hold` records nothing on the cycle (`state.ts:172-174`).
- **Stored:** rule id, outcome and `facts.relation` inside `inputs`. **Consumer:** the returned proposal; inside one email, `applyChanges` (`state.ts:50-228`). No card-action handler exists for `record`, `reject` and the others (not built).

### Failure dated before, on, after the receipt
`failedRelation` (`owner.ts:419-420`): `failed_on_or_before` only if **every** collected failure date exists and is on or after the receipt date; otherwise `failed_after`. So: failure before receipt → ask; on or after → kept. For a user's entry the date is the entry's ended date (514).

### Several fits (observed)
- Supplied failures 10-03 and 10-20, receipt 10-06 → `failed_after`; 10-08 and 10-20 → kept.
- Two stored failed attempts → one `receipt_after_return` card listing both.
- One failure and several receipts: every receipt is matched; a failure is never used up.
- **Second payment after a failed first one** (attempt dated 10-05, failed 10-06):

| Second receipt | Result |
|---|---|
| 10-06 (same day) | kept, nothing recorded |
| 10-10 | ask `receipt_after_return` |
| 10-11 (6 days after the attempt) | `R9.auto`, new payment |
| 10-08 with a different number | `R9.auto` |
| duplicate of a live retry | `same_payment` on the live one |

- **Stored vs supplied failure differ.** A stored failed attempt is matched by ±5 days of the **attempt** date (`owner.ts:454-456`); a supplied or sibling failure by watch end before it, or 5 days after it (478-479). With failure dated 10-15 and attempt 10-05: a receipt on 10-16 → `R9.auto` against the stored attempt, `failed_after` ask against the supplied entry. A receipt on 10-12, **before** the failure → `R9.auto` records a new payment.
- **What distinguishes the histories in the data:** confirmation number, amount, and dates (attempt date, ended date, failure date). `scheduleId` and `sentAt` are not used by the receipt relation. With no numbers, a retry and a late copy of the first receipt, dated alike, are the same input.
- Two open cycles: a `new` receipt asks `two_cycles`; with a supplied failure it is kept with no question. Early receipt plus supplied failure is likewise kept.

### Same-email comparison results

| Result | Correction's decision | Receipt | `scheduledFacts` |
|---|---|---|---|
| `link: same_email` | `R6.same_email` (nothing), or `R5.review` first | per the reported route | |
| `link: none` | `R6.open.alert` / `R6.failed.reconcile` / `R6.not_contradicted` | per the reported route (may still be `kept`) | |
| earlier correction (null) | `R6.no_owner` | still counts the claim | still counts it |
| `link: one` to a stored payment | reopen / correct / already ended | same claim also counts | |
| correction names the notice | | | `current: false` → `R8.notice` (but `R8.same_payment` precedes, `rules.ts:153-166`); reschedule caveat in M08 |

`namesReceived` (failure after receipt, within watch) and the reported route (also allows the receipt up to 5 days **after** the failure) are not the same test: link `none` can coexist with relation `failed_after`.

### Later operations on the same payment (enumerated)
Failure or return (final; a second one → `R6.already_ended` + `attach_evidence`); cancellation; reschedule notice (scheduled only); receipt upgrade (live only); credit (`refund_matches` card, accepted payments only); statement or past due (balance and closure; never marks a payment failed); dated $0.00 statement settlement; displacement (`displace.ts`, suspend or move allocations); user overlays or linked payment. Undo/Remove → `withdrawn` belongs to a later slice (not built). Within one email the order is kind rank, event index, date, kind, claim JSON (`decide.ts:101-111`). Across emails it is arrival order; the engine imposes none.

**Coverage.** `engine/{owner,decide,rules,facts,combine,state,displace}.ts`, `probe08`, `probe12`.

---

## M11. Evaluation phases, stored context and replay

### Phases (`engine/decide.ts:168-207`)

| Phase | State read | Computed |
|---|---|---|
| 1. `refuseMalformed`, `canonicalInput`, `envOf`, `stateOf` (169-173) | supplied | |
| 2. Provisional resolution of every event (176-178) | starting state | owners, used **only** to order; discarded |
| 3. Main loop (189-200) | state **when the event is first reached** | `resolveEvent` once per event: candidates, `emailClaims`, `earlier`, relation/link/cycle, end dates. Cached with `selectionState` |
| 4. Each unit (`decideUnit`, 579-604) | current state | `refineUnit` re-resolves non-primary claims (reusing the cached candidate, so same `emailClaims`, view and bill); facts, rule, changes; then `applyChanges` (182-188) |
| 5. Leftover units (202-205) | current state, cached selection | as 4 |

- `reportedFailures` is the same throughout: `applyChanges` preserves it and no decision adds to it. A failure decided earlier in the same email reaches the receipt through `emailClaims`, not the list.
- End dates are recomputed at each resolution from the state then in force; none is kept.
- **Stopping:** synchronous and pure. It stops only by throwing (`refuseMalformed` before any decision; a missing occurrence; serialization), and then returns nothing.
- **Second reading** (observed, ids reassigned and records fed back): receipt → `R9.same_payment`, `payment_confirmed` again; receipt + failure → identical results (nothing was stored); failure alone → `payment_failed` again; notice → `R8.same_payment`. The engine does no duplicate detection; the specified "duplicate → ignored" at ingest (`ep-ref/08_HANDOFF.md:626-656`) is not built.

### What is stored (`types.ts:253-279`; `contextOf`, `decide.ts:1127-1156`)
`inputs = {version: 2, facts, context}`.

| Needed | Reconstructed from |
|---|---|
| candidates | `context.interpretations` + `state`/`selectionState` `.bindings`, `.host` |
| sender revision | `interpretations[].binding.revision` + bindings' `revision`, `current` |
| sibling claims | `context.otherEvents` (only interpretations of the focal bills' bindings) |
| supplied failures | `state`/`selectionState` `.reportedFailures` (whole list) |
| end dates | `host`, `cycles`, `attempts`, `allocations`, `overlays` |

`selectionState` is null when equal to the evaluation state. **Computed values stored:** `facts` (e.g. `revision`, `relation`, `link`, `cycle`, `coverage`, `current`), plus the proposal's owner, rule, outcome, changes. **Not stored:** end dates, candidates, `emailClaims`, the `earlier` flag itself. No build or rules identifier is inside `DecisionInputs`; `Decision.rulesVersion` exists (`records/records.ts:147`) but nothing fills it.

`ep-ref/08_HANDOFF.md:178-181, 216-226` specifies that inputs include the calendar version and every deadline computed, so replay does not recompute a date with newer code. **The built context stores closures, but no computed deadline or end date and no version.**

### Decoder and replay (`engine/replay.ts`)
- `decodeDecisionInputs` (78-88): exact keys, `version === 2`, `checkFacts`, `context` keys, arrays, `claimKind`. It does not check `observation`, `copyOf`, `freshness`, `calendar`, `homeZone`, `now`, array contents or bindings. Observed: `observation: {}` accepted; altered `facts.relation` accepted; version 1 and an extra key → null.
- `replayProposal` (32-60): re-resolves the event against `selectionState ?? state`, picks the unit by `eventKey` and claim kind (throws if not exactly one), decides it against `state`.
- `replay` (26-29) returns `{outcome, ruleId, facts}`. It **compares nothing**. Stored `facts` are recomputed, not checked.
- **Older build (observed).** Inputs written by commit `b8f1d77` (before `correctionWatchEnd`, added in `2c14f48`) for a payment dated 10-05 and a return dated 10-22 gave `alert / R6.open.alert`. Replayed at `baa5d7c` they give `reopen / R6.failed.reopen` (link one; changes `set_attempt_status`, `reverse_allocation`), with no error or warning.
- **Who receives it:** only the direct caller of `replay`. There is no production caller (`engine/index.ts:26-27` exports it). The test helper `fixturesA.ts:301-321` compares outcome and rule id for decisions made by the same build.
- **Spec:** `04-Data-privacy-and-compliance.md:204-208` states the replay promises; `05-Testing-and-scenarios.md:87` asks for the same outcome and rule ID.

**Stored contexts observable?** No. `testing/storeSuite.ts:154` writes `inputs: {}`; no persisted v2 context exists in what I read. Older-build contexts are **producible** only. Whether any exist on devices is **unresolved**, though no built code writes them to a store.

**Coverage.** `engine/{decide,replay,types,canonical,state,index}.ts`, `records/{records,schema,codec}.ts`, `testing/storeSuite.ts`, git history of `engine/`, `probe08`, `probe11`.

---

## Cross-mission discoveries
1. **The sibling and supplied-failure routes drop sender identity** (M06, M08), while the stored-payment route restricts earlier senders (M07). An earlier sender that cannot correct a payment can still cause a current receipt to be kept or asked about, or a current notice to lose its hold.
2. **Revision is a bare number on attempts** (M07): two bindings' revision 1 are not told apart.
3. **The same failure can act twice** (M09): it reopens an older stored payment and also suppresses the same email's new receipt.
4. **`kept_as_evidence` keeps nothing** in the engine's changes (M10); the only trace is the proposal itself.
5. **Stored and unstored failures use different date windows** for the same receipt (M10).
6. **The route that depends on `reportedFailures` has no producer** (M08, M09), so as built a failure read first does not affect a later receipt.

## Surprises
- An earlier sender's past due reopens cycles paid through the current sender or by the user.
- With both claims in one event and mixed revisions (CE), the failure gets no decision.
- Receipt-first and other routes disagree between 10-20 and 10-25 purely because of which end function applies.
- Replay of an older build's context silently returns a different outcome.
- Confirming a user's entry does not end a hold.

## Partial or cold
No mission is cold. Open items, none of which a repository read can settle:

| Open item | Searched | What would settle it |
|---|---|---|
| Can ingest produce one event with two revisions of a binding? | no producer in `src/`; handoff C6 | the built ingest code or its contract |
| Which claims will be supplied as `reportedFailures` (rules, revisions, age)? | all of `src/`, design notes | the producer slice's design or code |
| Do any persisted v2 contexts exist? | `src/`, store tests | a device or store dump |
