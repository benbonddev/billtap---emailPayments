# Problem research: MISSIONS-v17, round v17 (dispatch 212)

Source read: `/home/claude/ep-cur` at `f982b898c2077fac6a09f3163da507efb5014435` (detached, `.git` pointer file). Comparison: `/home/claude/ep-src` (`baa5d7c9a2d40520cb320217923307745d285579`). No web access. Runs were made in disposable copies under `/tmp/r212`; the registered roots were not modified. On an unmodified copy `npx jest` passed 35 suites, 1313 tests; typecheck was not run. Forbidden paths (D-003) and `items/` outside this dispatch were not opened.

## How to read

- Paths: `E/` = `src/engine/`, `T/` = `src/engine/__tests__/`, `SPEC/` = `context/specs/BillTap-Email-Payment-Detection/`.
- Marks: **observed** (ran it), **enumerated** (listed every site by search), **derived** (from reading code), **excluded** (shown not to happen), **unresolved**.
- Claim kinds: S statement, P past due, F failed, R returned, X cancelled, Rc received (receipt), Sc scheduled, Cr credit. "Return" means F, R or X.
- An email has **events** (`eventIndex`); an event has **interpretations** (one binding's reading, a list of claims). A **unit** is what gets one decision: one claim of an event's single owner, or a whole event with no single owner (`eventIndex:owner`).
- `{S+Rc}@0 {R}@1` = event 0 holds a statement and a receipt in one interpretation, event 1 a return.
- Money is in cents. `R…` names such as `R9.auto` are outcome rule ids in `E/rules.ts`.
- **acted**: the set of this email's claims that the engine treats as "will be acted on" (`Candidate.acted`, M02). It matters for how late a return may follow a payment (M04).

## Headline results

1. **The `acted` set can be stale within one email** (observed, M07/M02). It is computed when an event's owner is resolved and cached; claims of that event decided later use the cached set although an earlier unit (a statement) has moved a window. In M07 variant V0 this gives: `{S+Rc}{R}` records the receipt and stays silent about the return (October owed 0); `{S+R}{Rc}` alerts and keeps the receipt (owed 10000); `{S+Rc+R}` alerts **and** records (owed 0); three separate events: silent, nothing recorded (owed 10000).
2. **A receipt and a return of the same amount in one email usually surface nothing** (observed, M14): `R6.same_email` + `R9.kept_as_evidence`, no record, card or alert, when both are verified and the return fits no recorded payment.
3. **Once an untied return is stored, a later-arriving matching receipt dated on or before it is kept without a question for every verdict except a duplicated header**, including unsigned and failed signature (observed, M14; the stored list is `reportedFailures`, an engine input whose supplier is not built, filled by the harness). `SPEC/05…:482` (MN-45) says a signature mismatch on a receipt is never silent; `E/rules.ts` R9.kept_as_evidence has no trust condition.
4. **With an accepted payment on the cycle, a verified `receipt+return` in one email fails that older payment** (`R6.open.alert`) and keeps the new receipt: the cycle ends owing the full amount, with no question about the receipt (observed, M14 state b).
5. **No code applies a card answer** (enumerated, M13). `act()` is a type declaration; no card finalizer exists outside test no-ops.
6. **No producer of claims exists** (no parser; enumerated). The only input limits are two refusals: a repeated kind inside one interpretation, and a repeated `eventIndex` (M05).

---

## M01: deciding an email

### Ordered phases (derived; `E/decide.ts`)

| # | Phase | Where | State read |
|---|---|---|---|
| 1 | Refuse malformed evidence (throws) | `:130-165`, called `:169` | input |
| 2 | Canonical sort of the whole input | `:171`, `E/canonical.ts:59-150` | input |
| 3 | `env`, starting `state`, `acts` predicate | `:172-176`, `:232-235` | pre-email |
| 4 | Provisional units: `resolveEvent` per event, then `unitsOf`, sorted by `compareUnits` | `:177-179` | **pre-email** |
| 5 | Loop over provisional units in that order. First time an event's turn comes, resolve it again against the **current** state and cache `units` and `selectionState` | `:190-197` | state left by earlier units |
| 6 | Decide each undecided unit of the cached event whose kind equals the provisional kind (all of them if the event lacks that kind) | `:198-200` | owner from cache; see below |
| 7 | `evaluate`: `decideUnit`, then `applyChanges` to `state` | `:183-189` | current state |
| 8 | Units never reached run last, sorted | `:202-207` | current state |
| 9 | Return `proposals`. Nothing is stored | `:208` | |

Inside `decideUnit` (`:589-616`): `refineUnit` (`:573-586`) → `factsOf` (`:259-303`) → `firstMatch` → `buildProposal` (`:694-746`) → `contextOf` (`:1137-1167`) → `withSigner`.

`refineUnit`: a statement keeps the cached resolution (dropped to no owner if the cycle is due before the statement's date); a past due and the candidate's `primaryClaim` keep the cached resolution; **every other claim is resolved again against the current state, using the cached candidate `res.cand`** (so cached `acted`, `claims`, `emailClaims`, `bill`, `view`). `primaryClaim` is the lowest kind rank (`E/owner.ts:141`; `resolveCandidate` `:188-197` uses it, with a past-due fallback for a statement no occurrence follows).

So per step: the primary claim's and the past due's **owner** are as of the event's first turn; other claims' owners are as of their own turn; **facts, changes and cards** always read the current state.

### Grouping and order (derived)

- `unitsOf` (`:82-99`): single owner → one unit per claim **of the winning candidate only** (claims of the event's other interpretations get no unit), sorted by `[rank, date, kind]` (`:79`). Single owner with several open cycles → one unit `idx:owner` for the first claim only. Several or no owner → one unit, kind = first of failed, returned, cancelled, past_due, received, scheduled, statement, credit (`E/owner.ts:79-81`), with `claim: null`.
- Order (`compareUnits`, `:101-111`): kind rank (`E/claimOrder.ts:4-6`: S0, P1, F2, R2, X3, Rc4, Sc5, Cr6), then `eventIndex`, then date, then kind, then canonical JSON. Rank beats event index, so all statements of all events precede all past dues, and so on.
- Observed (M02 run): two interpretations of one event where only one resolves → only that candidate's claims are decided; the other interpretation's return got no proposal at all.
- Observed (M14): two interpretations that both resolve, even two of the same binding, make the owner "several": one `:owner` unit, and the receipt is not decided or mentioned.

### Claim kind × result → what a later unit of the same email can read (derived; `E/decide.ts:694-1135`, `E/state.ts:50-228`)

| Kind | Result | Writes a later unit can read |
|---|---|---|
| S | R7.statement | `apply_statement` (statementDate, which moves window opening; expected; minimum due; deletes settled amount), `clear_closure`, `set_balance_assertion`, `update_binding statementSeen`, `set_closure` (incl. earlier cycles), `end_hold` (`:1021-1105`, `:1005-1019`) |
| S | R7.unverified / ambiguous / no_owner; R1-R3 | none |
| P | R6.past_due.reopen / R6.open.alert | `set_balance_assertion`, `clear_closure` (reopen), `end_hold` (`:1106-1124`) |
| P | R6.past_due.date_unknown, R5.review, R6.several, R6.not_contradicted | none |
| F/R/X | R6.failed.reopen/correct, R6.cancelled.*, R6.open.alert with `link: one` | `set_attempt_status` failed/cancelled, `reverse_allocation`, `put_overlay failed` (user entry or pair), `clear_closure` (reopen), `end_hold` (`:1126-1135`, `:397-417`) |
| F/R/X | R6.open.alert with `link: none` | at most `end_hold` |
| F/R/X | R6.same_email, R6.failed.reconcile, R6.several, R6.date_unknown, R5.review, R6.not_contradicted | none (reconcile/review raise a card and an effect only) |
| F/R/X | R6.already_ended (verified, attempt tied) | `attach_evidence` |
| Rc | R9.auto | `create_attempt`, `allocate`, `set_settled_amount` (variable bill), `end_hold` (`:847-895`) |
| Rc | R9.same_payment | `attach_evidence` (upgrade), `allocate`, `end_hold` |
| Rc | R9.user_payment | `put_overlay confirmed` |
| Rc | R9.ask, R9.kept_as_evidence, R9.unverified_evidence | **none** (a later unit cannot see that a question was asked or evidence kept) |
| Sc | R8.pending / notice | `create_attempt` scheduled or `reschedule_attempt`, `reverse_allocation`, `allocate`, `set_hold` (a no-op in engine state, `E/state.ts` `set_hold` case), `end_hold` (`:963-1003`) |
| Sc | R8.same_payment | `attach_evidence` |
| Cr | R4.credit.ask / ignore | none |

### Atomicity

Derived: `decide` is pure; it returns all proposals or throws (`refuseMalformed`; internal invariant throws in cycle lookup and rule matching). It writes nothing to a store. That all of an email's decisions commit with its processed mark is specified (`SPEC/03…` Outcomes preamble, line 39) and **not built**: no caller of `decide` outside engine and tests (enumerated).

Coverage: all paths of `decide`, `unitsOf`, `refineUnit`, `decideUnit` read; write table from all change builders. Not traced: `set_displaced`/`move_cycle_state` (not produced by `decide`).

Surprise: the order key is computed from resolution against pre-email state, while the units actually decided come from a later resolution.

---

## M02: `Candidate` and derived values

`Candidate` (`E/owner.ts:19-32`), built by `candidatesOf` (`:106-134`):

| Field | Source | Time | Held by | Read by | Derived again? / would M01 writes change it? |
|---|---|---|---|---|---|
| `view` | `state.bindings` by (id, revision), else current | event resolution | cached `res.cand` | bound/ruled-out, `actsOn` probation, `trustOf`, `sourceOf`, statement changes | Not for this event. `update_binding` flips `statementSeen`, so **yes** |
| `revision`, `earlier` | interpretation vs view | same | same | correction pool/entries (`:661,677,698,731`), facts (`decide.ts:270-285`) | constant |
| `claims` | the interpretation's claims | same | same | `unitsOf`, `refineUnit`, `reportedFailuresOf`, `here`, `several()` | constant |
| `emailClaims` | claims of **other events'** interpretations bound to the same bill (not other interpretations of this event) | same | same | `reportedFailuresOf` (`:344`), `resolveCorrection` `here` (`:733`), facts (`decide.ts:359`) | constant |
| `acted` | `actedOn` (`:90-103`): each event of the email resolved **alone** (no `email`, no `acts`); single current owner; claim kind passes `acts` (inbox, accepted verified signer, and no probation unless a receipt); resolving alone gives `link: 'none'` or `unrecorded` | same | same | `reportedFailuresOf` (`:342-347`, `:509-513`), `here` (`:735`) | Depends on attempts, overlays, cycles, windows: **yes, observed stale** |
| `bill` | `state.host` | same | same | everywhere | the engine never writes host data |
| `sentAt` | observation | same | same | `resolveScheduled` (`:620`) | constant |

`CandidateResolution` (`:35-56`): `owner, occurrence, early, cycles?, relation?, scheduledRelation?, link?, attemptIds, paymentId?, places?, paymentIds?, reschedules?, unrecorded?`. Derived from attempts, allocations, overlays, cycles, host payments and, for receipts and returns, the other claims. Kept: cached for the primary claim and past due; recomputed per other claim by `refineUnit`.

Other values used in more than one step: `env` (`envOf`, `decide.ts:57-68`, once); `state` (replaced per unit); `selectionState` (per event, at first turn); `acts`; provisional units; `resolved` cache and `decided` set; `facts` and `rule` (per unit). Because events are resolved at different turns, `acted` for event 0 and event 1 of one email can be computed against different states and differ.

What each caller has in scope: `refineUnit(unit, state, env)` gets the unit (cached owner) and current state; `resolveCandidateFor(cand, claim, state, calendar)` gets the cached candidate, one claim, a state; `decideUnit(unit, state, env, index, selectionState)` gets both states; `resolveCandidate` (from `resolveEvent`, `:164-197`); `actedOn` calls `resolveCandidateFor` with a one-claim candidate; `replayProposal` calls `decideUnit` (`E/replay.ts:59`); public `resolveOwner` (`:146-157`) passes no `acts` unless given, so `acted` is empty.

Stored or serialized: `Candidate` and `acted` are not. The proposal's `inputs.context` holds `interpretations`, `otherEvents`, `state`, `selectionState` (null when equal to `state`) (`decide.ts:1137-1167`), from which replay rebuilds them.

Observed second staleness (`view`): variable bill, binding with `statementSeen: false`. Receipt alone → `R9.auto`. `{S+Rc}` same event → `R9.auto` (cached view still says no statement seen; match `in_range_on`). `{S}@0 {Rc}@1`, or the statement in an earlier email → `R9.ask` `ask` with `no_basis`. The first of these is asserted by test `T/reviewCycle18.test.ts:1090`.

Coverage: all fields of both types; readers enumerated by grep over engine sources. `combine.ts:350,364` matches on "acted" are not `Candidate.acted`.

---

## M03: relating a return to a receipt or a recorded payment

### Sites (enumerated)

| Site | Decides | Test | Claims / state; moment | Window end | Yes / no |
|---|---|---|---|---|---|
| `namesReceived` `E/owner.ts:326-334`, used by `resolveCorrection` `here` `:733-735` | (a) return names a same-email receipt | both numbers present → equal (no date or amount test). Else amounts equal and `watchedAt(receipt date)`: receipt date ≤ return date ≤ end | `cand.claims` + `emailClaims`; state at the return's resolution | correction end only if **both** claims are in `acted`, else ordinary | yes → `link: 'same_email'`, `R6.same_email`, occurrence `newPaymentCycle ?? homeCycle` / no → `link: 'none'` |
| `resolveReceived` reported filter `:509-514` | (a) receipt is about a reported return | number equal, **or** amount equal, not both numbered, and (`watchedAt` **or** 0 < receipt − return ≤ 5 days) | email claims with their `acted` flag, plus `state.reportedFailures` (flag true); receipt's resolution | correction end if **the return** is acted | yes → `failed_on_or_before` or `failed_after` (`:452-453`) / no → next step |
| `resolveCorrection` pool `:659-712` | (b) return fits a recorded payment | number/schedule id; else amount, no conflicting number, and watched (accepted) or within lookback 35 days .. return date (+35 unless `returned`) for never-sent | attempts, host entries; return's resolution | `correctionEndFor(claim, !cand.earlier)` — **not** `acted` (`:677`) | 1 → `link one`; >1 → `several` |
| `resolveReceived` numbered / near / tied `:473-504` | (b) receipt is about a stored (incl. failed) payment | number; else same amount within ±5 days (`near`), or `samePaymentAsAttempt` | stored attempts | ±5 days, −2..+5 banking days for scheduled | relation |
| `resolveReceived` entries `:528-558` | same, for user entries | amount and ±5 days | host entries with overlays | ±5 | relation |
| `resolveCredit` `:747-783` | credit vs payment | number, or amount within watch | attempts, entries | ordinary | |
| `actedOn` `:90-103` | (c) claim counts as acted on | above, M02 | event alone; **event's first turn** | correction end inside the alone-resolution | |
| `actsOn` `decide.ts:232-235` | (c) verdict/mail/probation part | inbox, accepted signer, probation only blocks non-receipts | | | |

(d) Counting: **no site counts** how many receipts or returns an email holds. `here` is `.some`; the reported filter is "length > 0". Other interpretations of the same event are invisible to both sides.

### Pairs deciding the same fact

| Pair | Agree for every input? | Differing inputs (observed unless said) |
|---|---|---|
| `namesReceived` vs reported filter | **No** | (i) Receipt 1-5 days after the return: return side `R6.open.alert` (needs receipt ≤ return), receipt side ties → `receipt_after_return`; 6 days after → `two_cycles`/new. (ii) Both numbered and equal, receipt 11-20, return 10-01: return `same_email`, receipt `receipt_after_return`. (iii) `later` differs: return side needs both acted, receipt side only the return (derived). (iv) `acted` stale (M07): return side ties, receipt side does not (L1a) |
| reported filter vs stored failed attempt (`near`) | **No** | Stored failed attempt 10-01: receipt 10-06 kept, 10-07 `R9.auto`. Reported return 10-12 with no stored payment: receipt 10-07 kept (watch window, not 5 days) |
| `resolveCorrection` watched vs `namesReceived` | **No** | Return dated by payment, not acted (spam, unaccepted signer): stored attempt 10-01 + return 10-16 → tied (`R6.failed.reopen`; spam too, via R2's exception), while the same pair in one email with the receipt only claimed → ordinary end 10-15, not tied (`R6.open.alert`) |
| Return dated by `sent`, or `cancelled` | both use the ordinary end | 10-16 after 10-01 → `R6.open.alert` + `R9.auto` |
| `reportedFailures` contract vs `actsOn` | **No** | `E/types.ts:61-69` counts spam returns among stored reported failures; `actsOn` excludes spam (derived) |

Boundaries (observed, two statement-backed cycles): return 10-25 ties to receipt 10-01; 10-26 gives alert + auto. Different numbers → alert + auto. One return + two receipts → both kept (without the return: `R9.auto` + `another_payment_email`). Two returns + one receipt → both `same_email`, receipt kept. Probation: return `R5.review`, receipt still kept (without the return: auto). Unsigned: `R5.review` + kept.

Against spec: `SPEC/03…:157` gives 5 days from the payment for tying a later receipt to a failed payment; design note A23(3) (`/home/claude/ep-ref/S3-DESIGN-NOTES.md`) extends the watch-period rule to the reported route.

Coverage: all relation sites in `owner.ts`; `resolveScheduled` (scheduled claims) only noted.

---

## M04: date windows

### Formulas (derived; `E/relate.ts`)

| Date | Formula | Code | Spec |
|---|---|---|---|
| Provisional opening | monthly: due − 21; else due − round(0.7 × cycle days) | `:67-70` | `SPEC/03…:140` |
| Window opens | cycle's `statementDate` if set; else max(provisional, day after the latest counted payment of the previous occurrence, if that one is settled) | `:80-96` | `:140` |
| Extra checks close | due + 5 | used by `receiptCycle` `E/owner.ts:248-254` | `:141` |
| Ordinary watch end | no next occurrence: mark + 35; else min(max(next opening, mark + 14), mark + 35) | `:114-131` | `:155` |
| Correction watch end | max(ordinary, the same bound with the next cycle's **provisional** opening, no payment read) | `:133-142` | not in spec |
| Which end a return uses | correction end iff `later` and kind F or R and `dateMeaning: 'payment'`; else ordinary | `:144-152` | |
| Same payment, live | accepted: ±5 days; scheduled/assumed: −2..+5 banking days | `:154-174` | `:28` |

Who uses which end: `resolveCorrection` → `correctionEndFor(claim, !cand.earlier)`; `namesReceived`/reported filter → `correctionEndFor(claim, acted-based)`; `watchEnds` (`relate.ts:109-112`, ordinary) → earlier-sender pool and credits (`owner.ts:661`, `:752`). X always ordinary.

Lookback: never-sent payments, return date − 35 (`owner.ts:659-712`).

### Dependencies and writers

| Fact | Changes it | Moves |
|---|---|---|
| `statementDate` | `apply_statement` (only S; older statement of the same cycle writes nothing, `decide.ts:1036-1047`) | opening of that cycle; watch ends of payments on the previous cycle |
| previous cycle settled / latest paid date | R9.auto, same/user payment, returns (reopen), past due (balance), statement closure, user entries and overlays | next opening (only while it has no statement) |
| due dates, neighbouring occurrences, state `canceled` | host (user/bill edits); engine never writes | provisional opening, watch ends, cycle assignment |
| settlement | `set_hold` is a no-op in engine state (S4 not built) | none |

Observed (M07): a return that reopens September moves October's opening 10-16 → 09-24 (no statement), inside the same email. A statement 09-20 moves October's opening 10-16 → 09-20 and the September $100 payment's watch end 10-16 → 09-29. A watch end does not change without the next opening changing.

### Code vs spec

- Correction end (never shortened by a statement) has no spec counterpart; `:155` gives one watch period. Authority is design-level (DD-26 cited in the code comment).
- Receipt-to-failure by watch period vs `:157`'s 5 days (M03).
- Window open "day after the previous cycle's paid mark": code requires the previous cycle to be **settled** (derived).
- Baseline `baa5d7c9`: its `correctionWatchEnd` read counted payments' day-after into the provisional opening, and it had no `acted` condition (observed/derived).

Coverage: every window function in `relate.ts` and its callers in `owner.ts`. Unresolved: host-side edit effects (no host).

---

## M05: possible claim layouts

- **Producers:** none. No parser or extraction in `src` (enumerated).
- **Validators:** `refuseMalformed` (`decide.ts:130-165`): same kind twice in one interpretation; repeated `eventIndex`. The stored `Claim` schema (`records/records.ts:100-111`) has no count or combination limit. Nothing else.
- **Observed:** all 247 subsets of 2-8 of the eight kinds were accepted as one interpretation, as separate events in either index order, and as separate interpretations of one event. Same kind twice: accepted across events or interpretations, refused inside one interpretation (all 8 kinds). Empty interpretation and no events are accepted.

| Combination | one interpretation | several interpretations | several events (any order) |
|---|---|---|---|
| any mix of different kinds | reachable | reachable (decided as "several owners" if ≥2 resolve) | reachable |
| two receipts, two returns of one kind, two statements… | **not** (throws) | reachable | reachable |
| F + R, F + X etc. | reachable | reachable | reachable |

"Reachable" means through `decide`'s input; what an extractor will emit is unresolved.

**Cycle statement after a later cycle's statement:** supported and applied. Observed (M07): with November's statement (10-12) stored, October's (09-20) is applied to October (`R7.statement`), moving October's window. The older-statement guard is per cycle only (`decide.ts:1036-1047`; design note A25(1)). Authority for any order: `SPEC/03…:21` (arrival order does not decide). Tests of out-of-order statements concern the same cycle's balance (`T/reviewCycle11.test.ts:21`, `T/reviewCycle13.test.ts:48`, `T/reviewCycle14.test.ts:43`); no test was looked for exhaustively for the cross-cycle case.

Coverage: validators enumerated; subsets brute-forced for one bill, one binding.

---

## M06: from claim to what a user would see

**Consumers that exist:** `combinedOf`/`cycleFacts` (`E/combine.ts`) give owed, remaining, settled, counted payments from state plus changes. **Alerts** are `effects` (monitoring events) and **questions** are `cards` on the proposal. **Reminders** appear only as `set_hold`/`end_hold`. **History** is the attempts, allocations and overlays. No built code persists a proposal or renders any of these (no app layer): all of it is specified/built-as-data, **not available**.

| Rule | Condition (`E/rules.ts`) | Writes | What a consumer of the proposal sees |
|---|---|---|---|
| R1.trash/copy/set_aside `:53-55` | mail class | none | nothing |
| R2.spam `:58-59` | spam, unless a trusted return/past due | none | nothing |
| R3.duplicated_header `:62` | dup header | none | nothing |
| R5.review `:77-80` | return/P, has owner, untrusted or probation | none | `failure_unverified` card; `payment_needs_review` medium |
| R6.several `:83-89` | several owners or several payments | none | `which_payment_failed`; needs_review |
| R6.same_email `:91-93` | `link same_email` | none | **nothing** |
| R6.already_ended `:95-97` | ties to an ended payment | evidence | nothing |
| R6.date_unknown `:101-103` | tied, date unreadable | none | `which_payment_failed` |
| R6.failed.reopen/correct `:105-111` | tied, closed cycle, uncovered/covered | fail payment, reverse | `payment_reopened` high / `payment_corrected` medium; owed returns if uncovered |
| R6.failed.reconcile `:113-115` | untied, closed cycle | none | card + needs_review |
| R6.cancelled.* `:127-138` | cancellation on closed cycle | cancel/fail, reverse | reopened/corrected |
| R6.open.alert `:140-144` | return (or contradicting P) on an open cycle | fails tied payment if `link one`; else nothing | `payment_failed` high (also with nothing to fail) |
| R6.not_contradicted `:146` | other correction | none | nothing |
| R9.same_payment `:172-175` | trusted, one owner, same payment or confirmable schedule | attach/allocate | `payment_confirmed` |
| R9.user_payment `:177-179` | user_payment_same, trusted | confirm overlay | |
| R9.kept_as_evidence `:181-183` | `failed_on_or_before` (**any verdict**) | none | **nothing** |
| R9.unverified_evidence `:185-189` | known payment, untrusted but not mismatch | none | nothing |
| R9.auto `:191-197` | new, trusted, one, certain, label/fresh template, equal or in range, history, not demoted | record + allocate | `payment_row` card; `payment_confirmed` silent; owed falls |
| R9.ask `:199-200` | remaining receipts with an owner | none | one card (M12); no alert, no owed change |

### Pairs of results for one receipt and one return

Observed by brute force: 34,560 runs (12 states × 5 return dates × 2 amounts × 3 return kinds × 6 verdicts × mail × probation × 4 divisions), no errors, 87 distinct result pairs (Appendix B). Those runs have no statement in the email, so the stale-`acted` pairs come from M07.

| Receipt result | Return results seen with it | Owed effect | Alerts / questions |
|---|---|---|---|
| R9.auto | R6.open.alert (amount differs), R5.review (probation); with a statement (M07): R6.same_email, R6.open.alert, and R6.failed.reopen from a later email | falls by the receipt (re-rises on later reopen) | payment_row; plus the return's |
| R9.kept_as_evidence | R6.same_email, R6.open.alert, R6.failed.reopen, R6.cancelled.accepted, R5.review | only the return's | only the return's; none with same_email |
| R9.ask (`ask`, `two_cycles`, `early_payment`, `another_payment_email`, `receipt_differs`, `receipt_after_return`) | per relation; see Appendix B | only the return's | the card plus the return's |
| R9.same_payment / user_payment / unverified_evidence | see Appendix B | | |
| R1/R2/R3 | the same mail-level result, or none | none | none |

Impossible, and why: R9.auto with a trusted, tied `R6.same_email` when resolved against one state (the receipt then sees the return as `failed_on_or_before`; only the stale `acted` of M07 produces it); R9.auto together with a receipt the return names with current `acted`; anything for the receipt when two interpretations both resolve (single `:owner` unit). These exclusions are derived from the rules plus non-occurrence in the brute force, not proved for all inputs.

Coverage: all rules that can apply to Rc, F, R, X; R6.past_due.*, R7, R8 are for other kinds.

---

## M07: the worked month (runs)

### Data

Full harness code is in Appendix A (`m07.test.ts`, `lib.ts`). Monthly fixed bill; `entries` store = September has host payments $100 (09-15) and $50 (second date); `email` store = the same as two accepted email attempts allocated to September. October owes $100, no stored statement. November: stored statement dated 10-12, expected 10000. `now` 2026-10-21. New claims: S 09-20 $100 (due), Rc 10-01 $100 (paid), R 10-16 $100 (`dateMeaning payment`), P $100 dated as S; no numbers. Variants: **V0** S 09-20, second Sep payment 10-15 (the mission's data); **V1** S 09-24, second 09-15 (statement changes neither window); **V2** S 09-20, second 09-15 (changes only October's opening; a watch end cannot change without that opening changing, so "only the watch end" cannot be built). Evidence: `auto` (verified, locator amount, binding auto level), `generic` (verified, generic amount), `unsigned`. All layouts, including past due, were accepted. Every run replayed `same` (1188 per revision; no differences, no errors). Both stores gave identical results.

### Window ends before and after (V0/V1/V2; observed)

| | October opens | Sep $100 end (ord/corr) | Sep 2nd $50 end | Oct receipt end (ord/corr) |
|---|---|---|---|---|
| V0 initial | 10-16 | 10-16 / 10-16 | 10-29 | 10-15 / 10-25 |
| V0 after statement applied | 09-20 | 09-29 / 09-29 | 10-29 | 10-15 / 10-25 |
| V1 initial and after | 09-24 | 09-29 / 09-29 | 09-29 | 10-15 / 10-25 |
| V2 initial → after | 09-24 → 09-20 | 09-29 / 09-29 | 09-29 | 10-15 / 10-25 |
| V0 L7n after Sep reopens | 09-24 | 09-29 / 09-29 | 10-29 | 10-15 / 10-25 |

September opens 08-25 and November 10-12 throughout. Only the statement, or a reopen of September with no October statement, moves a window within an email; an Rc recording does not (November has a statement). At `baa5d7c9`, after the V0 statement the Sep $100 correction end stays 10-16.

### Current revision, V0, auto evidence

| Layout | Order of decisions and rule{acted} | October / September remaining | Raised |
|---|---|---|---|
| L1a, L1b | S `R7.statement`{Rc}; R `R6.same_email`{R,Rc}; Rc `R9.auto`{**Rc only**} | **0** / 0 | payment row, payment_confirmed; nothing about the return |
| L2a, L2b | S; R `R6.open.alert`{Rc}; Rc `R9.kept`{R,…} | 10000 / 0 | payment_failed (on the November cycle) |
| L3 | S; R `R6.open.alert`; Rc `R9.auto` | **0** / 0 | payment_failed (November) and payment row |
| L4 (6 orders), L6a-c | R `R6.same_email`, Rc `R9.kept` | 10000 / 0 | **nothing** |
| L5 | email 1 `R9.auto`; email 2 `R6.failed.reopen` | 10000 / 0 | payment row, then payment_reopened |
| L7n-a/b/c (no statement) | R `R6.failed.reopen` of Sep $100; Rc `R9.ask two_cycles` | 10000 / **10000** | reopened; question |
| L7p (past due) | P `R6.past_due.reopen`; R `R6.open.alert`; Rc `R9.ask two_cycles` | 10000 / **5000** (V1, V2: 10000) | past_due_after_payments card, reopened, failed, question |

Why L1-L4 differ (derived from the run data and `decide.ts:190-200`, `owner.ts:90-103`): resolved before the statement is applied, the return alone can tie to the September $100 (end 10-16 ≥ 10-16), so it is not in `acted`; after the statement that end is 09-29, so it is. An event resolved at the statement's turn keeps the old set; an event resolved later gets the new one. L1: the receipt's event is stale. L2: the return's event is stale. L3: both.

- **generic:** as above with `R9.auto` replaced by `R9.ask ask`; L5 second email → `R6.open.alert`.
- **unsigned:** S `R7.unverified`; R `R5.review` (`failure_unverified`, needs_review); Rc `R9.ask` — `early_payment` in V0 (October opens 10-16), `ask` in V1/V2; P also `R5.review`. September 0, October 10000.
- **V1 and V2, auto and generic:** L1-L4, L6, L7n: `same_email` + `kept`, **nothing raised**, October 10000; L5 as V0 (generic: ask, then open alert); L7p: September 10000.

### Comparison revision `baa5d7c9` (observed; no `acted`)

| Evidence / variant | L1-L4, L6, L7n | L5 | L7p |
|---|---|---|---|
| V0 auto/generic | `R6.failed.reopen` of Sep $100 + `R9.ask two_cycles` (Sep 10000, Oct 10000) | auto: `R9.auto` then `R6.several which_payment_failed` (0/0); generic: ask then reopen | Sep 15000, Oct 10000 (return overlays the Sep entry as failed with an open alert) |
| V1/V2 auto | `R6.open.alert` (November) + `R9.auto` (Oct **0**) | auto then reopen | Sep 10000 |
| V1/V2 generic | open alert + `R9.ask` | ask then open alert | |
| unsigned | same as current | same | same |

The complete per-layout, per-variant table for both revisions, with `acted` per claim, is Appendix C. L7n's past-due-free and L7p's past-due runs could both be built; no requested run was unbuildable except "only the watch end changes".

---

## M08: replay and later re-resolution

**Paths that resolve a claim again after the first decision (enumerated):** `replayProposal`/`replay` only (`E/replay.ts:14-88`). Answers, undo, correction, re-evaluate, resume, re-reading: **not built** (`app/types.ts` declares `act`, `reevaluate`, `resume`). `resolveOwner` is exported (`E/index.ts:18`) with no non-test caller.

| | First decision | Replay |
|---|---|---|
| Stored | — | verdict (separately), `inputs` v2 = facts + context |
| Events | the input's | own interpretations + `otherEvents` (only events touching the focal bills, each whole) (`replay.ts:37`, `decide.ts:1141-1163`) |
| Owner resolution state | `selectionState` | `ctx.selectionState ?? ctx.state` (`:41-42`) |
| Evaluation state | current | `ctx.state` (`:46`) |
| `Candidate`, `acted`, `emailClaims` | built | rebuilt |
| facts | computed | recomputed; stored facts are not used to decide |
| Unit | cached | matched by `eventKey` and claim kind |
| Proposal index | n | 0 (provisional ids) |

Observed: all M07 layouts at both revisions, and all M14 runs, replayed identical. Replay reproduces the stale result too, because it resolves against the same `selectionState`.

Re-deciding (not replay) the same email on its own resulting state with `copyOf: null` (observed): V0 L1a/L1b/L3 change — the return now fails the just-recorded payment (`R6.failed.reopen`), the receipt is kept, October returns to 10000; L2 `open.alert` → `same_email`; L7n reopen → open alert. With `copyOf` set → `R1.copy`. The duplicate detection that would set it belongs to the unbuilt acquisition seam.

Inputs one path has and the other lacks: replay lacks events with no binding on a focal bill; first decision has nothing replay needs beyond the verdict.

---

## M09: tests with two or more claims in one email

94 `it` blocks (found by tracing every `decide` call in the whole suite: 1,578 calls with ≥2 claims). Appendix D lists each: claim shapes, whether state changed between claims of one call, rules produced, and which things the block's text asserts (matched by pattern: rule, writes, card, alert, owed, replay — a heuristic; assertions made inside helpers can be missed). In addition, fixtures' `run()` replays after each test and `decideVariants` (`T/reviewCycle18.test.ts:836`) permutes orders. Helper `pair80` (`:3726-3747`) builds readings RF (receipt email first), XF (return email first), OE01/OE10 (one email, separate events), OI (one interpretation). The only simulated answer is `record80` (`:3707`), which inserts an attempt.

Writes between claims of one call occur in: `decideCorrections:373`; `decideStatements:243,257,275`; `reviewCycle1:110,125,156,187`; `reviewCycle10:59,67`; `reviewCycle18:541,758,998,1012,1049,1090,1104,1131,1141,1366,1457,1522,1727,2774,3063,3494,3920,4155,4211,4271`; `reviewCycle4:57`; `reviewCycle5:40,79`; `reviewCycle6:39,58`.

**Reachable (M05) but in no test** (from all traced calls):

- No test puts a **past due with a receipt** or **with a return** (F, R, X) in one email, in any division.
- S+R+Rc appears only in synthetic S-80 (`reviewCycle18:3920`), with no past due.
- A verified single receipt with its own return and a statement in the stale-window shape of M07 is not tested: `R9.auto` + `R6.same_email` appears only in two-receipt S-81 cases (`reviewCycle18:4058` area).
- Pairs missing by division (1interp / 2interp / events): see Appendix D's end list.

---

## M10: a receipt from verdict to card

`resolveReceived(cand, claim, state, calendar)` takes **no verdict** (derived). The verdict enters in three places: `acted` (only for same-email returns), `facts.trust` (`decide.ts:213-220`: dup_header; verified → accepted/unaccepted; failed → `mismatch`; key_unavailable; else `unverified`, covering unsigned, not_qualifying, key_retired), and the rules.

### Exits in order (derived; `E/owner.ts`)

| # | Exit | Condition | Returns | Not worked out at this exit |
|---|---|---|---|---|
| 0 | no candidate `:106-134` | unbound, ruled out by suffix, no bill | owner none | everything |
| 1 | numbered, one live `:473-479` → `at()` `:424-451` | confirmation number matches one live payment | relation same/confirms/other_accepted; `attemptIds`; `early`, `places`, `cycles` only for a schedule with all allocations reversed | reported failures, entries, placement |
| 2 | numbered, several live `:480` → `group()` `:460-471` | | `other_accepted`, all ids, `early:false` | same |
| 3 | numbered, only ended/withdrawn `:481-484` | | `failed_*` or `other_accepted` | same |
| 4 | one live tie by amount/date `:491-499` | | `other_accepted` on a later cycle, else `at()` | reported, entries |
| 5 | other ties `:501-502` | several, or withdrawn | `other_accepted`, `group` | reported, entries |
| 6 | stored failed near or reported failure `:509-520` | | `failed_on_or_before`/`failed_after`; ids (empty when only reported); occurrence `assignReceipt ?? homeCycle`, `early:false`; null if none | open-cycle set, early, held payments |
| 7 | user entries `:528-558` | amount, ±5 days | >1: `other_accepted`+`paymentIds`; ended: `failed_*`+`paymentId`; later cycle: `other_accepted`; else `user_payment_same` | placement (except `laterCycle`) |
| 8 | placement `:560-571` | nothing known | `relation new`, `unrecorded`, `early`, `cycles?`; else `heldPayment` (`user_payment_differs`/`other_accepted`); null if no cycle | |

Defaults: `attemptIds: []`; `cycles`, `places`, `paymentId(s)` absent; `unrecorded` only from exit 8; `early` computed only in `at()` and exit 8.

### Verdict × relation → rule and card

| Relation | verified, accepted | verified unaccepted / unsigned / nq / key_retired / key_unavailable | failed (mismatch) | dup header |
|---|---|---|---|---|
| same_payment | R9.same_payment (else `another_payment_email` if not one owner) | R9.unverified_evidence, no card | ask `another_payment_email` | R3 |
| confirms_scheduled | same_payment if evidence qualifies, else `another_payment_email` | unverified_evidence | ask | R3 |
| user_payment_same | R9.user_payment if evidence qualifies, else ask | unverified_evidence | ask | R3 |
| user_payment_differs | `receipt_differs` | unverified_evidence | `receipt_differs` | R3 |
| other_accepted | `another_payment_email` | same card (verified=false) | same | R3 |
| failed_after | `receipt_after_return` | same | same | R3 |
| failed_on_or_before | kept, nothing | kept | kept | R3 |
| new | R9.auto, else `two_cycles` / `early_payment` / `partial` / `card_below_balance` / `ask` | those cards; plain `ask` reason `ask_unverified` | same | R3 |

Mail class (trash, copy, set aside, spam) ignores a receipt before any of this. `key_unavailable` asks at once: the specified wait of up to 72 hours (`SPEC/02…:169`, `SPEC/03…:64`) has no code (enumerated; acquisition is unbuilt). Only the default `ask` changes its reason code for unverified mail; other cards carry `verified: false` only.

Observed confirmation: M14.

---

## M11: how other claims enter a receipt's resolution

| Input | Producer → caller | Dependent branch | With none supplied |
|---|---|---|---|
| `cand.claims` (same interpretation) | `candidatesOf` `owner.ts:131` | reported filter `:509` (via `reportedFailuresOf` `:342-347`) | exit 6 reported part empty |
| `cand.emailClaims` (other events, same bill; **not** other interpretations) | `:122-128` | same | same |
| `cand.acted` | `actedOn` `:90-103` | `later` → correction end in `watchedAt` | ordinary end |
| `state.reportedFailures` | `DecideInput`; contract `E/types.ts:61-78`; supplier S6 not built | same filter, always acted | same |
| stored attempts, allocations, overlays, cycles, host payments (earlier emails or earlier units) | state | exits 1-8 | `new` |

No other parameter or shared value carries other claims (derived; `owner.ts` holds no mutable module state). The function reads only its parameters and writes nothing; it returns a fresh resolution.

Onward: only `relation`, `attemptIds`, `paymentId(s)`, `early`, `cycles`, `places` reach `askCard`. A reported failure with no stored payment leaves no id: the card (`receipt_after_return`) does not say which return. Presence persists only in `inputs` (`facts.relation`, `context.otherEvents`, `context.state.reportedFailures`), not in the card record (`records.ts:153-158`). It survives replay; it survives restart only if a Decision record is written, which no built code does.

---

## M12: choosing a card

### `askCard` precedence (`decide.ts:897-961`); base fields: bill, amount, date, `verified`, priority medium, related payments

| # | Condition | Card (answers) | Names |
|---|---|---|---|
| 1 | credit | `refund_matches` (still_paid, not_paid) | attempts |
| 2 | `res.cycles` | `two_cycles` (pick, reject) | the cycles as options; attempts only if `places` |
| 3a | same_payment / confirms_scheduled / user_payment_same | `another_payment_email` (same_payment, separate_payment) | attempts |
| 3b | user_payment_differs | `receipt_differs` (update_entry, separate_payment, reject) | the entry |
| 3c | other_accepted | `another_payment_email` | attempts and/or entries |
| 3d | failed_after | `receipt_after_return` (record, reject) | attempts |
| 4 | early | `early_payment` (record, reject) | cycle |
| 5a | below, card bill with minimum met | `card_below_balance` (paid_minimum, record_partial, whole_bill) | |
| 5b | below | `partial` (record_partial, whole_bill) | |
| 5c | in_range_off / no_basis | `ask` (record, whole_bill, record_partial, reject), reason whole_bill_prefilled | |
| 5d | out_of_range | `ask` (same four) | |
| 5e | otherwise | `ask` (record, reject), `ask` or `ask_unverified` | |

`paymentCard` (`:618-650`) adds occurrences of named payments (skipped for cycle pickers).

Other question builders: `several()` `:792-828` (`two_bills` pick/reject — used even when the options are cycles of one bill from two interpretations; else `failure_unverified` or `which_payment_failed`); reconcile/review `:728-743`; `past_due_after_payments` `:1119-1121` (didnt_go_through, will_pay); `earlier_open` `:1093-1097` (i_paid, not_yet, skip); `E/displace.ts:97` `displaced_payment` (pick, reject). `payment_row` is a receipt row, not a question.

### Facts and their sites

| Fact | Sites | Same test? |
|---|---|---|
| several cycles open | `assignReceipt` `owner.ts:579-592` (receipts), `newPaymentCycle` `:294-303` (scheduled, same-email returns), `unitsOf`, `factsOf` owner count | first two agree on the ">1 opened open" rule |
| payment early | both above; `at()` compares window opening `:445` | **differ:** `assignReceipt` has a paid-cycle step (`receiptCycle`, `:248-254`, to due+5) that `newPaymentCycle` lacks, so where no open window has opened but a paid cycle still qualifies, one returns that cycle (not early) and the other the next open cycle (early) |
| cycle already holds a payment | `heldPayment` `:382-394`, `confirmChecks` `:406-413`, `laterCycle` `:276-283`, `receiptCycle`, `tied.length > 1` `:537` | different scopes (one cycle vs all attempts vs ±5 days). `heldPayment` prefers a differing **entry** over an accepted email payment |

### Conditions that overlap (observed)

| Both hold | Winner | Card does not mention |
|---|---|---|
| two open cycles + one holds an accepted/entry payment | `two_cycles` | the held payment |
| early + cycle holds an accepted payment | `another_payment_email` | that it is early |
| early + below / out of range | `early_payment` (record, reject) | partial/amount choices |
| entry of other amount + accepted email payment | `receipt_differs` naming the entry only | the email payment |
| scheduled confirmed + other accepted | `another_payment_email` naming both | |
| schedule with all allocations reversed + two cycles | `two_cycles` naming the schedule | |

---

## M13: what each answer does

**Unresolved in code: nothing applies an answer.** Searches: `act(` / `CardAction` (declared only, `app/types.ts:44-72,188`); writers of `answered` (none); `finalize` (only the kernel's hook and no-ops in `testing/storeSuite.ts`); writers of `settledAmount` with basis `user` (none; engine writes only `assumed_from_range`, `decide.ts:844`); `closedBy: 'skipped'` (schema and store tests only); `PendingManualPayment` (schema and store only); any answer-time check for an existing payment or known return (none).

What is built: the offered action lists (M12); `Card` record with `state open|answered|stale`, `cycleRevisions`, `hostFingerprints`, `attemptRevision`, `bindingRevision` (`records.ts:153-158`); a finalizer may only stamp cards written in its commit or move an open card to stale (`store/kernel.ts:317-330`), but no finalizer decides which. A card is tied to a cycle by its `occurrences`, or by `options` for pickers.

**Specified, not built** (`SPEC/07…` card table from line 261; `SPEC/01…`): record records the payment; record_partial leaves the remainder due; whole_bill closes the cycle; paid_minimum for a card minimum; update_entry changes the marked payment; same_payment attaches, separate_payment allocates a second one; pick chooses cycle or bill; reject ("Not this"/"Neither") records nothing; didnt_go_through reopens as the user's decision, did_pay resolves that notice only; still_paid/not_paid for refunds; i_paid creates a manual payment through the host, not_yet leaves due, skip closes as skipped. A tap on an outdated card returns stale and records nothing; a repeat returns already_applied (`SPEC/07…` "One token per card"). Follow-up questions and owed amounts after each answer cannot be observed.

Settling observation: an implementation of `act()` (slice S6 or later), run over card × cycle state.

---

## M14: a $100 receipt in each state (runs)

Harness: Appendix A (`m14.test.ts`). Receipt 10-10 $100, return 10-20 $100, `now` 10-21, no statements. States: a (October owes 100), b (owes 200, accepted email $100 of 10-01), b2 (same with a host entry), c (September and October open), d (only November and December), e-less (owes 150), e-more (owes 60). Companions: alone; same interpretation; two interpretations; both interpretations reading both; same binding twice; events Rc@0 R@1 and R@0 Rc@1. "Stored": the return first decided as a verified email; in a, c, d, e it was `R6.open.alert` with no writes and was then listed in `reportedFailures`; in b/b2 it tied to and failed the 10-01 payment. Verdicts: verified, unaccepted signer, unsigned, not_qualifying, key_unavailable, key_retired, failed, duplicated header; binding level auto and ask (only difference: state a, verified, alone → `R9.ask ask` instead of auto). 1,568 runs, all replayed identical.

Table by state (auto level) is Appendix E, giving owner, relation, rule, card with what it names and offers, alerts, and final owed/remaining.

Main points:
- Alone, not stored: a → auto (verified) or `ask_unverified`; b → `another_payment_email` all verdicts; b2 → `receipt_differs` (verified, failed) or nothing (other untrusted); c → `two_cycles`; d → `early_payment`; e-less → `partial`; e-more → `ask`/`ask_unverified`.
- With the return in the same interpretation or separate events: verified → a, c, d, e: nothing surfaced; b, b2: the 10-01 payment is failed with an alert and the receipt is silently kept. Untrusted → `R5.review` only; no receipt question.
- Two interpretations: one question about the return only; the receipt is absent from it.
- Return stored: a, c, d, e: receipt kept, **no question for any verdict**; b, b2: `partial` (the payment it failed leaves the cycle short). Stored plus same email: b/b2 verified `R6.already_ended` + kept.
- Money is recorded in exactly one kind of run: a, verified, alone, auto level.

**"Apply every offered answer" could not be done** (M13). Coverage otherwise: every requested state × companion × verdict.

---

## M15: what the specs say

| # | Requirement (paraphrase) | Where | Exceptions / scope | Code |
|---|---|---|---|---|
| 1 | A receipt that fails any Auto condition asks; unverified ones are marked so | `SPEC/03…:56,64`; `SPEC/01…:94`; `SPEC/02…:167-171` | not from spam; duplicated header ignored (`SPEC/03…:43`) | `rules.ts:199-200`, `askCard`; `verified: false` |
| 2 | key_unavailable asks only after a retry, ≤72 h or at the reminder | `SPEC/02…:169`; `SPEC/03…:64` | | none found |
| 3 | A signature mismatch on a receipt asks as unsigned, and is never silent | `SPEC/02…:171`; `SPEC/05…:175,482` | | ask path yes; **silent** under R9.kept_as_evidence |
| 4 | Unverified receipt matching a hand-marked payment is kept, changes nothing | `SPEC/03…:33` | mark-matching case | `rules.ts:185-189`; code also applies it to email same/confirm relations |
| 5 | Receipt differing from a marked payment asks; "update" changes that payment | `SPEC/03…:33`; `SPEC/07…:265` | | `receipt_differs`; answer not built |
| 6 | Receipt for a cycle with an accepted payment that is not the same payment always asks: same or second | `SPEC/03…:34`; `SPEC/05…:355,470`; `SPEC/07…:266` | | `heldPayment`, `another_payment_email`. Not reached when a same-email return consumes the receipt (M14 b) |
| 7 | Several open cycles: oldest first; ask which, never auto | `SPEC/03…:142`; `SPEC/05…:250` | | `assignReceipt.cycles`, `two_cycles`; earlier relation steps skip it |
| 8 | Early payment: never auto; ask naming the cycle; never ownerless; still answerable after the window opens | `SPEC/03…:35,142`; `SPEC/01…:163`; `SPEC/05…:289` | | `early_payment`; "answerable later" not built |
| 9 | Two bills on one sender: bill picker | `SPEC/03…:143` | | `two_bills` |
| 10 | Each claim is evaluated on its own; order statement, past due, failed/returned, cancellation, received, scheduled, credit, each against what earlier ones leave | `SPEC/03…:31,39` | | `compareUnits`; owner and `acted` partly from an earlier state (M01/M02) |
| 11 | Receipt tied to a failed payment (number, or amount within 5 days): on/before the failure kept, after asks; untied is a new payment | `SPEC/03…:157`; `SPEC/05…:380` | | `failedRelation`; reported route uses the watch period (A23(3)) |
| 12 | Same effective date: the return wins | `SPEC/03…:159`; `SPEC/05…:376`; `SPEC/07…` case 31 | same attempt | `failed_on_or_before` |
| 13 | One email returning C-1 and receiving new C-2: return first, receipt then pays | `SPEC/05…:381` | distinct numbers | test `decideCorrections:373` |
| 14 | Arrival order never decides what happened to the money | `SPEC/03…:21` | | M07: division of claims changes the outcome |

Silences: what, if anything, to tell the user when a return and receipt of an **unrecorded** payment arrive together (design note A21(1) says the pair is kept as evidence; the outcome table has no row for it beyond open-cycle Alert); which card wins when two conditions hold; a receipt with no number and a return in one email when there is also a recorded payment of that amount. Conflict: `:157` 5 days vs A23(3). `context/CONTRACTS.md` adds no rule on these five subjects (searched).

Coverage: searched all files under `context/`; rows are the passages found by term search and reading of 01, 02, 03, 05, 07 sections; `04`, `06` not read in full.

---

## M16: tests where a receipt ends in a question

128 `it` blocks (from the trace), Appendix F. Verdicts: nearly all verified with accepted signer; unaccepted signer only `decideOwners:183,200`, `reviewCycle18:1413,4068`; unsigned only `reviewCycle18:4092,4225` (both plain `ask`). **None** with failed, duplicated header, key_unavailable, key_retired or not_qualifying. Companions: mostly none; else Sc, S, S+Sc, R or X; never P. Answers: only `record80` (`reviewCycle18:3897,3966,3981,4068,4225`).

Against M14: no untrusted case for `early_payment`, `another_payment_email`, `receipt_differs`, `partial`, `receipt_after_return`; no `failed`-signature case at all; no case of M14 state b with a same-email return.

**Assertions that hold for any card:** renaming every `R9.ask` card kind made 117 tests fail and 1,196 pass; of the 128 blocks, 69 pin the card kind and **59 fail no test** (marked ✱ in Appendix F). (The rename was done in a throwaway copy.)

---

## Cross-mission discoveries

1. Stale `acted` (M02, M07); stale `view.statementSeen` (M02). Replay reproduces both (M08).
2. `acted` itself depends on whether the return could tie to *any* stored payment: an unrelated September payment inside its watch removes an October return from `acted`, shortening October's window for it (M07).
3. Three different "how late may a return follow" rules: `acted`-based (same email), `!earlier`-based (stored payments), 5 days (stored failed attempts vs receipts) (M03).
4. `R6.open.alert` raises a high-priority `payment_failed` even when it fails nothing, and on the November cycle for an October pair (M07).
5. Claims of a losing interpretation are dropped without a proposal (M01).
6. A variable or multi-state picker: `several()` uses kind `two_bills` for one bill's cycles when two interpretations disagree (M12).
7. Re-deciding an email is not idempotent without the copy flag (M08).

## Partial and cold

| Mission | Status | Searches tried | Observation that would settle it |
|---|---|---|---|
| M13 | **partial** (trail cold in code) | grep for `act`, `CardAction`, `answered`, `finalize`, `settledAmount`, `skipped`, `PendingManualPayment` | run an answer handler |
| M14 | **partial**: answers not applied | same | same |

All other missions are answered within the coverage stated. Limits worth knowing: M09 assertion columns are pattern matches; M06 exclusions rest on brute force, not proof; runs use the test fixtures' bill and binding shapes, not a real host.



---

## Appendix A: run harness (disposable copy, placed at src/zz/__tests__/)

Fixtures (`bill`, `binding`, `occ`, `claim`, `input`, `verified` …) are those of `src/engine/__tests__/fixturesA.ts`. `runEmail` records the owner resolution through a `globalThis.__probe` hook added to `decideUnit` in the copy only (it captures `acted`, relation, link, early, cycles; it changes no behaviour).


### lib.ts

```ts
// Harness helpers for dispatch 212 runs (disposable copy only).
import * as fs from 'fs';
import { decide } from '../../engine/decide';
import { replayProposal, decodeDecisionInputs } from '../../engine/replay';
import { applyChanges } from '../../engine/state';
import { combinedOf, cycleFacts } from '../../engine/combine';
import { windowOpens, watchEndsFor, correctionWatchEnd } from '../../engine/relate';
import { stableStringify } from '../../core/digest';

export const OUT = '/tmp/r212/out/cur/';

const short: any = { statement: 'S', past_due: 'P', failed: 'F', returned: 'R', cancelled: 'X', received: 'Rc', scheduled: 'Sc', credit: 'Cr' };

export function stateOnly(i: any): any {
  const s: any = {
    bindings: i.bindings, host: i.host, cycles: i.cycles, attempts: i.attempts, allocations: i.allocations,
    overlays: i.overlays, pending: i.pending,
  };
  if (i.reportedFailures !== undefined) s.reportedFailures = i.reportedFailures;
  return s;
}

export function chg(c: any): string {
  const ref = (r: any) => (r === undefined ? '' : 'id' in r ? r.id : `@${r.proposal ?? 'self'}:${r.local}`);
  switch (c.kind) {
    case 'create_attempt': return `create_attempt(${c.amountCents},${c.effectiveDate},${c.lifecycle})`;
    case 'allocate': return `allocate(${ref(c.attempt)}->${c.occurrence.slice(-10)},${c.amountCents})`;
    case 'set_attempt_status': return `set_status(${ref(c.attempt)},${c.lifecycle},${c.endedOn}${c.linkedPaymentId ? ',linked ' + c.linkedPaymentId : ''})`;
    case 'reverse_allocation': return `reverse(${c.allocationId})`;
    case 'attach_evidence': return `attach(${ref(c.attempt)}${c.upgrade ? ',upgrade' : ''})`;
    case 'apply_statement': return `apply_statement(${c.occurrence.slice(-10)},date=${c.statementDate},exp=${c.expected?.amountCents})`;
    case 'set_balance_assertion': return `balance(${c.occurrence.slice(-10)},${c.amountCents},${c.statementDate})`;
    case 'put_overlay': return `overlay(${c.paymentId},${c.status})`;
    case 'end_hold': return 'end_hold';
    case 'update_binding': return 'statementSeen';
    case 'set_settled_amount': return `settled_amount(${c.amountCents})`;
    default: return `${c.kind}(${c.occurrence ? c.occurrence.slice(-10) : ''})`;
  }
}

export function card(c: any): string {
  const r = (x: any) => ('id' in x ? x.id : `@${x.proposal}:${x.local}`);
  return `${c.kind}{amt=${c.amountCents ?? '-'},on=${c.paidOn ?? '-'},cyc=${c.occurrences.map((o: string) => o.slice(-5)).join('/')},bills=${c.billIds.join('/')}` +
    `${c.attempts ? ',attempts=' + c.attempts.map(r).join('/') : ''}${c.payments ? ',payments=' + c.payments.join('/') : ''}` +
    `${c.options ? ',options=' + c.options.map((o: any) => o.billId + ':' + o.occurrence.slice(-5)).join('/') : ''},verified=${c.verified},reason=${c.wording.reasonCode},actions=${c.actions.join('|')}}`;
}

export interface Probe { eventKey: string; acted: string; relation: string; link: string; early: boolean; cycles?: string[] }

export function runEmail(input: any): { proposals: any[]; probes: Probe[]; final: any; replay: string[]; error?: string } {
  const probes: Probe[] = [];
  let live = true;
  (globalThis as any).__probe = (unit: any) => {
    if (!live) return;
    const o = unit.owner;
    const res = o.kind === 'single' ? o.res : null;
    const acted = res?.cand.acted === undefined ? (res === null ? '-' : 'n/a') :
      '[' + [...res.cand.acted].map((c: any) => short[c.kind] + ':' + c.effectiveDate.slice(5)).sort().join(' ') + ']';
    probes.push({ eventKey: unit.eventKey, acted, relation: res?.relation ?? '', link: res?.link ?? '', early: !!res?.early, cycles: res?.cycles });
  };
  let proposals: any[];
  try {
    proposals = decide(input);
  } catch (e) {
    return { proposals: [], probes, final: stateOnly(input), replay: [], error: String(e) };
  }
  live = false;
  let state = stateOnly(input);
  proposals.forEach((p, n) => { state = applyChanges(state, p.changes, n); });
  const replay = proposals.map((p) => {
    const inputs = JSON.parse(JSON.stringify(p.inputs));
    if (decodeDecisionInputs(inputs) === null) return 'undecodable';
    const r = replayProposal(input.observation.verdict, inputs);
    if (stableStringify(r) === stableStringify(p)) return 'same';
    const diff = Object.keys({ ...r, ...p }).filter((k) => stableStringify((r as any)[k] ?? null) !== stableStringify((p as any)[k] ?? null));
    return 'DIFF:' + diff.join(',');
  });
  return { proposals, probes, final: state, replay };
}

/** Rename provisional ids so a later email cannot collide with them. */
export function settle(state: any, tag: string): any {
  return JSON.parse(JSON.stringify(state).replace(/@(\d+):(\d+)/g, `${tag}-$1-$2`));
}

export function money(state: any, keys: string[]): string {
  return keys.map((k) => {
    const c = combinedOf(k, state);
    if (c === undefined) return `${k.slice(-5)}:none`;
    return `${k.slice(-5)}: owed=${c.owedCents} rem=${c.remainingCents}${c.settled ? ' settled' : ''} counted=[${c.countedPayments.map((p) => p.id + ':' + p.amountCents + '@' + p.paidOn.slice(5)).join(' ')}]`;
  }).join(' ; ');
}

export function ledger(state: any): string {
  return state.attempts.map((a: any) => `${a.id}:${a.amountCents}@${a.effectiveDate.slice(5)}:${a.source}/${a.lifecycle}`).join(' ') +
    (state.overlays.length ? ' | overlays ' + state.overlays.map((o: any) => `${o.paymentId}:${o.status}`).join(' ') : '');
}

export function windows(state: any, bill: any, marks: [string, string, string][]): string {
  const opens = bill.occurrences.map((o: any) => `${o.key.slice(-5)} opens ${windowOpens(state, bill, o).slice(5)}`).join(', ');
  const ends = marks.map(([name, key, mark]) => `${name} ord=${watchEndsFor(state, bill, key, mark).slice(5)} corr=${correctionWatchEnd(state, bill, key, mark).slice(5)}`).join(', ');
  return `${opens} | ${ends}`;
}

export function describeRun(r: ReturnType<typeof runEmail>): string[] {
  if (r.error) return ['  ERROR ' + r.error];
  return r.proposals.map((p, n) => {
    const pr = r.probes[n]!;
    const eff = p.effects.map((e: any) => `${e.event}/${e.priority}@${(e.occurrence ?? '-').slice(-5)}`).join(' ');
    return `  ${p.subject.eventKey} ${p.ruleId} acted=${pr.acted} rel=${pr.relation || '-'} link=${pr.link || '-'}${pr.early ? ' early' : ''}${pr.cycles ? ' cycles=' + pr.cycles.map((c) => c.slice(-5)).join('/') : ''} occ=${(p.occurrence ?? '-').slice(-5)}` +
      ` | changes: ${p.changes.map(chg).join(', ') || '-'} | cards: ${p.cards.map(card).join(' ') || '-'} | effects: ${eff || '-'} | replay ${r.replay[n]}`;
  });
}

export function write(name: string, lines: string[]): void {
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(OUT + name, lines.join('\n') + '\n');
}

export { applyChanges, cycleFacts, combinedOf, stableStringify };
```


### m07.test.ts

```ts
import { alloc, attempt, bill, binding, claim, cycle, ev, gen, input, interp, loc, occ, unsigned, verified, at } from '../../engine/__tests__/fixturesA';
import { describeRun, ledger, money, runEmail, settle, stateOnly, windows, write } from './lib';
import { applyChanges } from '../../engine/state';

const SEP = 'bill-A@2026-09-15', OCT = 'bill-A@2026-10-15', NOV = 'bill-A@2026-11-15';
const NOW = at('2026-10-21', '12:00:00.000');

interface V { name: string; second: string; stmtDate: string }
const VARIANTS: V[] = [
  { name: 'V0 (statement 09-20; Sep second payment 10-15)', second: '2026-10-15', stmtDate: '2026-09-20' },
  { name: 'V1 (statement 09-24; Sep second payment 09-15)', second: '2026-09-15', stmtDate: '2026-09-24' },
  { name: 'V2 (statement 09-20; Sep second payment 09-15)', second: '2026-09-15', stmtDate: '2026-09-20' },
];

function base(v: V, store: 'entries' | 'email') {
  const sep = store === 'entries'
    ? occ('bill-A', '2026-09-15', { state: 'settled', owed: 15000, payments: [
      { paymentId: 'p-sep1', amountCents: 10000, paidOn: '2026-09-15', intent: 'partial' },
      { paymentId: 'p-sep2', amountCents: 5000, paidOn: v.second, intent: 'settled' }] })
    : occ('bill-A', '2026-09-15', { owed: 15000 });
  const host = bill({ occurrences: [sep, occ('bill-A', '2026-10-15', { owed: 10000 }), occ('bill-A', '2026-11-15', { owed: 10000 })] });
  const cycles = [cycle(NOV, { statementDate: '2026-10-12', expected: { amountCents: 10000, basis: 'statement', decisionId: null } })];
  const attempts = store === 'email' ? [attempt({ id: 'att-s1', amountCents: 10000, effectiveDate: '2026-09-15' }), attempt({ id: 'att-s2', amountCents: 5000, effectiveDate: v.second })] : [];
  const allocations = store === 'email' ? [alloc('al-s1', 'att-s1', SEP, 10000), alloc('al-s2', 'att-s2', SEP, 5000)] : [];
  return { bills: [host], cycles, attempts, allocations };
}

type Ev = 'auto' | 'generic' | 'unsigned';
function claims(v: V, e: Ev) {
  const a = (c: number, m: any) => (e === 'generic' ? gen(c, m) : loc(c, m));
  return {
    S: claim('statement', [a(10000, 'due')], v.stmtDate),
    Rc: claim('received', [a(10000, 'paid')], '2026-10-01'),
    R: claim('returned', [a(10000, 'paid')], '2026-10-16'),
    P: claim('past_due', [a(10000, 'past_due')], v.stmtDate),
  };
}

function mk(state: any, e: Ev, events: any[], obs: string) {
  const i = input({
    bills: state.bills ?? state.host, bindings: state.bindings ?? [binding()], cycles: state.cycles, attempts: state.attempts,
    allocations: state.allocations, overlays: state.overlays, verdict: e === 'unsigned' ? unsigned(NOW) : verified(NOW), now: NOW, events,
  }) as any;
  i.observation = { ...i.observation, id: obs };
  if (state.reportedFailures) i.reportedFailures = state.reportedFailures;
  return i;
}

const one = (...cs: any[]) => interp('bnd-A1', cs);

/** Each layout is a list of emails; each email a list of events (arrays of claim names, one interpretation each). */
function layouts(): [string, string[][][]][] {
  const out: [string, string[][][]][] = [];
  out.push(['L1a {S+Rc}@0 {R}@1', [[['S', 'Rc'], ['R']]]]);
  out.push(['L1b {R}@0 {S+Rc}@1', [[['R'], ['S', 'Rc']]]]);
  out.push(['L2a {S+R}@0 {Rc}@1', [[['S', 'R'], ['Rc']]]]);
  out.push(['L2b {Rc}@0 {S+R}@1', [[['Rc'], ['S', 'R']]]]);
  out.push(['L3 {S+Rc+R}', [[['S', 'Rc', 'R']]]]);
  for (const p of [['S', 'Rc', 'R'], ['S', 'R', 'Rc'], ['Rc', 'S', 'R'], ['Rc', 'R', 'S'], ['R', 'S', 'Rc'], ['R', 'Rc', 'S']]) {
    out.push([`L4 {${p[0]}}{${p[1]}}{${p[2]}}`, [p.map((x) => [x])]]);
  }
  out.push(['L5 email1{S+Rc} email2{R}', [[['S', 'Rc']], [['R']]]]);
  out.push(['L6a email1{S} email2{Rc+R}', [[['S']], [['Rc', 'R']]]]);
  out.push(['L6b email1{S} email2{Rc}{R}', [[['S']], [['Rc'], ['R']]]]);
  out.push(['L6c email1{S} email2{R}{Rc}', [[['S']], [['R'], ['Rc']]]]);
  // layout 7: no statement, and a past due in its place
  out.push(['L7n-a {Rc+R}', [[['Rc', 'R']]]]);
  out.push(['L7n-b {Rc}@0 {R}@1', [[['Rc'], ['R']]]]);
  out.push(['L7n-c {R}@0 {Rc}@1', [[['R'], ['Rc']]]]);
  out.push(['L7p-1a {P+Rc}@0 {R}@1', [[['P', 'Rc'], ['R']]]]);
  out.push(['L7p-1b {R}@0 {P+Rc}@1', [[['R'], ['P', 'Rc']]]]);
  out.push(['L7p-2a {P+R}@0 {Rc}@1', [[['P', 'R'], ['Rc']]]]);
  out.push(['L7p-2b {Rc}@0 {P+R}@1', [[['Rc'], ['P', 'R']]]]);
  out.push(['L7p-3 {P+Rc+R}', [[['P', 'Rc', 'R']]]]);
  return out;
}

const MARKS: [string, string, string][] = [['sep$100(09-15)', SEP, '2026-09-15'], ['sep$50(2nd)', SEP, '2026-10-15'], ['oct-receipt(10-01)', OCT, '2026-10-01']];

test('m07', () => {
  const full: string[] = [];
  const table: string[] = [];
  for (const store of ['entries', 'email'] as const) {
    for (const v of VARIANTS) {
      const b = base(v, store);
      const marks: [string, string, string][] = MARKS.map((m) => (m[0] === 'sep$50(2nd)' ? [m[0], m[1], v.second] : m));
      full.push(`\n######## store=${store} ${v.name}`);
      full.push('initial windows: ' + windows({ ...b, host: b.bills, bindings: [binding()], overlays: [], pending: [] }, b.bills[0], marks));
      full.push('initial money: ' + money({ ...b, host: b.bills, bindings: [binding()], overlays: [], pending: [] }, [SEP, OCT]));
      for (const e of ['auto', 'generic', 'unsigned'] as Ev[]) {
        for (const [name, emails] of layouts()) {
          const C: any = claims(v, e);
          let st: any = { ...b };
          const lines: string[] = [];
          const sig: string[] = [];
          emails.forEach((events, k) => {
            const i = mk(st, e, events.map((names, n) => ev(n, one(...names.map((x) => C[x])))), `obs-${k + 1}`);
            const r = runEmail(i);
            lines.push(` email ${k + 1}`);
            const d = describeRun(r);
            r.proposals.forEach((p, n) => {
              const before = p.inputs.context.state;
              const after = applyChanges(before, p.changes, n);
              lines.push(d[n]!);
              const wb = windows(before, before.host[0], marks), wa = windows(after, after.host[0], marks);
              lines.push(`      before: ${wb}`);
              if (wa !== wb) lines.push(`      after:  ${wa}`);
              sig.push(`${k > 0 ? '| ' : ''}${p.subject.eventKey}:${p.ruleId}${r.probes[n]!.acted !== 'n/a' ? '{' + r.probes[n]!.acted.slice(1, -1) + '}' : ''}` +
                `${p.cards.length ? '<' + p.cards.map((c: any) => c.kind).join('+') + (p.cards[0].attempts ? '' : '') + '>' : ''}` +
                `${p.effects.length ? '!' + p.effects.map((x: any) => x.event.replace('payment_', '')).join('+') : ''}`);
            });
            st = settle(r.final, `e${k + 1}`);
          });
          const m = money(st, [SEP, OCT]);
          lines.push(`  FINAL ${m}`);
          lines.push(`  ledger: ${ledger(st)}`);
          full.push(`\n=== [${store} ${v.name.slice(0, 2)} ${e}] ${name}`, ...lines);
          const rem = (k: string) => m.split(' ; ').find((x) => x.startsWith(k.slice(-5)))!.match(/rem=(\d+)/)![1];
          table.push(`${store}\t${v.name.slice(0, 2)}\t${e}\t${name}\t${sig.join(' ; ')}\tSepRem=${rem(SEP)} OctRem=${rem(OCT)}`);
        }
      }
    }
  }
  write('m07-full.txt', full);
  write('m07-table.tsv', table);
});
```


### m14.test.ts

```ts
import { alloc, attempt, bill, binding, claim, ev, gen, input, interp, loc, occ, unsigned, verified, at } from '../../engine/__tests__/fixturesA';
import { card, chg, ledger, money, runEmail, settle, write } from './lib';

const SEP = 'bill-A@2026-09-15', OCT = 'bill-A@2026-10-15', NOV = 'bill-A@2026-11-15', DEC = 'bill-A@2026-12-15';
const NOW = at('2026-10-21', '12:00:00.000');

const VERDICTS: [string, any][] = [
  ['verified', verified(NOW)],
  ['unaccepted_signer', verified(NOW, 'other.example')],
  ['unsigned', unsigned(NOW)],
  ['not_qualifying', { ...unsigned(NOW), class: 'not_qualifying' }],
  ['key_unavailable', { ...unsigned(NOW), class: 'key_unavailable' }],
  ['key_retired', { ...unsigned(NOW), class: 'key_retired' }],
  ['failed', { ...unsigned(NOW), class: 'failed' }],
  ['dup_header', { ...unsigned(NOW), class: 'failed', reasonCodes: ['duplicated_header'] }],
];

function states(): [string, any, string[]][] {
  const oct = (owed: number) => bill({ occurrences: [occ('bill-A', '2026-10-15', { owed }), occ('bill-A', '2026-11-15', { owed: 10000 })] });
  return [
    ['a owes100', { host: [oct(10000)] }, [OCT, NOV]],
    ['b owes200 email-accepted100', { host: [oct(20000)], attempts: [attempt({ id: 'att-1', amountCents: 10000, effectiveDate: '2026-10-01' })], allocations: [alloc('al-1', 'att-1', OCT, 10000)] }, [OCT, NOV]],
    ['b2 owes200 host-entry100', { host: [bill({ occurrences: [occ('bill-A', '2026-10-15', { owed: 20000, remaining: 10000, payments: [{ paymentId: 'p-1', amountCents: 10000, paidOn: '2026-10-01', intent: 'partial' }] }), occ('bill-A', '2026-11-15', { owed: 10000 })] })] }, [OCT, NOV]],
    ['c two-open', { host: [bill({ occurrences: [occ('bill-A', '2026-09-15', { owed: 10000 }), occ('bill-A', '2026-10-15', { owed: 10000 }), occ('bill-A', '2026-11-15', { owed: 10000 })] })] }, [SEP, OCT]],
    ['d early', { host: [bill({ occurrences: [occ('bill-A', '2026-11-15', { owed: 10000 }), occ('bill-A', '2026-12-15', { owed: 10000 })] })] }, [NOV, DEC]],
    ['e-less owes150', { host: [oct(15000)] }, [OCT, NOV]],
    ['e-more owes60', { host: [oct(6000)] }, [OCT, NOV]],
  ];
}

const RC = claim('received', [loc(10000, 'paid')], '2026-10-10');
const R = claim('returned', [loc(10000, 'paid')], '2026-10-20');
const A1 = (cs: any[]) => interp('bnd-A1', cs);
const A2 = (cs: any[]) => interp('bnd-A2', cs);
const COMPANIONS: [string, any[]][] = [
  ['alone', [ev(0, A1([RC]))]],
  ['same-interp', [ev(0, A1([RC, R]))]],
  ['same-event-2interp', [ev(0, A1([RC]), A2([R]))]],
  ['2interp-both-read-both', [ev(0, A1([RC, R]), A2([RC, R]))]],
  ['same-binding-twice', [ev(0, A1([RC]), A1([R]))]],
  ['events Rc@0 R@1', [ev(0, A1([RC])), ev(1, A1([R]))]],
  ['events R@0 Rc@1', [ev(0, A1([R])), ev(1, A1([RC]))]],
];

function mk(st: any, bindings: any[], verdict: any, events: any[], obs: string) {
  const i = input({ bills: st.host, bindings, cycles: st.cycles, attempts: st.attempts, allocations: st.allocations, overlays: st.overlays, verdict, now: NOW, events }) as any;
  i.observation = { ...i.observation, id: obs };
  if (st.reportedFailures) i.reportedFailures = st.reportedFailures;
  return i;
}

test('m14', () => {
  const full: string[] = [];
  const table: string[] = [];
  for (const level of ['auto', 'ask'] as const) {
    const bindings = [binding({ autoLevel: level as any }), binding({ bindingId: 'bnd-A2', autoLevel: level as any })];
    for (const [sname, raw, keys] of states()) {
      for (const stored of [false, true]) {
        const st0: any = { cycles: [], attempts: [], allocations: [], overlays: [], pending: [], bindings, ...raw };
        let st: any = { ...st0 };
        let storedLine = '';
        if (stored) {
          const r = runEmail(mk(st0, bindings, verified(NOW), [ev(0, A1([R]))], 'obs-stored'));
          const p = r.proposals[0];
          st = { ...settle(r.final, 'st') };
          const reported = (p.ruleId === 'R6.open.alert' || p.ruleId === 'R6.same_email') && p.changes.length === 0;
          if (reported) st.reportedFailures = [{ billId: 'bill-A', claim: R, observationId: 'obs-stored' }];
          storedLine = `stored return: ${p.ruleId} changes=[${p.changes.map(chg).join(', ')}] effects=[${p.effects.map((e: any) => e.event + '@' + (e.occurrence ?? '-').slice(-5))}] cards=[${p.cards.map((c: any) => c.kind)}] listed_in_reportedFailures=${reported}; state after: ${money(st, keys)} ledger=${ledger(st)}`;
        }
        full.push(`\n######## level=${level} state=${sname} stored=${stored}`);
        if (storedLine) full.push(storedLine);
        full.push(`before receipt email: ${money(st, keys)}`);
        for (const [vname, verdict] of VERDICTS) {
          for (const [cname, events] of COMPANIONS) {
            const r = runEmail(mk(st, bindings, verdict, events, 'obs-rc'));
            const lines = r.proposals.map((p, n) => {
              const f: any = (p.inputs as any).facts ?? {};
              const pr = r.probes[n]!;
              return `  ${p.subject.eventKey} ${p.ruleId} outcome=${p.outcome} owner=${JSON.stringify(f.owner)} trust=${f.trust} rel=${f.relation ?? pr.relation}${pr.cycles ? ' cycles=' + pr.cycles.map((c) => c.slice(-5)) : ''} acted=${pr.acted} occ=${(p.occurrence ?? '-').slice(-5)}` +
                ` | changes: ${p.changes.map(chg).join(', ') || '-'} | cards: ${p.cards.map(card).join(' ') || '-'} | effects: ${p.effects.map((e: any) => `${e.event}@${(e.occurrence ?? '-').slice(-5)}`).join(' ') || '-'} | replay ${r.replay[n]}`;
            });
            const final = r.error ? 'ERROR ' + r.error : money(r.final, keys);
            full.push(`=== [${level} | ${sname} | stored=${stored} | ${vname} | ${cname}]`, ...lines, `  FINAL ${final} ledger=${r.error ? '' : ledger(r.final)}`);
            const sig = r.proposals.map((p) => `${p.ruleId}${p.cards.length ? '<' + p.cards.map((c: any) => `${c.kind}:${c.wording.reasonCode}:${c.actions.join('/')}:${c.occurrences.map((o: string) => o.slice(-5)).join('/')}${c.attempts ? ':att' : ''}${c.payments ? ':pay=' + c.payments.join('/') : ''}>`) : ''}${p.effects.length ? '!' + p.effects.map((e: any) => e.event.replace('payment_', '') + '@' + (e.occurrence ?? '-').slice(-5)) : ''}${p.changes.length ? ' {' + p.changes.map((c: any) => c.kind).join(',') + '}' : ''}`).join(' ;; ');
            table.push([level, sname, stored ? 'stored' : 'nostored', vname, cname, sig, final.replace(/ counted=\[[^\]]*\]/g, ''), r.replay.every((x) => x === 'same') ? 'replay=same' : 'replay=' + r.replay.join(',')].join('\t'));
          }
        }
      }
    }
  }
  write('m14-full.txt', full);
  write('m14-table.tsv', table);
});
```


## Appendix B: result pairs for one receipt and one return (brute force, no statement)

Columns: results (`Rc=` receipt, `R=` return; `<card>`, `!effect`, `{writes}`), number of runs, one example condition.

```
Rc=R1.copy | R=(none)	54	state=ended returned@10-10 amt=10000 verified copy 2interp
Rc=R1.copy | R=R1.copy	2772	state=nothing returned@10-09 amt=10000 verified copy one
Rc=R1.set_aside | R=(none)	54	state=ended returned@10-10 amt=10000 verified set_aside 2interp
Rc=R1.set_aside | R=R1.set_aside	2772	state=nothing returned@10-09 amt=10000 verified set_aside one
Rc=R1.trash | R=(none)	54	state=ended returned@10-10 amt=10000 verified trash 2interp
Rc=R1.trash | R=R1.trash	2772	state=nothing returned@10-09 amt=10000 verified trash one
Rc=R2.spam | R=(none)	54	state=ended returned@10-10 amt=10000 verified spam 2interp
Rc=R2.spam | R=R2.spam	2310	state=nothing returned@10-09 amt=10000 unaccepted spam one
Rc=R2.spam | R=R6.cancelled.accepted!reopened{put_overlay}	9	state=entry cancelled@10-10 amt=10000 verified spam one
Rc=R2.spam | R=R6.cancelled.accepted!reopened{set_attempt_status,reverse_allocation}	15	state=accepted cancelled@10-10 amt=10000 verified spam one
Rc=R2.spam | R=R6.failed.reconcile<which_payment_failed>!needs_review	12	state=accepted returned@10-09 amt=10000 verified spam one
Rc=R2.spam | R=R6.failed.reopen!reopened{put_overlay}	18	state=entry returned@10-10 amt=10000 verified spam one
Rc=R2.spam | R=R6.failed.reopen!reopened{set_attempt_status,reverse_allocation}	30	state=accepted returned@10-10 amt=10000 verified spam one
Rc=R2.spam | R=R6.not_contradicted	6	state=accepted cancelled@10-09 amt=10000 verified spam one
Rc=R2.spam | R=R6.open.alert!failed	141	state=nothing returned@10-09 amt=10000 verified spam one
Rc=R2.spam | R=R6.open.alert!failed{put_overlay}	36	state=other-entry returned@10-09 amt=10000 verified spam one
Rc=R2.spam | R=R6.open.alert!failed{set_attempt_status,reverse_allocation}	69	state=scheduled failed@10-09 amt=10000 verified spam one
Rc=R2.spam | R=R6.same_email	108	state=nothing returned@10-10 amt=10000 verified spam one
Rc=R2.spam | R=R6.several<which_payment_failed>!needs_review	18	state=two-accepted returned@10-14 amt=10000 verified spam one
Rc=R3.duplicated_header | R=(none)	18	state=ended returned@10-10 amt=10000 dup inbox 2interp
Rc=R3.duplicated_header | R=R3.duplicated_header	1854	state=nothing returned@10-09 amt=10000 dup inbox one
Rc=R9.ask<another_payment_email> | R=R5.review<failure_unverified>!needs_review	2574	state=accepted returned@10-09 amt=10000 mismatch inbox one
Rc=R9.ask<another_payment_email> | R=R6.failed.reconcile<which_payment_failed>!needs_review	24	state=two-accepted returned@10-09 amt=9000 verified inbox one
Rc=R9.ask<another_payment_email> | R=R6.not_contradicted	12	state=two-accepted cancelled@10-09 amt=9000 verified inbox one
Rc=R9.ask<another_payment_email> | R=R6.open.alert!failed	135	state=withdrawn returned@10-09 amt=10000 verified inbox one
Rc=R9.ask<another_payment_email> | R=R6.same_email	27	state=withdrawn returned@10-10 amt=10000 verified inbox one
Rc=R9.ask<another_payment_email> | R=R6.several<which_payment_failed>!needs_review	18	state=two-accepted returned@10-14 amt=10000 verified inbox one
Rc=R9.ask<ask> | R=R5.review<failure_unverified>!needs_review	432	state=nothing returned@10-09 amt=9000 unaccepted inbox one
Rc=R9.ask<early_payment> | R=R5.review<failure_unverified>!needs_review	486	state=early returned@10-09 amt=9000 verified inbox probation one
Rc=R9.ask<early_payment> | R=R6.open.alert!failed	54	state=early returned@10-09 amt=9000 verified inbox one
Rc=R9.ask<receipt_after_return> | R=R5.review<failure_unverified>!needs_review	567	state=nothing returned@10-09 amt=10000 verified inbox probation one
Rc=R9.ask<receipt_after_return> | R=R6.failed.reconcile<which_payment_failed>!needs_review	6	state=entry returned@10-09 amt=10000 verified inbox one
Rc=R9.ask<receipt_after_return> | R=R6.not_contradicted	3	state=entry cancelled@10-09 amt=10000 verified inbox one
Rc=R9.ask<receipt_after_return> | R=R6.open.alert!failed	36	state=nothing returned@10-09 amt=10000 verified inbox one
Rc=R9.ask<receipt_after_return> | R=R6.open.alert!failed{put_overlay}	9	state=other-entry returned@10-09 amt=10000 verified inbox one
Rc=R9.ask<receipt_after_return> | R=R6.open.alert!failed{set_attempt_status,reverse_allocation}	15	state=scheduled failed@10-09 amt=10000 verified inbox one
Rc=R9.ask<receipt_differs> | R=R5.review<failure_unverified>!needs_review	162	state=other-entry returned@10-09 amt=9000 verified inbox probation one
Rc=R9.ask<receipt_differs> | R=R6.open.alert!failed	54	state=other-entry returned@10-09 amt=9000 verified inbox one
Rc=R9.ask<two_cycles> | R=R5.review<failure_unverified>!needs_review	162	state=two-open returned@10-09 amt=9000 verified inbox probation one
Rc=R9.ask<two_cycles> | R=R6.open.alert!failed	18	state=two-open returned@10-09 amt=9000 verified inbox one
Rc=R9.auto<payment_row>!confirmed{create_attempt,allocate} | R=R5.review<failure_unverified>!needs_review	54	state=nothing returned@10-09 amt=9000 verified inbox probation one
Rc=R9.auto<payment_row>!confirmed{create_attempt,allocate} | R=R6.open.alert!failed	54	state=nothing returned@10-09 amt=9000 verified inbox one
Rc=R9.kept_as_evidence | R=(none)	90	state=ended returned@10-10 amt=10000 verified inbox 2interp
Rc=R9.kept_as_evidence | R=R5.review<failure_unverified>!needs_review	1944	state=nothing returned@10-10 amt=10000 verified inbox probation one
Rc=R9.kept_as_evidence | R=R6.cancelled.accepted!reopened{put_overlay}	9	state=entry cancelled@10-10 amt=10000 verified inbox one
Rc=R9.kept_as_evidence | R=R6.cancelled.accepted!reopened{set_attempt_status,reverse_allocation}	9	state=accepted cancelled@10-10 amt=10000 verified inbox one
Rc=R9.kept_as_evidence | R=R6.failed.reopen!reopened{put_overlay}	18	state=entry returned@10-10 amt=10000 verified inbox one
Rc=R9.kept_as_evidence | R=R6.failed.reopen!reopened{set_attempt_status,reverse_allocation}	18	state=accepted returned@10-10 amt=10000 verified inbox one
Rc=R9.kept_as_evidence | R=R6.open.alert!failed	54	state=ended returned@10-09 amt=9000 verified inbox one
Rc=R9.kept_as_evidence | R=R6.open.alert!failed{put_overlay}	27	state=other-entry returned@10-10 amt=10000 verified inbox one
Rc=R9.kept_as_evidence | R=R6.open.alert!failed{set_attempt_status,reverse_allocation}	54	state=scheduled returned@10-10 amt=10000 verified inbox one
Rc=R9.kept_as_evidence | R=R6.same_email	81	state=nothing returned@10-10 amt=10000 verified inbox one
Rc=R9.same_payment!confirmed{attach_evidence} | R=R5.review<failure_unverified>!needs_review	180	state=accepted returned@10-09 amt=10000 verified inbox probation one
Rc=R9.same_payment!confirmed{attach_evidence} | R=R6.cancelled.accepted!reopened{set_attempt_status,reverse_allocation}	6	state=two-accepted cancelled@10-09 amt=10000 verified inbox one
Rc=R9.same_payment!confirmed{attach_evidence} | R=R6.failed.reconcile<which_payment_failed>!needs_review	30	state=accepted returned@10-09 amt=10000 verified inbox one
Rc=R9.same_payment!confirmed{attach_evidence} | R=R6.failed.reopen!reopened{set_attempt_status,reverse_allocation}	12	state=two-accepted returned@10-09 amt=10000 verified inbox one
Rc=R9.same_payment!confirmed{attach_evidence} | R=R6.not_contradicted	15	state=accepted cancelled@10-09 amt=10000 verified inbox one
Rc=R9.same_payment!confirmed{attach_evidence} | R=R6.open.alert!failed	75	state=accepted returned@11-20 amt=10000 verified inbox one
Rc=R9.unverified_evidence | R=R5.review<failure_unverified>!needs_review	1728	state=accepted returned@10-09 amt=10000 unaccepted inbox one
Rc=R9.user_payment!confirmed{put_overlay} | R=R5.review<failure_unverified>!needs_review	54	state=entry returned@10-09 amt=9000 verified inbox probation one
Rc=R9.user_payment!confirmed{put_overlay} | R=R6.failed.reconcile<which_payment_failed>!needs_review	24	state=entry returned@10-09 amt=9000 verified inbox one
Rc=R9.user_payment!confirmed{put_overlay} | R=R6.not_contradicted	12	state=entry cancelled@10-09 amt=9000 verified inbox one
Rc=R9.user_payment!confirmed{put_overlay} | R=R6.open.alert!failed	18	state=entry returned@11-20 amt=10000 verified inbox one
owner-unit:R1.copy + (none)	180	state=no-occurrence returned@10-09 amt=10000 verified copy R-first
owner-unit:R1.copy + R1.copy	144	state=ended returned@10-10 amt=10000 verified copy R-first
owner-unit:R1.copy	1170	state=nothing returned@10-09 amt=10000 verified copy 2interp
owner-unit:R1.set_aside + (none)	180	state=no-occurrence returned@10-09 amt=10000 verified set_aside R-first
owner-unit:R1.set_aside + R1.set_aside	144	state=ended returned@10-10 amt=10000 verified set_aside R-first
owner-unit:R1.set_aside	1170	state=nothing returned@10-09 amt=10000 verified set_aside 2interp
owner-unit:R1.trash + (none)	180	state=no-occurrence returned@10-09 amt=10000 verified trash R-first
owner-unit:R1.trash + R1.trash	144	state=ended returned@10-10 amt=10000 verified trash R-first
owner-unit:R1.trash	1170	state=nothing returned@10-09 amt=10000 verified trash 2interp
owner-unit:R2.spam + (none)	150	state=no-occurrence returned@10-09 amt=10000 unaccepted spam R-first
owner-unit:R2.spam + R2.spam	120	state=ended returned@10-10 amt=10000 unaccepted spam R-first
owner-unit:R2.spam + R6.open.alert!failed	6	state=two-open returned@11-20 amt=10000 verified spam R-first
owner-unit:R2.spam	975	state=nothing returned@10-09 amt=10000 unaccepted spam 2interp
owner-unit:R3.duplicated_header + (none)	120	state=no-occurrence returned@10-09 amt=10000 dup inbox R-first
owner-unit:R3.duplicated_header + R3.duplicated_header	108	state=ended returned@10-10 amt=10000 dup inbox R-first
owner-unit:R3.duplicated_header	780	state=nothing returned@10-09 amt=10000 dup inbox 2interp
owner-unit:R5.review<failure_unverified>!needs_review	2568	state=nothing returned@10-09 amt=10000 unaccepted inbox 2interp
owner-unit:R6.no_owner + (none)	630	state=no-occurrence returned@10-09 amt=10000 verified inbox R-first
owner-unit:R6.no_owner + R2.spam	18	state=ended returned@10-10 amt=10000 verified spam R-first
owner-unit:R6.no_owner + R9.kept_as_evidence	180	state=ended returned@10-10 amt=10000 verified inbox R-first
owner-unit:R6.no_owner	729	state=ended returned@10-10 amt=10000 verified inbox one
owner-unit:R6.several<which_payment_failed>!needs_review	798	state=nothing returned@10-09 amt=10000 verified inbox 2interp
owner-unit:R9.ask<two_cycles> + R5.review<failure_unverified>!needs_review	324	state=two-open returned@10-09 amt=9000 verified inbox probation R-first
owner-unit:R9.ask<two_cycles> + R6.open.alert!failed	36	state=two-open returned@10-09 amt=9000 verified inbox R-first
```


## Appendix C: M07 runs, grouped by identical outcome

Each line: variant, evidence, layouts (both stores unless marked) → decisions in order as `eventKey:kind:rule{acted}<card>!effect` (`|` = next email), then September and October remaining.


### current f982b89

```
V0 auto [L1a]
    0:statement:R7.statement{Rc:10-01} ; 1:returned:R6.same_email{R:10-16 Rc:10-01} ; 0:received:R9.auto{Rc:10-01}<payment_row>!confirmed  => SepRem=0 OctRem=0
V0 auto [L1b]
    1:statement:R7.statement{Rc:10-01} ; 0:returned:R6.same_email{R:10-16 Rc:10-01} ; 1:received:R9.auto{Rc:10-01}<payment_row>!confirmed  => SepRem=0 OctRem=0
V0 auto [L2a]
    0:statement:R7.statement{Rc:10-01} ; 0:returned:R6.open.alert{Rc:10-01}!failed ; 1:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V0 auto [L2b]
    1:statement:R7.statement{Rc:10-01} ; 1:returned:R6.open.alert{Rc:10-01}!failed ; 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V0 auto [L3]
    0:statement:R7.statement{Rc:10-01} ; 0:returned:R6.open.alert{Rc:10-01}!failed ; 0:received:R9.auto{Rc:10-01}<payment_row>!confirmed  => SepRem=0 OctRem=0
V0 auto [L4]
    0:statement:R7.statement{Rc:10-01} ; 2:returned:R6.same_email{R:10-16 Rc:10-01} ; 1:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V0 auto [L4]
    0:statement:R7.statement{Rc:10-01} ; 1:returned:R6.same_email{R:10-16 Rc:10-01} ; 2:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V0 auto [L4]
    1:statement:R7.statement{Rc:10-01} ; 2:returned:R6.same_email{R:10-16 Rc:10-01} ; 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V0 auto [L4]
    2:statement:R7.statement{Rc:10-01} ; 1:returned:R6.same_email{R:10-16 Rc:10-01} ; 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V0 auto [L4]
    1:statement:R7.statement{Rc:10-01} ; 0:returned:R6.same_email{R:10-16 Rc:10-01} ; 2:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V0 auto [L4]
    2:statement:R7.statement{Rc:10-01} ; 0:returned:R6.same_email{R:10-16 Rc:10-01} ; 1:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V0 auto [L5]
    0:statement:R7.statement{Rc:10-01} ; 0:received:R9.auto{Rc:10-01}<payment_row>!confirmed ; | 0:returned:R6.failed.reopen{}!reopened  => SepRem=0 OctRem=10000
V0 auto [L6a]
    0:statement:R7.statement{} ; | 0:returned:R6.same_email{R:10-16 Rc:10-01} ; | 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V0 auto [L6b]
    0:statement:R7.statement{} ; | 1:returned:R6.same_email{R:10-16 Rc:10-01} ; | 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V0 auto [L6c]
    0:statement:R7.statement{} ; | 0:returned:R6.same_email{R:10-16 Rc:10-01} ; | 1:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V0 auto [L7n-a]
    0:returned:R6.failed.reopen{Rc:10-01}!reopened ; 0:received:R9.ask{Rc:10-01}<two_cycles>  => SepRem=10000 OctRem=10000
V0 auto [L7n-b]
    1:returned:R6.failed.reopen{Rc:10-01}!reopened ; 0:owner:R9.ask{R:10-16 Rc:10-01}<two_cycles>  => SepRem=10000 OctRem=10000
V0 auto [L7n-c]
    0:returned:R6.failed.reopen{Rc:10-01}!reopened ; 1:owner:R9.ask{R:10-16 Rc:10-01}<two_cycles>  => SepRem=10000 OctRem=10000
V0 auto [L7p-1a]
    0:past_due:R6.past_due.reopen{Rc:10-01}<past_due_after_payments>!reopened ; 1:returned:R6.open.alert{R:10-16 Rc:10-01}!failed ; 0:received:R9.ask{Rc:10-01}<two_cycles>  => SepRem=5000 OctRem=10000
V0 auto [L7p-1b]
    1:past_due:R6.past_due.reopen{Rc:10-01}<past_due_after_payments>!reopened ; 0:returned:R6.open.alert{R:10-16 Rc:10-01}!failed ; 1:received:R9.ask{Rc:10-01}<two_cycles>  => SepRem=5000 OctRem=10000
V0 auto [L7p-2a]
    0:past_due:R6.past_due.reopen{Rc:10-01}<past_due_after_payments>!reopened ; 0:returned:R6.open.alert{Rc:10-01}!failed ; 1:owner:R9.ask{R:10-16 Rc:10-01}<two_cycles>  => SepRem=5000 OctRem=10000
V0 auto [L7p-2b]
    1:past_due:R6.past_due.reopen{Rc:10-01}<past_due_after_payments>!reopened ; 1:returned:R6.open.alert{Rc:10-01}!failed ; 0:owner:R9.ask{R:10-16 Rc:10-01}<two_cycles>  => SepRem=5000 OctRem=10000
V0 auto [L7p-3]
    0:past_due:R6.past_due.reopen{Rc:10-01}<past_due_after_payments>!reopened ; 0:returned:R6.open.alert{Rc:10-01}!failed ; 0:received:R9.ask{Rc:10-01}<two_cycles>  => SepRem=5000 OctRem=10000
V0 generic [L1a]
    0:statement:R7.statement{Rc:10-01} ; 1:returned:R6.same_email{R:10-16 Rc:10-01} ; 0:received:R9.ask{Rc:10-01}<ask>  => SepRem=0 OctRem=10000
V0 generic [L1b]
    1:statement:R7.statement{Rc:10-01} ; 0:returned:R6.same_email{R:10-16 Rc:10-01} ; 1:received:R9.ask{Rc:10-01}<ask>  => SepRem=0 OctRem=10000
V0 generic [L2a]
    0:statement:R7.statement{Rc:10-01} ; 0:returned:R6.open.alert{Rc:10-01}!failed ; 1:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V0 generic [L2b]
    1:statement:R7.statement{Rc:10-01} ; 1:returned:R6.open.alert{Rc:10-01}!failed ; 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V0 generic [L3]
    0:statement:R7.statement{Rc:10-01} ; 0:returned:R6.open.alert{Rc:10-01}!failed ; 0:received:R9.ask{Rc:10-01}<ask>  => SepRem=0 OctRem=10000
V0 generic [L4]
    0:statement:R7.statement{Rc:10-01} ; 2:returned:R6.same_email{R:10-16 Rc:10-01} ; 1:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V0 generic [L4]
    0:statement:R7.statement{Rc:10-01} ; 1:returned:R6.same_email{R:10-16 Rc:10-01} ; 2:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V0 generic [L4]
    1:statement:R7.statement{Rc:10-01} ; 2:returned:R6.same_email{R:10-16 Rc:10-01} ; 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V0 generic [L4]
    2:statement:R7.statement{Rc:10-01} ; 1:returned:R6.same_email{R:10-16 Rc:10-01} ; 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V0 generic [L4]
    1:statement:R7.statement{Rc:10-01} ; 0:returned:R6.same_email{R:10-16 Rc:10-01} ; 2:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V0 generic [L4]
    2:statement:R7.statement{Rc:10-01} ; 0:returned:R6.same_email{R:10-16 Rc:10-01} ; 1:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V0 generic [L5]
    0:statement:R7.statement{Rc:10-01} ; 0:received:R9.ask{Rc:10-01}<ask> ; | 0:returned:R6.open.alert{R:10-16}!failed  => SepRem=0 OctRem=10000
V0 generic [L6a]
    0:statement:R7.statement{} ; | 0:returned:R6.same_email{R:10-16 Rc:10-01} ; | 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V0 generic [L6b]
    0:statement:R7.statement{} ; | 1:returned:R6.same_email{R:10-16 Rc:10-01} ; | 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V0 generic [L6c]
    0:statement:R7.statement{} ; | 0:returned:R6.same_email{R:10-16 Rc:10-01} ; | 1:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V0 generic [L7n-a]
    0:returned:R6.failed.reopen{Rc:10-01}!reopened ; 0:received:R9.ask{Rc:10-01}<two_cycles>  => SepRem=10000 OctRem=10000
V0 generic [L7n-b]
    1:returned:R6.failed.reopen{Rc:10-01}!reopened ; 0:owner:R9.ask{R:10-16 Rc:10-01}<two_cycles>  => SepRem=10000 OctRem=10000
V0 generic [L7n-c]
    0:returned:R6.failed.reopen{Rc:10-01}!reopened ; 1:owner:R9.ask{R:10-16 Rc:10-01}<two_cycles>  => SepRem=10000 OctRem=10000
V0 generic [L7p-1a]
    0:past_due:R6.past_due.reopen{Rc:10-01}<past_due_after_payments>!reopened ; 1:returned:R6.open.alert{R:10-16 Rc:10-01}!failed ; 0:received:R9.ask{Rc:10-01}<two_cycles>  => SepRem=5000 OctRem=10000
V0 generic [L7p-1b]
    1:past_due:R6.past_due.reopen{Rc:10-01}<past_due_after_payments>!reopened ; 0:returned:R6.open.alert{R:10-16 Rc:10-01}!failed ; 1:received:R9.ask{Rc:10-01}<two_cycles>  => SepRem=5000 OctRem=10000
V0 generic [L7p-2a]
    0:past_due:R6.past_due.reopen{Rc:10-01}<past_due_after_payments>!reopened ; 0:returned:R6.open.alert{Rc:10-01}!failed ; 1:owner:R9.ask{R:10-16 Rc:10-01}<two_cycles>  => SepRem=5000 OctRem=10000
V0 generic [L7p-2b]
    1:past_due:R6.past_due.reopen{Rc:10-01}<past_due_after_payments>!reopened ; 1:returned:R6.open.alert{Rc:10-01}!failed ; 0:owner:R9.ask{R:10-16 Rc:10-01}<two_cycles>  => SepRem=5000 OctRem=10000
V0 generic [L7p-3]
    0:past_due:R6.past_due.reopen{Rc:10-01}<past_due_after_payments>!reopened ; 0:returned:R6.open.alert{Rc:10-01}!failed ; 0:received:R9.ask{Rc:10-01}<two_cycles>  => SepRem=5000 OctRem=10000
V0 unsigned [L1a]
    0:statement:R7.unverified{} ; 1:returned:R5.review{}<failure_unverified>!needs_review ; 0:received:R9.ask{}<early_payment>  => SepRem=0 OctRem=10000
V0 unsigned [L1b]
    1:statement:R7.unverified{} ; 0:returned:R5.review{}<failure_unverified>!needs_review ; 1:received:R9.ask{}<early_payment>  => SepRem=0 OctRem=10000
V0 unsigned [L2a]
    0:statement:R7.unverified{} ; 0:returned:R5.review{}<failure_unverified>!needs_review ; 1:received:R9.ask{}<early_payment>  => SepRem=0 OctRem=10000
V0 unsigned [L2b]
    1:statement:R7.unverified{} ; 1:returned:R5.review{}<failure_unverified>!needs_review ; 0:received:R9.ask{}<early_payment>  => SepRem=0 OctRem=10000
V0 unsigned [L3]
    0:statement:R7.unverified{} ; 0:returned:R5.review{}<failure_unverified>!needs_review ; 0:received:R9.ask{}<early_payment>  => SepRem=0 OctRem=10000
V0 unsigned [L4]
    0:statement:R7.unverified{} ; 2:returned:R5.review{}<failure_unverified>!needs_review ; 1:received:R9.ask{}<early_payment>  => SepRem=0 OctRem=10000
V0 unsigned [L4]
    0:statement:R7.unverified{} ; 1:returned:R5.review{}<failure_unverified>!needs_review ; 2:received:R9.ask{}<early_payment>  => SepRem=0 OctRem=10000
V0 unsigned [L4]
    1:statement:R7.unverified{} ; 2:returned:R5.review{}<failure_unverified>!needs_review ; 0:received:R9.ask{}<early_payment>  => SepRem=0 OctRem=10000
V0 unsigned [L4]
    2:statement:R7.unverified{} ; 1:returned:R5.review{}<failure_unverified>!needs_review ; 0:received:R9.ask{}<early_payment>  => SepRem=0 OctRem=10000
V0 unsigned [L4]
    1:statement:R7.unverified{} ; 0:returned:R5.review{}<failure_unverified>!needs_review ; 2:received:R9.ask{}<early_payment>  => SepRem=0 OctRem=10000
V0 unsigned [L4]
    2:statement:R7.unverified{} ; 0:returned:R5.review{}<failure_unverified>!needs_review ; 1:received:R9.ask{}<early_payment>  => SepRem=0 OctRem=10000
V0 unsigned [L5]
    0:statement:R7.unverified{} ; 0:received:R9.ask{}<early_payment> ; | 0:returned:R5.review{}<failure_unverified>!needs_review  => SepRem=0 OctRem=10000
V0 unsigned [L6a]
    0:statement:R7.unverified{} ; | 0:returned:R5.review{}<failure_unverified>!needs_review ; | 0:received:R9.ask{}<early_payment>  => SepRem=0 OctRem=10000
V0 unsigned [L6b]
    0:statement:R7.unverified{} ; | 1:returned:R5.review{}<failure_unverified>!needs_review ; | 0:received:R9.ask{}<early_payment>  => SepRem=0 OctRem=10000
V0 unsigned [L6c]
    0:statement:R7.unverified{} ; | 0:returned:R5.review{}<failure_unverified>!needs_review ; | 1:received:R9.ask{}<early_payment>  => SepRem=0 OctRem=10000
V0 unsigned [L7n-a]
    0:returned:R5.review{}<failure_unverified>!needs_review ; 0:received:R9.ask{}<early_payment>  => SepRem=0 OctRem=10000
V0 unsigned [L7n-b]
    1:returned:R5.review{}<failure_unverified>!needs_review ; 0:received:R9.ask{}<early_payment>  => SepRem=0 OctRem=10000
V0 unsigned [L7n-c]
    0:returned:R5.review{}<failure_unverified>!needs_review ; 1:received:R9.ask{}<early_payment>  => SepRem=0 OctRem=10000
V0 unsigned [L7p-1a]
    0:past_due:R5.review{}<failure_unverified>!needs_review ; 1:returned:R5.review{}<failure_unverified>!needs_review ; 0:received:R9.ask{}<early_payment>  => SepRem=0 OctRem=10000
V0 unsigned [L7p-1b]
    1:past_due:R5.review{}<failure_unverified>!needs_review ; 0:returned:R5.review{}<failure_unverified>!needs_review ; 1:received:R9.ask{}<early_payment>  => SepRem=0 OctRem=10000
V0 unsigned [L7p-2a]
    0:past_due:R5.review{}<failure_unverified>!needs_review ; 0:returned:R5.review{}<failure_unverified>!needs_review ; 1:received:R9.ask{}<early_payment>  => SepRem=0 OctRem=10000
V0 unsigned [L7p-2b]
    1:past_due:R5.review{}<failure_unverified>!needs_review ; 1:returned:R5.review{}<failure_unverified>!needs_review ; 0:received:R9.ask{}<early_payment>  => SepRem=0 OctRem=10000
V0 unsigned [L7p-3]
    0:past_due:R5.review{}<failure_unverified>!needs_review ; 0:returned:R5.review{}<failure_unverified>!needs_review ; 0:received:R9.ask{}<early_payment>  => SepRem=0 OctRem=10000
V1 auto [L1a]
    0:statement:R7.statement{R:10-16 Rc:10-01} ; 1:returned:R6.same_email{R:10-16 Rc:10-01} ; 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V1 auto [L1b]
    1:statement:R7.statement{R:10-16 Rc:10-01} ; 0:returned:R6.same_email{R:10-16 Rc:10-01} ; 1:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V1 auto [L2a]
    0:statement:R7.statement{R:10-16 Rc:10-01} ; 0:returned:R6.same_email{R:10-16 Rc:10-01} ; 1:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V1 auto [L2b]
    1:statement:R7.statement{R:10-16 Rc:10-01} ; 1:returned:R6.same_email{R:10-16 Rc:10-01} ; 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V1 auto [L3]
    0:statement:R7.statement{R:10-16 Rc:10-01} ; 0:returned:R6.same_email{R:10-16 Rc:10-01} ; 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V1 auto [L4]
    0:statement:R7.statement{R:10-16 Rc:10-01} ; 2:returned:R6.same_email{R:10-16 Rc:10-01} ; 1:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V1 auto [L4]
    0:statement:R7.statement{R:10-16 Rc:10-01} ; 1:returned:R6.same_email{R:10-16 Rc:10-01} ; 2:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V1 auto [L4]
    1:statement:R7.statement{R:10-16 Rc:10-01} ; 2:returned:R6.same_email{R:10-16 Rc:10-01} ; 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V1 auto [L4]
    2:statement:R7.statement{R:10-16 Rc:10-01} ; 1:returned:R6.same_email{R:10-16 Rc:10-01} ; 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V1 auto [L4]
    1:statement:R7.statement{R:10-16 Rc:10-01} ; 0:returned:R6.same_email{R:10-16 Rc:10-01} ; 2:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V1 auto [L4]
    2:statement:R7.statement{R:10-16 Rc:10-01} ; 0:returned:R6.same_email{R:10-16 Rc:10-01} ; 1:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V1 auto [L5]
    0:statement:R7.statement{Rc:10-01} ; 0:received:R9.auto{Rc:10-01}<payment_row>!confirmed ; | 0:returned:R6.failed.reopen{}!reopened  => SepRem=0 OctRem=10000
V1 auto [L6a]
    0:statement:R7.statement{} ; | 0:returned:R6.same_email{R:10-16 Rc:10-01} ; | 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V1 auto [L6b]
    0:statement:R7.statement{} ; | 1:returned:R6.same_email{R:10-16 Rc:10-01} ; | 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V1 auto [L6c]
    0:statement:R7.statement{} ; | 0:returned:R6.same_email{R:10-16 Rc:10-01} ; | 1:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V1 auto [L7n-a]
    0:returned:R6.same_email{R:10-16 Rc:10-01} ; 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V1 auto [L7n-b]
    1:returned:R6.same_email{R:10-16 Rc:10-01} ; 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V1 auto [L7n-c]
    0:returned:R6.same_email{R:10-16 Rc:10-01} ; 1:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V1 auto [L7p-1a]
    0:past_due:R6.past_due.reopen{R:10-16 Rc:10-01}<past_due_after_payments>!reopened ; 1:returned:R6.open.alert{R:10-16 Rc:10-01}!failed ; 0:received:R9.ask{R:10-16 Rc:10-01}<two_cycles>  => SepRem=10000 OctRem=10000
V1 auto [L7p-1b]
    1:past_due:R6.past_due.reopen{R:10-16 Rc:10-01}<past_due_after_payments>!reopened ; 0:returned:R6.open.alert{R:10-16 Rc:10-01}!failed ; 1:received:R9.ask{R:10-16 Rc:10-01}<two_cycles>  => SepRem=10000 OctRem=10000
V1 auto [L7p-2a]
    0:past_due:R6.past_due.reopen{R:10-16 Rc:10-01}<past_due_after_payments>!reopened ; 0:returned:R6.open.alert{R:10-16 Rc:10-01}!failed ; 1:owner:R9.ask{R:10-16 Rc:10-01}<two_cycles>  => SepRem=10000 OctRem=10000
V1 auto [L7p-2b]
    1:past_due:R6.past_due.reopen{R:10-16 Rc:10-01}<past_due_after_payments>!reopened ; 1:returned:R6.open.alert{R:10-16 Rc:10-01}!failed ; 0:owner:R9.ask{R:10-16 Rc:10-01}<two_cycles>  => SepRem=10000 OctRem=10000
V1 auto [L7p-3]
    0:past_due:R6.past_due.reopen{R:10-16 Rc:10-01}<past_due_after_payments>!reopened ; 0:returned:R6.open.alert{R:10-16 Rc:10-01}!failed ; 0:received:R9.ask{R:10-16 Rc:10-01}<two_cycles>  => SepRem=10000 OctRem=10000
V1 generic [L1a]
    0:statement:R7.statement{R:10-16 Rc:10-01} ; 1:returned:R6.same_email{R:10-16 Rc:10-01} ; 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V1 generic [L1b]
    1:statement:R7.statement{R:10-16 Rc:10-01} ; 0:returned:R6.same_email{R:10-16 Rc:10-01} ; 1:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V1 generic [L2a]
    0:statement:R7.statement{R:10-16 Rc:10-01} ; 0:returned:R6.same_email{R:10-16 Rc:10-01} ; 1:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V1 generic [L2b]
    1:statement:R7.statement{R:10-16 Rc:10-01} ; 1:returned:R6.same_email{R:10-16 Rc:10-01} ; 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V1 generic [L3]
    0:statement:R7.statement{R:10-16 Rc:10-01} ; 0:returned:R6.same_email{R:10-16 Rc:10-01} ; 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V1 generic [L4]
    0:statement:R7.statement{R:10-16 Rc:10-01} ; 2:returned:R6.same_email{R:10-16 Rc:10-01} ; 1:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V1 generic [L4]
    0:statement:R7.statement{R:10-16 Rc:10-01} ; 1:returned:R6.same_email{R:10-16 Rc:10-01} ; 2:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V1 generic [L4]
    1:statement:R7.statement{R:10-16 Rc:10-01} ; 2:returned:R6.same_email{R:10-16 Rc:10-01} ; 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V1 generic [L4]
    2:statement:R7.statement{R:10-16 Rc:10-01} ; 1:returned:R6.same_email{R:10-16 Rc:10-01} ; 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V1 generic [L4]
    1:statement:R7.statement{R:10-16 Rc:10-01} ; 0:returned:R6.same_email{R:10-16 Rc:10-01} ; 2:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V1 generic [L4]
    2:statement:R7.statement{R:10-16 Rc:10-01} ; 0:returned:R6.same_email{R:10-16 Rc:10-01} ; 1:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V1 generic [L5]
    0:statement:R7.statement{Rc:10-01} ; 0:received:R9.ask{Rc:10-01}<ask> ; | 0:returned:R6.open.alert{R:10-16}!failed  => SepRem=0 OctRem=10000
V1 generic [L6a]
    0:statement:R7.statement{} ; | 0:returned:R6.same_email{R:10-16 Rc:10-01} ; | 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V1 generic [L6b]
    0:statement:R7.statement{} ; | 1:returned:R6.same_email{R:10-16 Rc:10-01} ; | 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V1 generic [L6c]
    0:statement:R7.statement{} ; | 0:returned:R6.same_email{R:10-16 Rc:10-01} ; | 1:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V1 generic [L7n-a]
    0:returned:R6.same_email{R:10-16 Rc:10-01} ; 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V1 generic [L7n-b]
    1:returned:R6.same_email{R:10-16 Rc:10-01} ; 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V1 generic [L7n-c]
    0:returned:R6.same_email{R:10-16 Rc:10-01} ; 1:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V1 generic [L7p-1a]
    0:past_due:R6.past_due.reopen{R:10-16 Rc:10-01}<past_due_after_payments>!reopened ; 1:returned:R6.open.alert{R:10-16 Rc:10-01}!failed ; 0:received:R9.ask{R:10-16 Rc:10-01}<two_cycles>  => SepRem=10000 OctRem=10000
V1 generic [L7p-1b]
    1:past_due:R6.past_due.reopen{R:10-16 Rc:10-01}<past_due_after_payments>!reopened ; 0:returned:R6.open.alert{R:10-16 Rc:10-01}!failed ; 1:received:R9.ask{R:10-16 Rc:10-01}<two_cycles>  => SepRem=10000 OctRem=10000
V1 generic [L7p-2a]
    0:past_due:R6.past_due.reopen{R:10-16 Rc:10-01}<past_due_after_payments>!reopened ; 0:returned:R6.open.alert{R:10-16 Rc:10-01}!failed ; 1:owner:R9.ask{R:10-16 Rc:10-01}<two_cycles>  => SepRem=10000 OctRem=10000
V1 generic [L7p-2b]
    1:past_due:R6.past_due.reopen{R:10-16 Rc:10-01}<past_due_after_payments>!reopened ; 1:returned:R6.open.alert{R:10-16 Rc:10-01}!failed ; 0:owner:R9.ask{R:10-16 Rc:10-01}<two_cycles>  => SepRem=10000 OctRem=10000
V1 generic [L7p-3]
    0:past_due:R6.past_due.reopen{R:10-16 Rc:10-01}<past_due_after_payments>!reopened ; 0:returned:R6.open.alert{R:10-16 Rc:10-01}!failed ; 0:received:R9.ask{R:10-16 Rc:10-01}<two_cycles>  => SepRem=10000 OctRem=10000
V1 unsigned [L1a]
    0:statement:R7.unverified{} ; 1:returned:R5.review{}<failure_unverified>!needs_review ; 0:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
V1 unsigned [L1b]
    1:statement:R7.unverified{} ; 0:returned:R5.review{}<failure_unverified>!needs_review ; 1:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
V1 unsigned [L2a]
    0:statement:R7.unverified{} ; 0:returned:R5.review{}<failure_unverified>!needs_review ; 1:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
V1 unsigned [L2b]
    1:statement:R7.unverified{} ; 1:returned:R5.review{}<failure_unverified>!needs_review ; 0:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
V1 unsigned [L3]
    0:statement:R7.unverified{} ; 0:returned:R5.review{}<failure_unverified>!needs_review ; 0:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
V1 unsigned [L4]
    0:statement:R7.unverified{} ; 2:returned:R5.review{}<failure_unverified>!needs_review ; 1:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
V1 unsigned [L4]
    0:statement:R7.unverified{} ; 1:returned:R5.review{}<failure_unverified>!needs_review ; 2:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
V1 unsigned [L4]
    1:statement:R7.unverified{} ; 2:returned:R5.review{}<failure_unverified>!needs_review ; 0:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
V1 unsigned [L4]
    2:statement:R7.unverified{} ; 1:returned:R5.review{}<failure_unverified>!needs_review ; 0:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
V1 unsigned [L4]
    1:statement:R7.unverified{} ; 0:returned:R5.review{}<failure_unverified>!needs_review ; 2:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
V1 unsigned [L4]
    2:statement:R7.unverified{} ; 0:returned:R5.review{}<failure_unverified>!needs_review ; 1:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
V1 unsigned [L5]
    0:statement:R7.unverified{} ; 0:received:R9.ask{}<ask> ; | 0:returned:R5.review{}<failure_unverified>!needs_review  => SepRem=0 OctRem=10000
V1 unsigned [L6a]
    0:statement:R7.unverified{} ; | 0:returned:R5.review{}<failure_unverified>!needs_review ; | 0:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
V1 unsigned [L6b]
    0:statement:R7.unverified{} ; | 1:returned:R5.review{}<failure_unverified>!needs_review ; | 0:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
V1 unsigned [L6c]
    0:statement:R7.unverified{} ; | 0:returned:R5.review{}<failure_unverified>!needs_review ; | 1:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
V1 unsigned [L7n-a]
    0:returned:R5.review{}<failure_unverified>!needs_review ; 0:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
V1 unsigned [L7n-b]
    1:returned:R5.review{}<failure_unverified>!needs_review ; 0:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
V1 unsigned [L7n-c]
    0:returned:R5.review{}<failure_unverified>!needs_review ; 1:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
V1 unsigned [L7p-1a]
    0:past_due:R5.review{}<failure_unverified>!needs_review ; 1:returned:R5.review{}<failure_unverified>!needs_review ; 0:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
V1 unsigned [L7p-1b]
    1:past_due:R5.review{}<failure_unverified>!needs_review ; 0:returned:R5.review{}<failure_unverified>!needs_review ; 1:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
V1 unsigned [L7p-2a]
    0:past_due:R5.review{}<failure_unverified>!needs_review ; 0:returned:R5.review{}<failure_unverified>!needs_review ; 1:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
V1 unsigned [L7p-2b]
    1:past_due:R5.review{}<failure_unverified>!needs_review ; 1:returned:R5.review{}<failure_unverified>!needs_review ; 0:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
V1 unsigned [L7p-3]
    0:past_due:R5.review{}<failure_unverified>!needs_review ; 0:returned:R5.review{}<failure_unverified>!needs_review ; 0:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
V2 auto [L1a]
    0:statement:R7.statement{R:10-16 Rc:10-01} ; 1:returned:R6.same_email{R:10-16 Rc:10-01} ; 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V2 auto [L1b]
    1:statement:R7.statement{R:10-16 Rc:10-01} ; 0:returned:R6.same_email{R:10-16 Rc:10-01} ; 1:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V2 auto [L2a]
    0:statement:R7.statement{R:10-16 Rc:10-01} ; 0:returned:R6.same_email{R:10-16 Rc:10-01} ; 1:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V2 auto [L2b]
    1:statement:R7.statement{R:10-16 Rc:10-01} ; 1:returned:R6.same_email{R:10-16 Rc:10-01} ; 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V2 auto [L3]
    0:statement:R7.statement{R:10-16 Rc:10-01} ; 0:returned:R6.same_email{R:10-16 Rc:10-01} ; 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V2 auto [L4]
    0:statement:R7.statement{R:10-16 Rc:10-01} ; 2:returned:R6.same_email{R:10-16 Rc:10-01} ; 1:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V2 auto [L4]
    0:statement:R7.statement{R:10-16 Rc:10-01} ; 1:returned:R6.same_email{R:10-16 Rc:10-01} ; 2:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V2 auto [L4]
    1:statement:R7.statement{R:10-16 Rc:10-01} ; 2:returned:R6.same_email{R:10-16 Rc:10-01} ; 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V2 auto [L4]
    2:statement:R7.statement{R:10-16 Rc:10-01} ; 1:returned:R6.same_email{R:10-16 Rc:10-01} ; 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V2 auto [L4]
    1:statement:R7.statement{R:10-16 Rc:10-01} ; 0:returned:R6.same_email{R:10-16 Rc:10-01} ; 2:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V2 auto [L4]
    2:statement:R7.statement{R:10-16 Rc:10-01} ; 0:returned:R6.same_email{R:10-16 Rc:10-01} ; 1:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V2 auto [L5]
    0:statement:R7.statement{Rc:10-01} ; 0:received:R9.auto{Rc:10-01}<payment_row>!confirmed ; | 0:returned:R6.failed.reopen{}!reopened  => SepRem=0 OctRem=10000
V2 auto [L6a]
    0:statement:R7.statement{} ; | 0:returned:R6.same_email{R:10-16 Rc:10-01} ; | 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V2 auto [L6b]
    0:statement:R7.statement{} ; | 1:returned:R6.same_email{R:10-16 Rc:10-01} ; | 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V2 auto [L6c]
    0:statement:R7.statement{} ; | 0:returned:R6.same_email{R:10-16 Rc:10-01} ; | 1:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V2 auto [L7n-a]
    0:returned:R6.same_email{R:10-16 Rc:10-01} ; 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V2 auto [L7n-b]
    1:returned:R6.same_email{R:10-16 Rc:10-01} ; 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V2 auto [L7n-c]
    0:returned:R6.same_email{R:10-16 Rc:10-01} ; 1:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V2 auto [L7p-1a]
    0:past_due:R6.past_due.reopen{R:10-16 Rc:10-01}<past_due_after_payments>!reopened ; 1:returned:R6.open.alert{R:10-16 Rc:10-01}!failed ; 0:received:R9.ask{R:10-16 Rc:10-01}<two_cycles>  => SepRem=10000 OctRem=10000
V2 auto [L7p-1b]
    1:past_due:R6.past_due.reopen{R:10-16 Rc:10-01}<past_due_after_payments>!reopened ; 0:returned:R6.open.alert{R:10-16 Rc:10-01}!failed ; 1:received:R9.ask{R:10-16 Rc:10-01}<two_cycles>  => SepRem=10000 OctRem=10000
V2 auto [L7p-2a]
    0:past_due:R6.past_due.reopen{R:10-16 Rc:10-01}<past_due_after_payments>!reopened ; 0:returned:R6.open.alert{R:10-16 Rc:10-01}!failed ; 1:owner:R9.ask{R:10-16 Rc:10-01}<two_cycles>  => SepRem=10000 OctRem=10000
V2 auto [L7p-2b]
    1:past_due:R6.past_due.reopen{R:10-16 Rc:10-01}<past_due_after_payments>!reopened ; 1:returned:R6.open.alert{R:10-16 Rc:10-01}!failed ; 0:owner:R9.ask{R:10-16 Rc:10-01}<two_cycles>  => SepRem=10000 OctRem=10000
V2 auto [L7p-3]
    0:past_due:R6.past_due.reopen{R:10-16 Rc:10-01}<past_due_after_payments>!reopened ; 0:returned:R6.open.alert{R:10-16 Rc:10-01}!failed ; 0:received:R9.ask{R:10-16 Rc:10-01}<two_cycles>  => SepRem=10000 OctRem=10000
V2 generic [L1a]
    0:statement:R7.statement{R:10-16 Rc:10-01} ; 1:returned:R6.same_email{R:10-16 Rc:10-01} ; 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V2 generic [L1b]
    1:statement:R7.statement{R:10-16 Rc:10-01} ; 0:returned:R6.same_email{R:10-16 Rc:10-01} ; 1:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V2 generic [L2a]
    0:statement:R7.statement{R:10-16 Rc:10-01} ; 0:returned:R6.same_email{R:10-16 Rc:10-01} ; 1:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V2 generic [L2b]
    1:statement:R7.statement{R:10-16 Rc:10-01} ; 1:returned:R6.same_email{R:10-16 Rc:10-01} ; 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V2 generic [L3]
    0:statement:R7.statement{R:10-16 Rc:10-01} ; 0:returned:R6.same_email{R:10-16 Rc:10-01} ; 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V2 generic [L4]
    0:statement:R7.statement{R:10-16 Rc:10-01} ; 2:returned:R6.same_email{R:10-16 Rc:10-01} ; 1:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V2 generic [L4]
    0:statement:R7.statement{R:10-16 Rc:10-01} ; 1:returned:R6.same_email{R:10-16 Rc:10-01} ; 2:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V2 generic [L4]
    1:statement:R7.statement{R:10-16 Rc:10-01} ; 2:returned:R6.same_email{R:10-16 Rc:10-01} ; 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V2 generic [L4]
    2:statement:R7.statement{R:10-16 Rc:10-01} ; 1:returned:R6.same_email{R:10-16 Rc:10-01} ; 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V2 generic [L4]
    1:statement:R7.statement{R:10-16 Rc:10-01} ; 0:returned:R6.same_email{R:10-16 Rc:10-01} ; 2:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V2 generic [L4]
    2:statement:R7.statement{R:10-16 Rc:10-01} ; 0:returned:R6.same_email{R:10-16 Rc:10-01} ; 1:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V2 generic [L5]
    0:statement:R7.statement{Rc:10-01} ; 0:received:R9.ask{Rc:10-01}<ask> ; | 0:returned:R6.open.alert{R:10-16}!failed  => SepRem=0 OctRem=10000
V2 generic [L6a]
    0:statement:R7.statement{} ; | 0:returned:R6.same_email{R:10-16 Rc:10-01} ; | 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V2 generic [L6b]
    0:statement:R7.statement{} ; | 1:returned:R6.same_email{R:10-16 Rc:10-01} ; | 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V2 generic [L6c]
    0:statement:R7.statement{} ; | 0:returned:R6.same_email{R:10-16 Rc:10-01} ; | 1:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V2 generic [L7n-a]
    0:returned:R6.same_email{R:10-16 Rc:10-01} ; 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V2 generic [L7n-b]
    1:returned:R6.same_email{R:10-16 Rc:10-01} ; 0:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V2 generic [L7n-c]
    0:returned:R6.same_email{R:10-16 Rc:10-01} ; 1:received:R9.kept_as_evidence{R:10-16 Rc:10-01}  => SepRem=0 OctRem=10000
V2 generic [L7p-1a]
    0:past_due:R6.past_due.reopen{R:10-16 Rc:10-01}<past_due_after_payments>!reopened ; 1:returned:R6.open.alert{R:10-16 Rc:10-01}!failed ; 0:received:R9.ask{R:10-16 Rc:10-01}<two_cycles>  => SepRem=10000 OctRem=10000
V2 generic [L7p-1b]
    1:past_due:R6.past_due.reopen{R:10-16 Rc:10-01}<past_due_after_payments>!reopened ; 0:returned:R6.open.alert{R:10-16 Rc:10-01}!failed ; 1:received:R9.ask{R:10-16 Rc:10-01}<two_cycles>  => SepRem=10000 OctRem=10000
V2 generic [L7p-2a]
    0:past_due:R6.past_due.reopen{R:10-16 Rc:10-01}<past_due_after_payments>!reopened ; 0:returned:R6.open.alert{R:10-16 Rc:10-01}!failed ; 1:owner:R9.ask{R:10-16 Rc:10-01}<two_cycles>  => SepRem=10000 OctRem=10000
V2 generic [L7p-2b]
    1:past_due:R6.past_due.reopen{R:10-16 Rc:10-01}<past_due_after_payments>!reopened ; 1:returned:R6.open.alert{R:10-16 Rc:10-01}!failed ; 0:owner:R9.ask{R:10-16 Rc:10-01}<two_cycles>  => SepRem=10000 OctRem=10000
V2 generic [L7p-3]
    0:past_due:R6.past_due.reopen{R:10-16 Rc:10-01}<past_due_after_payments>!reopened ; 0:returned:R6.open.alert{R:10-16 Rc:10-01}!failed ; 0:received:R9.ask{R:10-16 Rc:10-01}<two_cycles>  => SepRem=10000 OctRem=10000
V2 unsigned [L1a]
    0:statement:R7.unverified{} ; 1:returned:R5.review{}<failure_unverified>!needs_review ; 0:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
V2 unsigned [L1b]
    1:statement:R7.unverified{} ; 0:returned:R5.review{}<failure_unverified>!needs_review ; 1:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
V2 unsigned [L2a]
    0:statement:R7.unverified{} ; 0:returned:R5.review{}<failure_unverified>!needs_review ; 1:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
V2 unsigned [L2b]
    1:statement:R7.unverified{} ; 1:returned:R5.review{}<failure_unverified>!needs_review ; 0:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
V2 unsigned [L3]
    0:statement:R7.unverified{} ; 0:returned:R5.review{}<failure_unverified>!needs_review ; 0:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
V2 unsigned [L4]
    0:statement:R7.unverified{} ; 2:returned:R5.review{}<failure_unverified>!needs_review ; 1:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
V2 unsigned [L4]
    0:statement:R7.unverified{} ; 1:returned:R5.review{}<failure_unverified>!needs_review ; 2:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
V2 unsigned [L4]
    1:statement:R7.unverified{} ; 2:returned:R5.review{}<failure_unverified>!needs_review ; 0:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
V2 unsigned [L4]
    2:statement:R7.unverified{} ; 1:returned:R5.review{}<failure_unverified>!needs_review ; 0:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
V2 unsigned [L4]
    1:statement:R7.unverified{} ; 0:returned:R5.review{}<failure_unverified>!needs_review ; 2:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
V2 unsigned [L4]
    2:statement:R7.unverified{} ; 0:returned:R5.review{}<failure_unverified>!needs_review ; 1:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
V2 unsigned [L5]
    0:statement:R7.unverified{} ; 0:received:R9.ask{}<ask> ; | 0:returned:R5.review{}<failure_unverified>!needs_review  => SepRem=0 OctRem=10000
V2 unsigned [L6a]
    0:statement:R7.unverified{} ; | 0:returned:R5.review{}<failure_unverified>!needs_review ; | 0:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
V2 unsigned [L6b]
    0:statement:R7.unverified{} ; | 1:returned:R5.review{}<failure_unverified>!needs_review ; | 0:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
V2 unsigned [L6c]
    0:statement:R7.unverified{} ; | 0:returned:R5.review{}<failure_unverified>!needs_review ; | 1:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
V2 unsigned [L7n-a]
    0:returned:R5.review{}<failure_unverified>!needs_review ; 0:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
V2 unsigned [L7n-b]
    1:returned:R5.review{}<failure_unverified>!needs_review ; 0:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
V2 unsigned [L7n-c]
    0:returned:R5.review{}<failure_unverified>!needs_review ; 1:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
V2 unsigned [L7p-1a]
    0:past_due:R5.review{}<failure_unverified>!needs_review ; 1:returned:R5.review{}<failure_unverified>!needs_review ; 0:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
V2 unsigned [L7p-1b]
    1:past_due:R5.review{}<failure_unverified>!needs_review ; 0:returned:R5.review{}<failure_unverified>!needs_review ; 1:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
V2 unsigned [L7p-2a]
    0:past_due:R5.review{}<failure_unverified>!needs_review ; 0:returned:R5.review{}<failure_unverified>!needs_review ; 1:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
V2 unsigned [L7p-2b]
    1:past_due:R5.review{}<failure_unverified>!needs_review ; 1:returned:R5.review{}<failure_unverified>!needs_review ; 0:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
V2 unsigned [L7p-3]
    0:past_due:R5.review{}<failure_unverified>!needs_review ; 0:returned:R5.review{}<failure_unverified>!needs_review ; 0:received:R9.ask{}<ask>  => SepRem=0 OctRem=10000
```

### comparison baa5d7c9

```
V0 auto [L1a]
    0:statement:R7.statement ; 1:returned:R6.failed.reopen!reopened ; 0:received:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V0 auto [L1b]
    1:statement:R7.statement ; 0:returned:R6.failed.reopen!reopened ; 1:received:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V0 auto [L2a]
    0:statement:R7.statement ; 0:returned:R6.failed.reopen!reopened ; 1:owner:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V0 auto [L2b]
    1:statement:R7.statement ; 1:returned:R6.failed.reopen!reopened ; 0:owner:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V0 auto [L3]
    0:statement:R7.statement ; 0:returned:R6.failed.reopen!reopened ; 0:received:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V0 auto [L4]
    0:statement:R7.statement ; 2:returned:R6.failed.reopen!reopened ; 1:owner:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V0 auto [L4]
    0:statement:R7.statement ; 1:returned:R6.failed.reopen!reopened ; 2:owner:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V0 auto [L4]
    1:statement:R7.statement ; 2:returned:R6.failed.reopen!reopened ; 0:owner:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V0 auto [L4]
    2:statement:R7.statement ; 1:returned:R6.failed.reopen!reopened ; 0:owner:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V0 auto [L4]
    1:statement:R7.statement ; 0:returned:R6.failed.reopen!reopened ; 2:owner:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V0 auto [L4]
    2:statement:R7.statement ; 0:returned:R6.failed.reopen!reopened ; 1:owner:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V0 auto [L5]
    0:statement:R7.statement ; 0:received:R9.auto<payment_row>!confirmed ; | 0:returned:R6.several<which_payment_failed>!needs_review  => SepRem=0 OctRem=0
V0 auto [L6a]
    0:statement:R7.statement ; | 0:returned:R6.failed.reopen!reopened ; | 0:received:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V0 auto [L6b]
    0:statement:R7.statement ; | 1:returned:R6.failed.reopen!reopened ; | 0:owner:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V0 auto [L6c]
    0:statement:R7.statement ; | 0:returned:R6.failed.reopen!reopened ; | 1:owner:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V0 auto [L7n-a]
    0:returned:R6.failed.reopen!reopened ; 0:received:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V0 auto [L7n-b]
    1:returned:R6.failed.reopen!reopened ; 0:owner:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V0 auto [L7n-c]
    0:returned:R6.failed.reopen!reopened ; 1:owner:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V0 auto [L7p-1a]
    0:past_due:R6.past_due.reopen<past_due_after_payments>!reopened ; 1:returned:R6.open.alert!failed ; 0:received:R9.ask<two_cycles>  => SepRem=15000 OctRem=10000
V0 auto [L7p-1b]
    1:past_due:R6.past_due.reopen<past_due_after_payments>!reopened ; 0:returned:R6.open.alert!failed ; 1:received:R9.ask<two_cycles>  => SepRem=15000 OctRem=10000
V0 auto [L7p-2a]
    0:past_due:R6.past_due.reopen<past_due_after_payments>!reopened ; 0:returned:R6.open.alert!failed ; 1:owner:R9.ask<two_cycles>  => SepRem=15000 OctRem=10000
V0 auto [L7p-2b]
    1:past_due:R6.past_due.reopen<past_due_after_payments>!reopened ; 1:returned:R6.open.alert!failed ; 0:owner:R9.ask<two_cycles>  => SepRem=15000 OctRem=10000
V0 auto [L7p-3]
    0:past_due:R6.past_due.reopen<past_due_after_payments>!reopened ; 0:returned:R6.open.alert!failed ; 0:received:R9.ask<two_cycles>  => SepRem=15000 OctRem=10000
V0 generic [L1a]
    0:statement:R7.statement ; 1:returned:R6.failed.reopen!reopened ; 0:received:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V0 generic [L1b]
    1:statement:R7.statement ; 0:returned:R6.failed.reopen!reopened ; 1:received:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V0 generic [L2a]
    0:statement:R7.statement ; 0:returned:R6.failed.reopen!reopened ; 1:owner:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V0 generic [L2b]
    1:statement:R7.statement ; 1:returned:R6.failed.reopen!reopened ; 0:owner:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V0 generic [L3]
    0:statement:R7.statement ; 0:returned:R6.failed.reopen!reopened ; 0:received:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V0 generic [L4]
    0:statement:R7.statement ; 2:returned:R6.failed.reopen!reopened ; 1:owner:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V0 generic [L4]
    0:statement:R7.statement ; 1:returned:R6.failed.reopen!reopened ; 2:owner:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V0 generic [L4]
    1:statement:R7.statement ; 2:returned:R6.failed.reopen!reopened ; 0:owner:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V0 generic [L4]
    2:statement:R7.statement ; 1:returned:R6.failed.reopen!reopened ; 0:owner:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V0 generic [L4]
    1:statement:R7.statement ; 0:returned:R6.failed.reopen!reopened ; 2:owner:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V0 generic [L4]
    2:statement:R7.statement ; 0:returned:R6.failed.reopen!reopened ; 1:owner:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V0 generic [L5]
    0:statement:R7.statement ; 0:received:R9.ask<ask> ; | 0:returned:R6.failed.reopen!reopened  => SepRem=10000 OctRem=10000
V0 generic [L6a]
    0:statement:R7.statement ; | 0:returned:R6.failed.reopen!reopened ; | 0:received:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V0 generic [L6b]
    0:statement:R7.statement ; | 1:returned:R6.failed.reopen!reopened ; | 0:owner:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V0 generic [L6c]
    0:statement:R7.statement ; | 0:returned:R6.failed.reopen!reopened ; | 1:owner:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V0 generic [L7n-a]
    0:returned:R6.failed.reopen!reopened ; 0:received:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V0 generic [L7n-b]
    1:returned:R6.failed.reopen!reopened ; 0:owner:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V0 generic [L7n-c]
    0:returned:R6.failed.reopen!reopened ; 1:owner:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V0 generic [L7p-1a]
    0:past_due:R6.past_due.reopen<past_due_after_payments>!reopened ; 1:returned:R6.open.alert!failed ; 0:received:R9.ask<two_cycles>  => SepRem=15000 OctRem=10000
V0 generic [L7p-1b]
    1:past_due:R6.past_due.reopen<past_due_after_payments>!reopened ; 0:returned:R6.open.alert!failed ; 1:received:R9.ask<two_cycles>  => SepRem=15000 OctRem=10000
V0 generic [L7p-2a]
    0:past_due:R6.past_due.reopen<past_due_after_payments>!reopened ; 0:returned:R6.open.alert!failed ; 1:owner:R9.ask<two_cycles>  => SepRem=15000 OctRem=10000
V0 generic [L7p-2b]
    1:past_due:R6.past_due.reopen<past_due_after_payments>!reopened ; 1:returned:R6.open.alert!failed ; 0:owner:R9.ask<two_cycles>  => SepRem=15000 OctRem=10000
V0 generic [L7p-3]
    0:past_due:R6.past_due.reopen<past_due_after_payments>!reopened ; 0:returned:R6.open.alert!failed ; 0:received:R9.ask<two_cycles>  => SepRem=15000 OctRem=10000
V0 unsigned [L1a]
    0:statement:R7.unverified ; 1:returned:R5.review<failure_unverified>!needs_review ; 0:received:R9.ask<early_payment>  => SepRem=0 OctRem=10000
V0 unsigned [L1b]
    1:statement:R7.unverified ; 0:returned:R5.review<failure_unverified>!needs_review ; 1:received:R9.ask<early_payment>  => SepRem=0 OctRem=10000
V0 unsigned [L2a]
    0:statement:R7.unverified ; 0:returned:R5.review<failure_unverified>!needs_review ; 1:received:R9.ask<early_payment>  => SepRem=0 OctRem=10000
V0 unsigned [L2b]
    1:statement:R7.unverified ; 1:returned:R5.review<failure_unverified>!needs_review ; 0:received:R9.ask<early_payment>  => SepRem=0 OctRem=10000
V0 unsigned [L3]
    0:statement:R7.unverified ; 0:returned:R5.review<failure_unverified>!needs_review ; 0:received:R9.ask<early_payment>  => SepRem=0 OctRem=10000
V0 unsigned [L4]
    0:statement:R7.unverified ; 2:returned:R5.review<failure_unverified>!needs_review ; 1:received:R9.ask<early_payment>  => SepRem=0 OctRem=10000
V0 unsigned [L4]
    0:statement:R7.unverified ; 1:returned:R5.review<failure_unverified>!needs_review ; 2:received:R9.ask<early_payment>  => SepRem=0 OctRem=10000
V0 unsigned [L4]
    1:statement:R7.unverified ; 2:returned:R5.review<failure_unverified>!needs_review ; 0:received:R9.ask<early_payment>  => SepRem=0 OctRem=10000
V0 unsigned [L4]
    2:statement:R7.unverified ; 1:returned:R5.review<failure_unverified>!needs_review ; 0:received:R9.ask<early_payment>  => SepRem=0 OctRem=10000
V0 unsigned [L4]
    1:statement:R7.unverified ; 0:returned:R5.review<failure_unverified>!needs_review ; 2:received:R9.ask<early_payment>  => SepRem=0 OctRem=10000
V0 unsigned [L4]
    2:statement:R7.unverified ; 0:returned:R5.review<failure_unverified>!needs_review ; 1:received:R9.ask<early_payment>  => SepRem=0 OctRem=10000
V0 unsigned [L5]
    0:statement:R7.unverified ; 0:received:R9.ask<early_payment> ; | 0:returned:R5.review<failure_unverified>!needs_review  => SepRem=0 OctRem=10000
V0 unsigned [L6a]
    0:statement:R7.unverified ; | 0:returned:R5.review<failure_unverified>!needs_review ; | 0:received:R9.ask<early_payment>  => SepRem=0 OctRem=10000
V0 unsigned [L6b]
    0:statement:R7.unverified ; | 1:returned:R5.review<failure_unverified>!needs_review ; | 0:received:R9.ask<early_payment>  => SepRem=0 OctRem=10000
V0 unsigned [L6c]
    0:statement:R7.unverified ; | 0:returned:R5.review<failure_unverified>!needs_review ; | 1:received:R9.ask<early_payment>  => SepRem=0 OctRem=10000
V0 unsigned [L7n-a]
    0:returned:R5.review<failure_unverified>!needs_review ; 0:received:R9.ask<early_payment>  => SepRem=0 OctRem=10000
V0 unsigned [L7n-b]
    1:returned:R5.review<failure_unverified>!needs_review ; 0:received:R9.ask<early_payment>  => SepRem=0 OctRem=10000
V0 unsigned [L7n-c]
    0:returned:R5.review<failure_unverified>!needs_review ; 1:received:R9.ask<early_payment>  => SepRem=0 OctRem=10000
V0 unsigned [L7p-1a]
    0:past_due:R5.review<failure_unverified>!needs_review ; 1:returned:R5.review<failure_unverified>!needs_review ; 0:received:R9.ask<early_payment>  => SepRem=0 OctRem=10000
V0 unsigned [L7p-1b]
    1:past_due:R5.review<failure_unverified>!needs_review ; 0:returned:R5.review<failure_unverified>!needs_review ; 1:received:R9.ask<early_payment>  => SepRem=0 OctRem=10000
V0 unsigned [L7p-2a]
    0:past_due:R5.review<failure_unverified>!needs_review ; 0:returned:R5.review<failure_unverified>!needs_review ; 1:received:R9.ask<early_payment>  => SepRem=0 OctRem=10000
V0 unsigned [L7p-2b]
    1:past_due:R5.review<failure_unverified>!needs_review ; 1:returned:R5.review<failure_unverified>!needs_review ; 0:received:R9.ask<early_payment>  => SepRem=0 OctRem=10000
V0 unsigned [L7p-3]
    0:past_due:R5.review<failure_unverified>!needs_review ; 0:returned:R5.review<failure_unverified>!needs_review ; 0:received:R9.ask<early_payment>  => SepRem=0 OctRem=10000
V1 auto [L1a]
    0:statement:R7.statement ; 1:returned:R6.open.alert!failed ; 0:received:R9.auto<payment_row>!confirmed  => SepRem=0 OctRem=0
V1 auto [L1b]
    1:statement:R7.statement ; 0:returned:R6.open.alert!failed ; 1:received:R9.auto<payment_row>!confirmed  => SepRem=0 OctRem=0
V1 auto [L2a]
    0:statement:R7.statement ; 0:returned:R6.open.alert!failed ; 1:received:R9.auto<payment_row>!confirmed  => SepRem=0 OctRem=0
V1 auto [L2b]
    1:statement:R7.statement ; 1:returned:R6.open.alert!failed ; 0:received:R9.auto<payment_row>!confirmed  => SepRem=0 OctRem=0
V1 auto [L3]
    0:statement:R7.statement ; 0:returned:R6.open.alert!failed ; 0:received:R9.auto<payment_row>!confirmed  => SepRem=0 OctRem=0
V1 auto [L4]
    0:statement:R7.statement ; 2:returned:R6.open.alert!failed ; 1:received:R9.auto<payment_row>!confirmed  => SepRem=0 OctRem=0
V1 auto [L4]
    0:statement:R7.statement ; 1:returned:R6.open.alert!failed ; 2:received:R9.auto<payment_row>!confirmed  => SepRem=0 OctRem=0
V1 auto [L4]
    1:statement:R7.statement ; 2:returned:R6.open.alert!failed ; 0:received:R9.auto<payment_row>!confirmed  => SepRem=0 OctRem=0
V1 auto [L4]
    2:statement:R7.statement ; 1:returned:R6.open.alert!failed ; 0:received:R9.auto<payment_row>!confirmed  => SepRem=0 OctRem=0
V1 auto [L4]
    1:statement:R7.statement ; 0:returned:R6.open.alert!failed ; 2:received:R9.auto<payment_row>!confirmed  => SepRem=0 OctRem=0
V1 auto [L4]
    2:statement:R7.statement ; 0:returned:R6.open.alert!failed ; 1:received:R9.auto<payment_row>!confirmed  => SepRem=0 OctRem=0
V1 auto [L5]
    0:statement:R7.statement ; 0:received:R9.auto<payment_row>!confirmed ; | 0:returned:R6.failed.reopen!reopened  => SepRem=0 OctRem=10000
V1 auto [L6a]
    0:statement:R7.statement ; | 0:returned:R6.open.alert!failed ; | 0:received:R9.auto<payment_row>!confirmed  => SepRem=0 OctRem=0
V1 auto [L6b]
    0:statement:R7.statement ; | 1:returned:R6.open.alert!failed ; | 0:received:R9.auto<payment_row>!confirmed  => SepRem=0 OctRem=0
V1 auto [L6c]
    0:statement:R7.statement ; | 0:returned:R6.open.alert!failed ; | 1:received:R9.auto<payment_row>!confirmed  => SepRem=0 OctRem=0
V1 auto [L7n-a]
    0:returned:R6.open.alert!failed ; 0:received:R9.auto<payment_row>!confirmed  => SepRem=0 OctRem=0
V1 auto [L7n-b]
    1:returned:R6.open.alert!failed ; 0:received:R9.auto<payment_row>!confirmed  => SepRem=0 OctRem=0
V1 auto [L7n-c]
    0:returned:R6.open.alert!failed ; 1:received:R9.auto<payment_row>!confirmed  => SepRem=0 OctRem=0
V1 auto [L7p-1a]
    0:past_due:R6.past_due.reopen<past_due_after_payments>!reopened ; 1:returned:R6.open.alert!failed ; 0:received:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V1 auto [L7p-1b]
    1:past_due:R6.past_due.reopen<past_due_after_payments>!reopened ; 0:returned:R6.open.alert!failed ; 1:received:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V1 auto [L7p-2a]
    0:past_due:R6.past_due.reopen<past_due_after_payments>!reopened ; 0:returned:R6.open.alert!failed ; 1:owner:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V1 auto [L7p-2b]
    1:past_due:R6.past_due.reopen<past_due_after_payments>!reopened ; 1:returned:R6.open.alert!failed ; 0:owner:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V1 auto [L7p-3]
    0:past_due:R6.past_due.reopen<past_due_after_payments>!reopened ; 0:returned:R6.open.alert!failed ; 0:received:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V1 generic [L1a]
    0:statement:R7.statement ; 1:returned:R6.open.alert!failed ; 0:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V1 generic [L1b]
    1:statement:R7.statement ; 0:returned:R6.open.alert!failed ; 1:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V1 generic [L2a]
    0:statement:R7.statement ; 0:returned:R6.open.alert!failed ; 1:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V1 generic [L2b]
    1:statement:R7.statement ; 1:returned:R6.open.alert!failed ; 0:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V1 generic [L3]
    0:statement:R7.statement ; 0:returned:R6.open.alert!failed ; 0:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V1 generic [L4]
    0:statement:R7.statement ; 2:returned:R6.open.alert!failed ; 1:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V1 generic [L4]
    0:statement:R7.statement ; 1:returned:R6.open.alert!failed ; 2:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V1 generic [L4]
    1:statement:R7.statement ; 2:returned:R6.open.alert!failed ; 0:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V1 generic [L4]
    2:statement:R7.statement ; 1:returned:R6.open.alert!failed ; 0:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V1 generic [L4]
    1:statement:R7.statement ; 0:returned:R6.open.alert!failed ; 2:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V1 generic [L4]
    2:statement:R7.statement ; 0:returned:R6.open.alert!failed ; 1:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V1 generic [L5]
    0:statement:R7.statement ; 0:received:R9.ask<ask> ; | 0:returned:R6.open.alert!failed  => SepRem=0 OctRem=10000
V1 generic [L6a]
    0:statement:R7.statement ; | 0:returned:R6.open.alert!failed ; | 0:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V1 generic [L6b]
    0:statement:R7.statement ; | 1:returned:R6.open.alert!failed ; | 0:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V1 generic [L6c]
    0:statement:R7.statement ; | 0:returned:R6.open.alert!failed ; | 1:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V1 generic [L7n-a]
    0:returned:R6.open.alert!failed ; 0:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V1 generic [L7n-b]
    1:returned:R6.open.alert!failed ; 0:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V1 generic [L7n-c]
    0:returned:R6.open.alert!failed ; 1:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V1 generic [L7p-1a]
    0:past_due:R6.past_due.reopen<past_due_after_payments>!reopened ; 1:returned:R6.open.alert!failed ; 0:received:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V1 generic [L7p-1b]
    1:past_due:R6.past_due.reopen<past_due_after_payments>!reopened ; 0:returned:R6.open.alert!failed ; 1:received:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V1 generic [L7p-2a]
    0:past_due:R6.past_due.reopen<past_due_after_payments>!reopened ; 0:returned:R6.open.alert!failed ; 1:owner:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V1 generic [L7p-2b]
    1:past_due:R6.past_due.reopen<past_due_after_payments>!reopened ; 1:returned:R6.open.alert!failed ; 0:owner:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V1 generic [L7p-3]
    0:past_due:R6.past_due.reopen<past_due_after_payments>!reopened ; 0:returned:R6.open.alert!failed ; 0:received:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V1 unsigned [L1a]
    0:statement:R7.unverified ; 1:returned:R5.review<failure_unverified>!needs_review ; 0:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V1 unsigned [L1b]
    1:statement:R7.unverified ; 0:returned:R5.review<failure_unverified>!needs_review ; 1:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V1 unsigned [L2a]
    0:statement:R7.unverified ; 0:returned:R5.review<failure_unverified>!needs_review ; 1:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V1 unsigned [L2b]
    1:statement:R7.unverified ; 1:returned:R5.review<failure_unverified>!needs_review ; 0:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V1 unsigned [L3]
    0:statement:R7.unverified ; 0:returned:R5.review<failure_unverified>!needs_review ; 0:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V1 unsigned [L4]
    0:statement:R7.unverified ; 2:returned:R5.review<failure_unverified>!needs_review ; 1:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V1 unsigned [L4]
    0:statement:R7.unverified ; 1:returned:R5.review<failure_unverified>!needs_review ; 2:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V1 unsigned [L4]
    1:statement:R7.unverified ; 2:returned:R5.review<failure_unverified>!needs_review ; 0:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V1 unsigned [L4]
    2:statement:R7.unverified ; 1:returned:R5.review<failure_unverified>!needs_review ; 0:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V1 unsigned [L4]
    1:statement:R7.unverified ; 0:returned:R5.review<failure_unverified>!needs_review ; 2:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V1 unsigned [L4]
    2:statement:R7.unverified ; 0:returned:R5.review<failure_unverified>!needs_review ; 1:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V1 unsigned [L5]
    0:statement:R7.unverified ; 0:received:R9.ask<ask> ; | 0:returned:R5.review<failure_unverified>!needs_review  => SepRem=0 OctRem=10000
V1 unsigned [L6a]
    0:statement:R7.unverified ; | 0:returned:R5.review<failure_unverified>!needs_review ; | 0:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V1 unsigned [L6b]
    0:statement:R7.unverified ; | 1:returned:R5.review<failure_unverified>!needs_review ; | 0:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V1 unsigned [L6c]
    0:statement:R7.unverified ; | 0:returned:R5.review<failure_unverified>!needs_review ; | 1:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V1 unsigned [L7n-a]
    0:returned:R5.review<failure_unverified>!needs_review ; 0:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V1 unsigned [L7n-b]
    1:returned:R5.review<failure_unverified>!needs_review ; 0:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V1 unsigned [L7n-c]
    0:returned:R5.review<failure_unverified>!needs_review ; 1:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V1 unsigned [L7p-1a]
    0:past_due:R5.review<failure_unverified>!needs_review ; 1:returned:R5.review<failure_unverified>!needs_review ; 0:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V1 unsigned [L7p-1b]
    1:past_due:R5.review<failure_unverified>!needs_review ; 0:returned:R5.review<failure_unverified>!needs_review ; 1:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V1 unsigned [L7p-2a]
    0:past_due:R5.review<failure_unverified>!needs_review ; 0:returned:R5.review<failure_unverified>!needs_review ; 1:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V1 unsigned [L7p-2b]
    1:past_due:R5.review<failure_unverified>!needs_review ; 1:returned:R5.review<failure_unverified>!needs_review ; 0:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V1 unsigned [L7p-3]
    0:past_due:R5.review<failure_unverified>!needs_review ; 0:returned:R5.review<failure_unverified>!needs_review ; 0:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V2 auto [L1a]
    0:statement:R7.statement ; 1:returned:R6.open.alert!failed ; 0:received:R9.auto<payment_row>!confirmed  => SepRem=0 OctRem=0
V2 auto [L1b]
    1:statement:R7.statement ; 0:returned:R6.open.alert!failed ; 1:received:R9.auto<payment_row>!confirmed  => SepRem=0 OctRem=0
V2 auto [L2a]
    0:statement:R7.statement ; 0:returned:R6.open.alert!failed ; 1:received:R9.auto<payment_row>!confirmed  => SepRem=0 OctRem=0
V2 auto [L2b]
    1:statement:R7.statement ; 1:returned:R6.open.alert!failed ; 0:received:R9.auto<payment_row>!confirmed  => SepRem=0 OctRem=0
V2 auto [L3]
    0:statement:R7.statement ; 0:returned:R6.open.alert!failed ; 0:received:R9.auto<payment_row>!confirmed  => SepRem=0 OctRem=0
V2 auto [L4]
    0:statement:R7.statement ; 2:returned:R6.open.alert!failed ; 1:received:R9.auto<payment_row>!confirmed  => SepRem=0 OctRem=0
V2 auto [L4]
    0:statement:R7.statement ; 1:returned:R6.open.alert!failed ; 2:received:R9.auto<payment_row>!confirmed  => SepRem=0 OctRem=0
V2 auto [L4]
    1:statement:R7.statement ; 2:returned:R6.open.alert!failed ; 0:received:R9.auto<payment_row>!confirmed  => SepRem=0 OctRem=0
V2 auto [L4]
    2:statement:R7.statement ; 1:returned:R6.open.alert!failed ; 0:received:R9.auto<payment_row>!confirmed  => SepRem=0 OctRem=0
V2 auto [L4]
    1:statement:R7.statement ; 0:returned:R6.open.alert!failed ; 2:received:R9.auto<payment_row>!confirmed  => SepRem=0 OctRem=0
V2 auto [L4]
    2:statement:R7.statement ; 0:returned:R6.open.alert!failed ; 1:received:R9.auto<payment_row>!confirmed  => SepRem=0 OctRem=0
V2 auto [L5]
    0:statement:R7.statement ; 0:received:R9.auto<payment_row>!confirmed ; | 0:returned:R6.failed.reopen!reopened  => SepRem=0 OctRem=10000
V2 auto [L6a]
    0:statement:R7.statement ; | 0:returned:R6.open.alert!failed ; | 0:received:R9.auto<payment_row>!confirmed  => SepRem=0 OctRem=0
V2 auto [L6b]
    0:statement:R7.statement ; | 1:returned:R6.open.alert!failed ; | 0:received:R9.auto<payment_row>!confirmed  => SepRem=0 OctRem=0
V2 auto [L6c]
    0:statement:R7.statement ; | 0:returned:R6.open.alert!failed ; | 1:received:R9.auto<payment_row>!confirmed  => SepRem=0 OctRem=0
V2 auto [L7n-a]
    0:returned:R6.open.alert!failed ; 0:received:R9.auto<payment_row>!confirmed  => SepRem=0 OctRem=0
V2 auto [L7n-b]
    1:returned:R6.open.alert!failed ; 0:received:R9.auto<payment_row>!confirmed  => SepRem=0 OctRem=0
V2 auto [L7n-c]
    0:returned:R6.open.alert!failed ; 1:received:R9.auto<payment_row>!confirmed  => SepRem=0 OctRem=0
V2 auto [L7p-1a]
    0:past_due:R6.past_due.reopen<past_due_after_payments>!reopened ; 1:returned:R6.open.alert!failed ; 0:received:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V2 auto [L7p-1b]
    1:past_due:R6.past_due.reopen<past_due_after_payments>!reopened ; 0:returned:R6.open.alert!failed ; 1:received:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V2 auto [L7p-2a]
    0:past_due:R6.past_due.reopen<past_due_after_payments>!reopened ; 0:returned:R6.open.alert!failed ; 1:owner:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V2 auto [L7p-2b]
    1:past_due:R6.past_due.reopen<past_due_after_payments>!reopened ; 1:returned:R6.open.alert!failed ; 0:owner:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V2 auto [L7p-3]
    0:past_due:R6.past_due.reopen<past_due_after_payments>!reopened ; 0:returned:R6.open.alert!failed ; 0:received:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V2 generic [L1a]
    0:statement:R7.statement ; 1:returned:R6.open.alert!failed ; 0:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V2 generic [L1b]
    1:statement:R7.statement ; 0:returned:R6.open.alert!failed ; 1:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V2 generic [L2a]
    0:statement:R7.statement ; 0:returned:R6.open.alert!failed ; 1:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V2 generic [L2b]
    1:statement:R7.statement ; 1:returned:R6.open.alert!failed ; 0:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V2 generic [L3]
    0:statement:R7.statement ; 0:returned:R6.open.alert!failed ; 0:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V2 generic [L4]
    0:statement:R7.statement ; 2:returned:R6.open.alert!failed ; 1:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V2 generic [L4]
    0:statement:R7.statement ; 1:returned:R6.open.alert!failed ; 2:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V2 generic [L4]
    1:statement:R7.statement ; 2:returned:R6.open.alert!failed ; 0:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V2 generic [L4]
    2:statement:R7.statement ; 1:returned:R6.open.alert!failed ; 0:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V2 generic [L4]
    1:statement:R7.statement ; 0:returned:R6.open.alert!failed ; 2:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V2 generic [L4]
    2:statement:R7.statement ; 0:returned:R6.open.alert!failed ; 1:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V2 generic [L5]
    0:statement:R7.statement ; 0:received:R9.ask<ask> ; | 0:returned:R6.open.alert!failed  => SepRem=0 OctRem=10000
V2 generic [L6a]
    0:statement:R7.statement ; | 0:returned:R6.open.alert!failed ; | 0:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V2 generic [L6b]
    0:statement:R7.statement ; | 1:returned:R6.open.alert!failed ; | 0:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V2 generic [L6c]
    0:statement:R7.statement ; | 0:returned:R6.open.alert!failed ; | 1:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V2 generic [L7n-a]
    0:returned:R6.open.alert!failed ; 0:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V2 generic [L7n-b]
    1:returned:R6.open.alert!failed ; 0:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V2 generic [L7n-c]
    0:returned:R6.open.alert!failed ; 1:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V2 generic [L7p-1a]
    0:past_due:R6.past_due.reopen<past_due_after_payments>!reopened ; 1:returned:R6.open.alert!failed ; 0:received:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V2 generic [L7p-1b]
    1:past_due:R6.past_due.reopen<past_due_after_payments>!reopened ; 0:returned:R6.open.alert!failed ; 1:received:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V2 generic [L7p-2a]
    0:past_due:R6.past_due.reopen<past_due_after_payments>!reopened ; 0:returned:R6.open.alert!failed ; 1:owner:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V2 generic [L7p-2b]
    1:past_due:R6.past_due.reopen<past_due_after_payments>!reopened ; 1:returned:R6.open.alert!failed ; 0:owner:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V2 generic [L7p-3]
    0:past_due:R6.past_due.reopen<past_due_after_payments>!reopened ; 0:returned:R6.open.alert!failed ; 0:received:R9.ask<two_cycles>  => SepRem=10000 OctRem=10000
V2 unsigned [L1a]
    0:statement:R7.unverified ; 1:returned:R5.review<failure_unverified>!needs_review ; 0:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V2 unsigned [L1b]
    1:statement:R7.unverified ; 0:returned:R5.review<failure_unverified>!needs_review ; 1:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V2 unsigned [L2a]
    0:statement:R7.unverified ; 0:returned:R5.review<failure_unverified>!needs_review ; 1:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V2 unsigned [L2b]
    1:statement:R7.unverified ; 1:returned:R5.review<failure_unverified>!needs_review ; 0:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V2 unsigned [L3]
    0:statement:R7.unverified ; 0:returned:R5.review<failure_unverified>!needs_review ; 0:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V2 unsigned [L4]
    0:statement:R7.unverified ; 2:returned:R5.review<failure_unverified>!needs_review ; 1:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V2 unsigned [L4]
    0:statement:R7.unverified ; 1:returned:R5.review<failure_unverified>!needs_review ; 2:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V2 unsigned [L4]
    1:statement:R7.unverified ; 2:returned:R5.review<failure_unverified>!needs_review ; 0:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V2 unsigned [L4]
    2:statement:R7.unverified ; 1:returned:R5.review<failure_unverified>!needs_review ; 0:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V2 unsigned [L4]
    1:statement:R7.unverified ; 0:returned:R5.review<failure_unverified>!needs_review ; 2:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V2 unsigned [L4]
    2:statement:R7.unverified ; 0:returned:R5.review<failure_unverified>!needs_review ; 1:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V2 unsigned [L5]
    0:statement:R7.unverified ; 0:received:R9.ask<ask> ; | 0:returned:R5.review<failure_unverified>!needs_review  => SepRem=0 OctRem=10000
V2 unsigned [L6a]
    0:statement:R7.unverified ; | 0:returned:R5.review<failure_unverified>!needs_review ; | 0:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V2 unsigned [L6b]
    0:statement:R7.unverified ; | 1:returned:R5.review<failure_unverified>!needs_review ; | 0:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V2 unsigned [L6c]
    0:statement:R7.unverified ; | 0:returned:R5.review<failure_unverified>!needs_review ; | 1:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V2 unsigned [L7n-a]
    0:returned:R5.review<failure_unverified>!needs_review ; 0:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V2 unsigned [L7n-b]
    1:returned:R5.review<failure_unverified>!needs_review ; 0:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V2 unsigned [L7n-c]
    0:returned:R5.review<failure_unverified>!needs_review ; 1:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V2 unsigned [L7p-1a]
    0:past_due:R5.review<failure_unverified>!needs_review ; 1:returned:R5.review<failure_unverified>!needs_review ; 0:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V2 unsigned [L7p-1b]
    1:past_due:R5.review<failure_unverified>!needs_review ; 0:returned:R5.review<failure_unverified>!needs_review ; 1:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V2 unsigned [L7p-2a]
    0:past_due:R5.review<failure_unverified>!needs_review ; 0:returned:R5.review<failure_unverified>!needs_review ; 1:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V2 unsigned [L7p-2b]
    1:past_due:R5.review<failure_unverified>!needs_review ; 1:returned:R5.review<failure_unverified>!needs_review ; 0:received:R9.ask<ask>  => SepRem=0 OctRem=10000
V2 unsigned [L7p-3]
    0:past_due:R5.review<failure_unverified>!needs_review ; 0:returned:R5.review<failure_unverified>!needs_review ; 0:received:R9.ask<ask>  => SepRem=0 OctRem=10000
```

## Appendix D: tests with two or more claims in one email (M09)

Shapes: `eN{…}` = event N; `+` = same interpretation; `|` = separate interpretations; `;;` = the block runs several shapes. "writes between" = an earlier claim of one call wrote changes. "asserts" is a text-pattern match on the block.

| test (file:line) | shapes | writes between | rules produced | asserts |
|---|---|---|---|---|
| decideCombined:175 [S-68] | e0{Sc | Sc} | no | 0:owner=R8.notice | rule writes |
| decideCombined:185 [S-68] | e0{Sc | Sc} | no | 0:owner=R8.notice | writes owed |
| decideCorrections:373 [S-35] | e0{Rc} / e1{R} | yes | 1:returned=R6.failed.reopen; 0:received=R9.auto<payment_row> | rule writes card alert owed |
| decideOwners:43 [S-06] | e0{Rc | Rc} | no | 0:owner=R9.ask<two_bills> | rule writes card alert |
| decideOwners:58 [S-06] | e0{Sc | Sc} | no | 0:owner=R8.notice | rule writes card |
| decideOwners:82 [S-18] | e0{Sc | Sc} | no | 0:scheduled=R8.pending | rule writes card alert |
| decideOwners:104  | e0{Sc | Sc} | no | 0:owner=R8.notice | rule writes card |
| decideOwners:117 [S-18] | e0{Rc | Rc} | no | 0:received=R9.same_payment | rule card alert |
| decideOwners:143 [S-19] | e0{Sc | Sc} | no | 0:owner=R8.notice | rule writes card |
| decideOwners:183 [S-37] | e0{Rc | Rc} | no | 0:received=R9.ask<ask> | rule writes card alert |
| decideOwners:200 [S-37] | e0{Rc | Rc} | no | 0:owner=R9.ask<two_bills> | rule writes card alert |
| decideOwners:225 [S-38] | e0{Rc | Sc} ;; e0{Sc | Rc} | no | 0:owner=R9.ask<two_bills> | rule writes card alert |
| decideStatements:243 [S-28] | e0{P+S} ;; e0{S+P} | yes | 0:statement=R7.statement; 0:past_due=R6.not_contradicted | rule writes card alert |
| decideStatements:257 [S-28] | e0{P+S} ;; e0{S+P} | yes | 0:statement=R7.statement; 0:past_due=R6.past_due.reopen<past_due_after_payments> | rule writes card alert |
| decideStatements:275 [S-32] | e0{P+S} ;; e0{S+P} | yes | 0:statement=R7.statement; 0:past_due=R6.past_due.reopen<past_due_after_payments> | rule writes card alert owed |
| reviewCycle1:110  | e0{S+Sc} ;; e0{Sc+S} | yes | 0:statement=R7.statement; 0:scheduled=R8.same_payment | writes owed |
| reviewCycle1:125 [SEQ-35] | e0{R+Rc} ;; e0{Rc+R} | yes | 0:returned=R6.failed.reopen; 0:received=R9.kept_as_evidence | writes owed |
| reviewCycle1:156  | e0{S+P} ;; e0{P+S} | yes | 0:statement=R7.statement; 0:past_due=R6.past_due.reopen<past_due_after_payments> | rule owed |
| reviewCycle1:172  | e0{X} / e1{Sc} | no | 0:cancelled=R6.open.alert; 1:scheduled=R8.pending | rule writes replay |
| reviewCycle1:187  | e0{Rc} / e1{Cr} | yes | 0:received=R9.auto<payment_row>; 1:credit=R4.credit.ask<refund_matches> | card |
| reviewCycle10:59  | e0{S+P} ;; e0{P+S} | yes | 0:statement=R7.statement; 0:past_due=R6.not_contradicted | rule owed |
| reviewCycle10:67  | e0{S+P} ;; e0{P+S} | yes | 0:statement=R7.statement; 0:past_due=R6.not_contradicted | owed |
| reviewCycle15:52  | e0{S+P} ;; e0{P+S} | no | 0:statement=R7.no_owner; 0:past_due=R6.past_due.reopen<past_due_after_payments> | rule owed |
| reviewCycle18:476 [C18-3a] | e0{Rc} / e1{Rc} | no | 0:received=R9.ask<another_payment_email>; 1:received=R9.ask<another_payment_email> | replay |
| reviewCycle18:541 [C18-3f] | e0{F+R} ;; e0{R+F} | yes | 0:failed=R6.failed.reopen; 0:returned=R6.already_ended |  |
| reviewCycle18:570 [C18-3h] | e0{Sc} / e1{X} / e2{Rc} | no | 1:cancelled=R6.same_email; 2:received=R9.ask<early_payment>; 0:scheduled=R8.notice | rule writes replay |
| reviewCycle18:585 [C18-3i] | e9{Rc} / e10{Rc} | no | 9:received=R9.ask<partial>; 10:received=R9.ask<partial> |  |
| reviewCycle18:596 [C18-3m] | e0{Rc} / e1{Rc} | no | 0:received=R9.ask<early_payment>; 1:received=R9.ask<early_payment> |  |
| reviewCycle18:604 [C18-3j] | e0{Rc} / e1{Rc} / e2{Rc} / e3{Rc} / e4{Rc} / e5{Rc} / e6{Rc} / e7{Rc} / e8{Rc} / e9{Rc} / e10{Rc} / e11{Rc} | no | 0:received=R9.ask<early_payment>; 1:received=R9.ask<early_payment>; 2:received=R9.ask<early_payment>; 3:received=R9.ask<early_payment>; 4:received=R9.ask<early_payment>; 5:received=R9.ask<early_payment>; 6:received=R9.ask<early_payment>; 7:received=R9.ask<early_payment>; 8:received=R9.ask<early_payment>; 9:received=R9.ask<early_payment>; 10:received=R9.ask<early_payment>; 11:received=R9.ask<early_payment> | rule replay |
| reviewCycle18:613 [C18-3k] | e0{Rc} / e1{Rc} | no | 0:received=R9.ask<another_payment_email>; 1:received=R9.ask<another_payment_email> | writes replay |
| reviewCycle18:737 [C18-8a] | e0{Rc+Rc} | no | throws | replay |
| reviewCycle18:749 [C18-8b] | e0{Rc} / e0{Rc} | no | throws |  |
| reviewCycle18:758 [C18-8c] | e0{Rc} / e1{Rc} ;; e0{Rc | Rc} | yes | 0:owner=R9.ask<two_bills> ;; 0:received=R9.auto<payment_row>; 1:received=R9.ask<another_payment_email> |  |
| reviewCycle18:884  | e0{Rc | Rc} | no | 0:owner=R9.ask<two_bills> | rule card owed |
| reviewCycle18:998  | e9{Rc} / e10{Rc} / e11{Rc} ;; e0{Rc} / e1{Rc} | yes | 0:received=R9.auto<payment_row>; 1:received=R9.ask<another_payment_email> ;; 9:received=R9.auto<payment_row>; 10:received=R9.ask<another_payment_email>; 11:received=R9.ask<another_payment_email> | rule writes replay |
| reviewCycle18:1012  | e0{R+F} ;; e0{F+R} | yes | 0:failed=R6.failed.reopen; 0:returned=R6.already_ended | owed |
| reviewCycle18:1027  | e0{Rc | Rc} | no | 0:owner=R9.ask<two_bills> |  |
| reviewCycle18:1049  | e0{Rc+Rc} ;; e7{Rc} / e7{Sc} ;; e0{Rc} / e1{Rc} ;; e0{Rc | Rc} (+1 shapes) | yes | 0:owner=R9.ask<two_bills> ;; 0:received=R9.auto<payment_row>; 1:received=R9.ask<another_payment_email> (+1 variants) | rule replay |
| reviewCycle18:1090 [C18-11a] | e0{S+Rc} ;; e0{Rc+S} ;; e0{S} / e1{Rc} | yes | 0:statement=R7.statement; 0:received=R9.ask<partial> ;; 0:statement=R7.statement; 0:received=R9.auto<payment_row> (+3 variants) | rule writes owed |
| reviewCycle18:1104  | e0{Rc} / e1{Sc | Sc} ;; e0{F} / e1{Sc | Sc+Cr} / e2{Rc} ;; e0{F} / e1{Sc | Cr+Sc} / e2{Rc} ;; e0{F} / e1{Sc+Cr | Sc} / e2{Rc} (+1 shapes) | yes | 0:failed=R6.failed.reopen; 2:received=R9.auto<payment_row>; 1:scheduled=R8.notice; 1:credit=R4.credit.ignore ;; 0:received=R9.auto<payment_row>; 1:scheduled=R8.notice | rule owed |
| reviewCycle18:1131  | e0{F+Cr | F+Cr} / e1{Sc} ;; e0{S+P | Sc} / e1{S} ;; e0{Rc} / e1{S+Rc | Sc} / e2{Rc} ;; e0{S} / e1{R+F | Sc} / e2{F} | yes | 0:failed=R6.date_unknown<which_payment_failed>; 1:scheduled=R8.notice; 0:credit=R4.earlier_sender ;; 0:received=R9.auto<payment_row>; 1:received=R9.ask<partial>; 2:received=R9.same_payment; 1:statement=R7.statement (+2 variants) |  |
| reviewCycle18:1141  | e0{F+Cr | F+Cr} / e1{Sc} ;; e0{Cr+F | F+Cr} / e1{Sc} ;; e0{F+Cr | Cr+F} / e1{Sc} ;; e0{Cr+F | Cr+F} / e1{Sc} (+12 shapes) | yes | 0:failed=R6.date_unknown<which_payment_failed>; 1:scheduled=R8.notice; 0:credit=R4.earlier_sender ;; 0:received=R9.auto<payment_row>; 1:received=R9.ask<partial>; 2:received=R9.same_payment; 1:statement=R7.statement (+2 variants) | rule writes owed |
| reviewCycle18:1344 [C18-11d] | e0{Rc | Rc} ;; e0{Rc+Rc} | no | 0:owner=R9.ask<two_bills> ;; throws | rule writes |
| reviewCycle18:1366 [C18-11f] | e0{S+Rc} | yes | 0:statement=R7.statement; 0:received=R9.auto<payment_row> | writes replay |
| reviewCycle18:1400  | e0{Rc | Rc | Rc} | no | 0:owner=R9.ask<two_bills> | writes card |
| reviewCycle18:1413  | e0{Rc} / e1{Sc} | no | 0:owner=R9.ask<two_cycles>; 1:owner=R8.notice |  |
| reviewCycle18:1457 [C18-3t] | e0{Rc} / e1{Sc} | yes | 0:received=R9.auto<payment_row>; 1:owner=R4.unbound |  |
| reviewCycle18:1522  | e0{Rc} / e1{Rc} / e2{Rc} / e3{Rc} / e4{Rc} / e5{Rc} / e6{Rc} / e7{Rc} / e8{Rc} / e9{Rc} / e10{Rc} / e11{Rc} | yes | 0:received=R9.auto<payment_row>; 1:received=R9.auto<payment_row>; 2:received=R9.auto<payment_row>; 3:received=R9.auto<payment_row>; 4:received=R9.auto<payment_row>; 5:received=R9.auto<payment_row>; 6:received=R9.auto<payment_row>; 7:received=R9.auto<payment_row>; 8:received=R9.auto<payment_row>; 9:received=R9.auto<payment_row>; 10:received=R9.auto<payment_row>; 11:received=R9.auto<payment_row> | rule owed |
| reviewCycle18:1727  | e0{Rc+R} ;; e0{R+Rc} ;; e0{Rc} / e1{R} | yes | 0:returned=R6.failed.reopen; 0:received=R9.ask<receipt_after_return> ;; 1:returned=R6.failed.reopen; 0:received=R9.ask<receipt_after_return> | rule writes alert owed |
| reviewCycle18:1750  | e0{Rc+R} ;; e0{R+Rc} ;; e0{Rc} / e1{R} | no | 0:returned=R6.same_email; 0:received=R9.kept_as_evidence ;; 1:returned=R6.same_email; 0:received=R9.kept_as_evidence | rule writes card alert owed |
| reviewCycle18:1764  | e0{Rc+R} / e1{} ;; e0{R+Rc} / e1{} | no | 0:returned=R6.same_email; 0:received=R9.kept_as_evidence | rule writes alert |
| reviewCycle18:1888  | e0{Cr | Cr} | no | 0:owner=R4.credit.ignore | rule writes card alert |
| reviewCycle18:1920  | e0{Rc | Rc} ;; e0{F | F} | no | 0:owner=R5.review<failure_unverified> ;; 0:owner=R6.several<which_payment_failed> (+1 variants) | card alert |
| reviewCycle18:2568  | e0{R+Rc} ;; e0{R} / e1{Rc} ;; e0{Rc} / e1{R} | no | 0:returned=R6.same_email; 0:received=R9.kept_as_evidence ;; 0:returned=R6.same_email; 1:received=R9.kept_as_evidence (+1 variants) | rule writes card alert |
| reviewCycle18:2774  | e0{Rc} / e1{Cr} | yes | 0:received=R9.auto<payment_row>; 1:credit=R4.credit.ask<refund_matches> | rule writes card alert owed |
| reviewCycle18:2833  | e0{Rc | Rc} | no | 0:owner=R9.ask<two_bills> | writes card |
| reviewCycle18:3063  | e0{R} / e1{Cr} | yes | 0:returned=R6.open.alert; 1:credit=R4.credit.ask<refund_matches> | writes |
| reviewCycle18:3439  | e0{Rc} / e1{R} ;; e0{R} / e1{Rc} | no | 0:returned=R6.same_email; 1:received=R9.kept_as_evidence ;; 1:returned=R6.same_email; 0:received=R9.kept_as_evidence |  |
| reviewCycle18:3494 [C18-10x] | e0{R} / e1{R} / e2{R} | yes | 0:returned=R6.failed.reopen; 1:returned=R6.open.alert; 2:returned=R6.open.alert ;; 0:returned=R6.open.alert; 1:returned=R6.failed.reopen; 2:returned=R6.open.alert (+1 variants) | owed |
| reviewCycle18:3796 [C18-10y] | e0{Rc} / e1{R} ;; e0{R} / e1{Rc} | no | 0:returned=R6.open.alert; 1:received=R9.ask<another_payment_email> ;; 0:returned=R6.open.alert; 1:received=R9.ask<partial> (+8 variants) | rule writes card owed |
| reviewCycle18:3884 [C18-10z] | e0{Rc} / e1{R} ;; e0{R} / e1{Rc} ;; e0{Rc+R} ;; e0{Rc} / e1{F} (+5 shapes) | no | 0:cancelled=R6.open.alert; 0:received=R9.auto<payment_row> ;; 0:cancelled=R6.open.alert; 1:received=R9.auto<payment_row> (+16 variants) | rule |
| reviewCycle18:3897 [C18-10z] | e0{Rc} / e1{R} ;; e0{R} / e1{Rc} ;; e0{Rc+R} | no | 0:returned=R6.open.alert; 0:received=R9.ask<receipt_after_return> ;; 0:returned=R6.open.alert; 1:received=R9.ask<receipt_after_return> (+1 variants) | rule writes card |
| reviewCycle18:3920  | e0{S+R+Rc} ;; e0{S} / e1{R} / e2{Rc} ;; e0{Rc} / e1{R} / e2{S} | yes | 0:statement=R7.statement; 0:returned=R6.same_email; 0:received=R9.kept_as_evidence ;; 0:statement=R7.statement; 1:returned=R6.same_email; 2:received=R9.kept_as_evidence (+1 variants) | rule |
| reviewCycle18:3931 [C18-10z] | e0{Rc} / e1{R} / e2{R} ;; e0{R} / e1{R} / e2{Rc} | no | 0:returned=R6.open.alert; 1:returned=R6.same_email; 2:received=R9.kept_as_evidence ;; 0:returned=R6.same_email; 1:returned=R6.same_email; 2:received=R9.kept_as_evidence (+2 variants) | rule |
| reviewCycle18:3966 [C18-10z2] | e0{Rc} / e1{R} ;; e0{R} / e1{Rc} | no | 0:returned=R6.open.alert; 1:received=R9.ask<another_payment_email> ;; 0:returned=R6.open.alert; 1:received=R9.ask<receipt_differs> (+6 variants) | rule card owed |
| reviewCycle18:3981 [C18-10z2] | e0{Rc} / e1{R} ;; e0{R} / e1{Rc} | no | 0:returned=R6.same_email; 1:received=R9.kept_as_evidence ;; 1:returned=R6.same_email; 0:received=R9.kept_as_evidence | rule owed |
| reviewCycle18:4013  | e0{Rc} / e1{R} ;; e0{R} / e1{Rc} ;; e0{Rc} / e1{R | R} ;; e0{R | R} / e1{Rc} (+1 shapes) | no | 0:owner=R4.unbound; 1:received=R9.auto<payment_row> ;; 0:owner=R6.no_owner; 1:received=R9.auto<payment_row> (+7 variants) | rule writes |
| reviewCycle18:4027  | e0{Rc} / e1{R} ;; e0{R} / e1{Rc} ;; e0{Rc} / e1{R | R} ;; e0{R | R} / e1{Rc} | no | 0:owner=R4.unbound; 1:received=R9.kept_as_evidence ;; 0:owner=R6.no_owner; 1:received=R9.kept_as_evidence (+6 variants) | rule |
| reviewCycle18:4046  | e0{Rc} / e1{R} ;; e0{R} / e1{Rc} ;; e0{Rc | Rc} ;; e0{Rc | Rc} / e1{R} (+1 shapes) | no | 0:owner=R9.ask<two_bills> ;; 0:received=R9.auto<payment_row> (+12 variants) | rule card |
| reviewCycle18:4058  | e0{Rc} / e1{R} ;; e0{R} / e1{Rc} ;; e0{Rc | Rc} / e1{R} ;; e0{R} / e1{Rc | Rc} | no | 0:returned=R6.same_email; 1:owner=R4.unbound ;; 0:returned=R6.same_email; 1:owner=R9.ask<two_bills> (+10 variants) | rule |
| reviewCycle18:4068  | e0{Rc} / e1{R} ;; e0{R} / e1{Rc} | no | 0:returned=R6.open.alert; 1:received=R9.ask<ask> ;; 0:returned=R6.open.alert; 1:received=R9.kept_as_evidence (+2 variants) | rule |
| reviewCycle18:4085  | e0{Rc} / e1{R} ;; e0{R} / e1{Rc} | no | 0:returned=R6.same_email; 1:received=R9.kept_as_evidence ;; 1:returned=R6.same_email; 0:received=R9.kept_as_evidence | rule |
| reviewCycle18:4092  | e0{Rc} / e1{R} ;; e0{R} / e1{Rc} | no | 0:returned=R5.review<failure_unverified>; 1:received=R9.ask<ask> ;; 1:returned=R5.review<failure_unverified>; 0:received=R9.ask<ask> | rule writes |
| reviewCycle18:4101  | e0{Rc} / e1{R} ;; e0{R} / e1{Rc} | no | 0:returned=R5.review<failure_unverified>; 1:received=R9.kept_as_evidence ;; 1:returned=R5.review<failure_unverified>; 0:received=R9.kept_as_evidence | rule |
| reviewCycle18:4113  | e0{Rc} / e1{R} ;; e0{R} / e1{Rc} ;; e0{Rc} / e1{R | R} ;; e0{R | R} / e1{Rc} (+1 shapes) | no | 0:returned=R6.failed.reopen ;; 0:returned=R6.open.alert (+4 variants) | rule |
| reviewCycle18:4126  | e0{Rc} / e1{R | R} ;; e0{Rc | Rc} / e1{R} | no | 1:owner=R6.several<which_payment_failed>; 0:received=R9.auto<payment_row> ;; 1:returned=R6.open.alert; 0:owner=R9.ask<two_bills> (+1 variants) | rule replay |
| reviewCycle18:4155  | e0{Rc} / e1{R} ;; e0{R} / e1{Rc} | yes | 0:returned=R6.failed.reopen; 1:received=R9.auto<payment_row> ;; 0:returned=R6.failed.reopen; 1:received=R9.kept_as_evidence (+6 variants) | rule card owed |
| reviewCycle18:4187  | e0{Rc} / e1{R} ;; e0{R} / e1{Rc} | no | 0:returned=R6.open.alert; 1:received=R9.kept_as_evidence ;; 0:returned=R6.open.alert; 1:received=R9.same_payment (+4 variants) | rule writes owed |
| reviewCycle18:4211  | e0{Rc} / e1{R} ;; e0{R} / e1{Rc} | yes | 0:returned=R6.failed.reopen; 1:received=R9.kept_as_evidence ;; 0:returned=R6.same_email; 1:received=R9.kept_as_evidence (+2 variants) | rule |
| reviewCycle18:4245  | e0{X | X} | no | 0:owner=R6.several<which_payment_failed> | rule writes |
| reviewCycle18:4263  | e0{Sc} / e1{X} ;; e0{X} / e1{Sc} ;; e0{Sc} / e1{X | X} ;; e0{X | X} / e1{Sc} | no | 0:cancelled=R5.review<failure_unverified>; 1:scheduled=R8.notice ;; 0:cancelled=R6.same_email; 1:scheduled=R8.notice (+4 variants) | rule writes |
| reviewCycle18:4271  | e0{Rc} / e1{Rc} / e2{R} ;; e0{R} / e1{Rc} / e2{Rc} ;; e0{Rc+R} / e1{Rc} ;; e0{Rc} / e1{Rc+R} (+1 shapes) | yes | 0:returned=R6.open.alert; 0:received=R9.ask<ask>; 1:received=R9.auto<payment_row> ;; 0:returned=R6.open.alert; 1:received=R9.ask<ask>; 2:received=R9.auto<payment_row> (+7 variants) | rule |
| reviewCycle18:4305  | e0{Rc} / e1{R} ;; e0{R} / e1{Rc} | no | 0:returned=R6.open.alert; 1:received=R9.ask<another_payment_email> ;; 0:returned=R6.open.alert; 1:received=R9.kept_as_evidence (+2 variants) | rule card |
| reviewCycle3:39  | e0{X} / e1{Sc} | no | 0:cancelled=R6.same_email; 1:scheduled=R8.notice |  |
| reviewCycle3:42  | e0{Sc+X} ;; e0{X+Sc} | no | 0:cancelled=R6.same_email; 0:scheduled=R8.notice |  |
| reviewCycle4:57  | e0{R+Sc} ;; e0{Sc+R} | yes | 0:returned=R6.failed.reopen; 0:scheduled=R8.pending | rule owed |
| reviewCycle4:81  | e0{Sc+R} ;; e0{R+Sc} | no | 0:returned=R6.same_email; 0:scheduled=R8.notice |  |
| reviewCycle4:93  | e0{X} / e1{Sc} | no | 0:cancelled=R6.same_email; 1:scheduled=R8.notice | replay |
| reviewCycle5:40  | e0{S+P} ;; e0{P+S} | yes | 0:statement=R7.statement; 0:past_due=R6.past_due.date_unknown<which_payment_failed> | rule writes owed |
| reviewCycle5:79  | e0{R+X} ;; e0{X+R} | yes | 0:returned=R6.failed.reopen; 0:cancelled=R6.already_ended | replay |
| reviewCycle6:39  | e0{S+P} ;; e0{P+S} | yes | 0:statement=R7.statement; 0:past_due=R6.open.alert | owed |
| reviewCycle6:58  | e0{S+P} ;; e0{P+S} | yes | 0:statement=R7.statement; 0:past_due=R6.past_due.date_unknown<which_payment_failed> | rule writes owed |
| reviewCycle6:140  | e0{S+Rc | S+Rc} ;; e0{Rc+S | S+Rc} ;; e0{S+Rc | Rc+S} ;; e0{Rc+S | Rc+S} | no | 0:owner=R9.ask<two_bills> | rule card |
| reviewCycle7:36  | e0{Rc+R} ;; e0{Rc} / e1{R} ;; e0{R+Rc} | no | 0:returned=R6.same_email; 0:received=R9.kept_as_evidence ;; 1:returned=R6.same_email; 0:received=R9.kept_as_evidence | writes owed |

Claim pairs that no test puts in one email, by division:

```
S+P: missing 2interp
S+F: missing 1interp,2interp
S+R: missing 2interp
S+X: missing 1interp,2interp,events
S+Cr: missing 1interp,2interp,events
P+P: missing 2interp,events
P+F: missing 1interp,2interp,events
P+R: missing 1interp,2interp,events
P+X: missing 1interp,2interp,events
P+Rc: missing 1interp,2interp,events
P+Sc: missing 1interp,events
P+Cr: missing 1interp,2interp,events
F+R: missing 2interp
F+X: missing 1interp,2interp,events
F+Rc: missing 2interp
F+Sc: missing 1interp
R+X: missing 2interp,events
R+Rc: missing 2interp
R+Sc: missing events
R+Cr: missing 1interp,2interp
X+X: missing events
X+Rc: missing 2interp
X+Sc: missing 2interp
X+Cr: missing 1interp,2interp,events
Rc+Cr: missing 1interp,2interp
Sc+Sc: missing events
Cr+Cr: missing events
```


## Appendix E: M14 runs, auto level, by state

Each line: `[verdicts: companions]` then per decision `eventKey rule owner/trust/relation <cards> !alerts {writes}`, then final `owed/remaining` per cycle. 1interp = same interpretation; 2interp = two interpretations; Rc@0 R@1 and R@0 Rc@1 = separate events. In `owner/trust/relation`, trust `~` means anything other than verified with an accepted signer; the verdicts are listed in the line's head.


### a owes100, return stored: false

```
[verified: alone]
    0:received R9.auto one/verified/new <payment_row{cyc=10-15,attempts=new,reason=auto,actions=undo|remove}> !payment_confirmed@10-15 {create_attempt(10000,2026-10-10,accepted), allocate(@self:0->2026-10-15,10000)}
    final 10-15: 10000/0 settled ; 11-15: 10000/10000
[verified: 1interp]
    0:returned R6.same_email one/verified/- ;; 0:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 10-15: 10000/10000 ; 11-15: 10000/10000
[verified: 2interp,2interp-both,same-binding-2x]
    0:owner R6.several several/verified/- <which_payment_failed{cyc=10-15,options=10-15,reason=which_payment,actions=didnt_go_through|reject}> !payment_needs_review@-
    final 10-15: 10000/10000 ; 11-15: 10000/10000
[verified: Rc@0 R@1]
    1:returned R6.same_email one/verified/- ;; 0:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 10-15: 10000/10000 ; 11-15: 10000/10000
[verified: R@0 Rc@1]
    0:returned R6.same_email one/verified/- ;; 1:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 10-15: 10000/10000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: alone]
    0:received R9.ask one/~/new <ask{cyc=10-15,unverified,reason=ask_unverified,actions=record|reject}>
    final 10-15: 10000/10000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: 1interp]
    0:returned R5.review one/~/- <failure_unverified{cyc=10-15,attempts=,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@10-15 ;; 0:received R9.kept_as_evidence one/~/failed_on_or_before
    final 10-15: 10000/10000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: 2interp,2interp-both,same-binding-2x]
    0:owner R5.review several/~/- <failure_unverified{cyc=10-15,options=10-15,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@-
    final 10-15: 10000/10000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: Rc@0 R@1]
    1:returned R5.review one/~/- <failure_unverified{cyc=10-15,attempts=,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@10-15 ;; 0:received R9.kept_as_evidence one/~/failed_on_or_before
    final 10-15: 10000/10000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: R@0 Rc@1]
    0:returned R5.review one/~/- <failure_unverified{cyc=10-15,attempts=,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@10-15 ;; 1:received R9.kept_as_evidence one/~/failed_on_or_before
    final 10-15: 10000/10000 ; 11-15: 10000/10000
[dup_header: alone]
    0:received R3.duplicated_header one/~/new
    final 10-15: 10000/10000 ; 11-15: 10000/10000
[dup_header: 1interp]
    0:returned R3.duplicated_header one/~/- ;; 0:received R3.duplicated_header one/~/failed_on_or_before
    final 10-15: 10000/10000 ; 11-15: 10000/10000
[dup_header: 2interp,2interp-both,same-binding-2x]
    0:owner R3.duplicated_header several/~/-
    final 10-15: 10000/10000 ; 11-15: 10000/10000
[dup_header: Rc@0 R@1]
    1:returned R3.duplicated_header one/~/- ;; 0:received R3.duplicated_header one/~/failed_on_or_before
    final 10-15: 10000/10000 ; 11-15: 10000/10000
[dup_header: R@0 Rc@1]
    0:returned R3.duplicated_header one/~/- ;; 1:received R3.duplicated_header one/~/failed_on_or_before
    final 10-15: 10000/10000 ; 11-15: 10000/10000
```

### a owes100, return stored: true

```
[verified: alone]
    0:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 10-15: 10000/10000 ; 11-15: 10000/10000
[verified: 1interp]
    0:returned R6.same_email one/verified/- ;; 0:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 10-15: 10000/10000 ; 11-15: 10000/10000
[verified: 2interp,2interp-both,same-binding-2x]
    0:owner R6.several several/verified/- <which_payment_failed{cyc=10-15,options=10-15,reason=which_payment,actions=didnt_go_through|reject}> !payment_needs_review@-
    final 10-15: 10000/10000 ; 11-15: 10000/10000
[verified: Rc@0 R@1]
    1:returned R6.same_email one/verified/- ;; 0:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 10-15: 10000/10000 ; 11-15: 10000/10000
[verified: R@0 Rc@1]
    0:returned R6.same_email one/verified/- ;; 1:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 10-15: 10000/10000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: alone]
    0:received R9.kept_as_evidence one/~/failed_on_or_before
    final 10-15: 10000/10000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: 1interp]
    0:returned R5.review one/~/- <failure_unverified{cyc=10-15,attempts=,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@10-15 ;; 0:received R9.kept_as_evidence one/~/failed_on_or_before
    final 10-15: 10000/10000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: 2interp,2interp-both,same-binding-2x]
    0:owner R5.review several/~/- <failure_unverified{cyc=10-15,options=10-15,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@-
    final 10-15: 10000/10000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: Rc@0 R@1]
    1:returned R5.review one/~/- <failure_unverified{cyc=10-15,attempts=,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@10-15 ;; 0:received R9.kept_as_evidence one/~/failed_on_or_before
    final 10-15: 10000/10000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: R@0 Rc@1]
    0:returned R5.review one/~/- <failure_unverified{cyc=10-15,attempts=,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@10-15 ;; 1:received R9.kept_as_evidence one/~/failed_on_or_before
    final 10-15: 10000/10000 ; 11-15: 10000/10000
[dup_header: alone]
    0:received R3.duplicated_header one/~/failed_on_or_before
    final 10-15: 10000/10000 ; 11-15: 10000/10000
[dup_header: 1interp]
    0:returned R3.duplicated_header one/~/- ;; 0:received R3.duplicated_header one/~/failed_on_or_before
    final 10-15: 10000/10000 ; 11-15: 10000/10000
[dup_header: 2interp,2interp-both,same-binding-2x]
    0:owner R3.duplicated_header several/~/-
    final 10-15: 10000/10000 ; 11-15: 10000/10000
[dup_header: Rc@0 R@1]
    1:returned R3.duplicated_header one/~/- ;; 0:received R3.duplicated_header one/~/failed_on_or_before
    final 10-15: 10000/10000 ; 11-15: 10000/10000
[dup_header: R@0 Rc@1]
    0:returned R3.duplicated_header one/~/- ;; 1:received R3.duplicated_header one/~/failed_on_or_before
    final 10-15: 10000/10000 ; 11-15: 10000/10000
```

### b owes200 email-accepted100, return stored: false

```
[verified: alone]
    0:received R9.ask one/verified/other_accepted <another_payment_email{cyc=10-15,attempts=att-1,reason=another_payment_email,actions=same_payment|separate_payment}>
    final 10-15: 20000/10000 ; 11-15: 10000/10000
[verified: 1interp]
    0:returned R6.open.alert one/verified/- !payment_failed@10-15 {set_status(att-1,failed,2026-10-20), reverse(al-1)} ;; 0:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 10-15: 20000/20000 ; 11-15: 10000/10000
[verified: 2interp,2interp-both,same-binding-2x]
    0:owner R6.several several/verified/- <which_payment_failed{cyc=10-15,options=10-15,reason=which_payment,actions=didnt_go_through|reject}> !payment_needs_review@-
    final 10-15: 20000/10000 ; 11-15: 10000/10000
[verified: Rc@0 R@1]
    1:returned R6.open.alert one/verified/- !payment_failed@10-15 {set_status(att-1,failed,2026-10-20), reverse(al-1)} ;; 0:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 10-15: 20000/20000 ; 11-15: 10000/10000
[verified: R@0 Rc@1]
    0:returned R6.open.alert one/verified/- !payment_failed@10-15 {set_status(att-1,failed,2026-10-20), reverse(al-1)} ;; 1:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 10-15: 20000/20000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: alone]
    0:received R9.ask one/~/other_accepted <another_payment_email{cyc=10-15,attempts=att-1,unverified,reason=another_payment_email,actions=same_payment|separate_payment}>
    final 10-15: 20000/10000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: 1interp]
    0:returned R5.review one/~/- <failure_unverified{cyc=10-15,attempts=att-1,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@10-15 ;; 0:received R9.kept_as_evidence one/~/failed_on_or_before
    final 10-15: 20000/10000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: 2interp,2interp-both,same-binding-2x]
    0:owner R5.review several/~/- <failure_unverified{cyc=10-15,options=10-15,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@-
    final 10-15: 20000/10000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: Rc@0 R@1]
    1:returned R5.review one/~/- <failure_unverified{cyc=10-15,attempts=att-1,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@10-15 ;; 0:received R9.kept_as_evidence one/~/failed_on_or_before
    final 10-15: 20000/10000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: R@0 Rc@1]
    0:returned R5.review one/~/- <failure_unverified{cyc=10-15,attempts=att-1,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@10-15 ;; 1:received R9.kept_as_evidence one/~/failed_on_or_before
    final 10-15: 20000/10000 ; 11-15: 10000/10000
[dup_header: alone]
    0:received R3.duplicated_header one/~/other_accepted
    final 10-15: 20000/10000 ; 11-15: 10000/10000
[dup_header: 1interp]
    0:returned R3.duplicated_header one/~/- ;; 0:received R3.duplicated_header one/~/failed_on_or_before
    final 10-15: 20000/10000 ; 11-15: 10000/10000
[dup_header: 2interp,2interp-both,same-binding-2x]
    0:owner R3.duplicated_header several/~/-
    final 10-15: 20000/10000 ; 11-15: 10000/10000
[dup_header: Rc@0 R@1]
    1:returned R3.duplicated_header one/~/- ;; 0:received R3.duplicated_header one/~/failed_on_or_before
    final 10-15: 20000/10000 ; 11-15: 10000/10000
[dup_header: R@0 Rc@1]
    0:returned R3.duplicated_header one/~/- ;; 1:received R3.duplicated_header one/~/failed_on_or_before
    final 10-15: 20000/10000 ; 11-15: 10000/10000
```

### b owes200 email-accepted100, return stored: true

```
[verified: alone]
    0:received R9.ask one/verified/new <partial{cyc=10-15,reason=partial,actions=record_partial|whole_bill}>
    final 10-15: 20000/20000 ; 11-15: 10000/10000
[verified: 1interp]
    0:returned R6.already_ended one/verified/- {attach(att-1)} ;; 0:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 10-15: 20000/20000 ; 11-15: 10000/10000
[verified: 2interp,2interp-both,same-binding-2x]
    0:owner R6.several several/verified/- <which_payment_failed{cyc=10-15,options=10-15,reason=which_payment,actions=didnt_go_through|reject}> !payment_needs_review@-
    final 10-15: 20000/20000 ; 11-15: 10000/10000
[verified: Rc@0 R@1]
    1:returned R6.already_ended one/verified/- {attach(att-1)} ;; 0:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 10-15: 20000/20000 ; 11-15: 10000/10000
[verified: R@0 Rc@1]
    0:returned R6.already_ended one/verified/- {attach(att-1)} ;; 1:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 10-15: 20000/20000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: alone]
    0:received R9.ask one/~/new <partial{cyc=10-15,unverified,reason=partial,actions=record_partial|whole_bill}>
    final 10-15: 20000/20000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: 1interp]
    0:returned R5.review one/~/- <failure_unverified{cyc=10-15,attempts=att-1,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@10-15 ;; 0:received R9.kept_as_evidence one/~/failed_on_or_before
    final 10-15: 20000/20000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: 2interp,2interp-both,same-binding-2x]
    0:owner R5.review several/~/- <failure_unverified{cyc=10-15,options=10-15,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@-
    final 10-15: 20000/20000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: Rc@0 R@1]
    1:returned R5.review one/~/- <failure_unverified{cyc=10-15,attempts=att-1,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@10-15 ;; 0:received R9.kept_as_evidence one/~/failed_on_or_before
    final 10-15: 20000/20000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: R@0 Rc@1]
    0:returned R5.review one/~/- <failure_unverified{cyc=10-15,attempts=att-1,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@10-15 ;; 1:received R9.kept_as_evidence one/~/failed_on_or_before
    final 10-15: 20000/20000 ; 11-15: 10000/10000
[dup_header: alone]
    0:received R3.duplicated_header one/~/new
    final 10-15: 20000/20000 ; 11-15: 10000/10000
[dup_header: 1interp]
    0:returned R3.duplicated_header one/~/- ;; 0:received R3.duplicated_header one/~/failed_on_or_before
    final 10-15: 20000/20000 ; 11-15: 10000/10000
[dup_header: 2interp,2interp-both,same-binding-2x]
    0:owner R3.duplicated_header several/~/-
    final 10-15: 20000/20000 ; 11-15: 10000/10000
[dup_header: Rc@0 R@1]
    1:returned R3.duplicated_header one/~/- ;; 0:received R3.duplicated_header one/~/failed_on_or_before
    final 10-15: 20000/20000 ; 11-15: 10000/10000
[dup_header: R@0 Rc@1]
    0:returned R3.duplicated_header one/~/- ;; 1:received R3.duplicated_header one/~/failed_on_or_before
    final 10-15: 20000/20000 ; 11-15: 10000/10000
```

### b2 owes200 host-entry100, return stored: false

```
[verified: alone]
    0:received R9.ask one/verified/user_payment_differs <receipt_differs{cyc=10-15,payments=p-1,reason=receipt_differs,actions=update_entry|separate_payment|reject}>
    final 10-15: 20000/10000 ; 11-15: 10000/10000
[verified: 1interp]
    0:returned R6.open.alert one/verified/- !payment_failed@10-15 {overlay(p-1,failed)} ;; 0:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 10-15: 20000/20000 ; 11-15: 10000/10000
[verified: 2interp,2interp-both,same-binding-2x]
    0:owner R6.several several/verified/- <which_payment_failed{cyc=10-15,options=10-15,reason=which_payment,actions=didnt_go_through|reject}> !payment_needs_review@-
    final 10-15: 20000/10000 ; 11-15: 10000/10000
[verified: Rc@0 R@1]
    1:returned R6.open.alert one/verified/- !payment_failed@10-15 {overlay(p-1,failed)} ;; 0:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 10-15: 20000/20000 ; 11-15: 10000/10000
[verified: R@0 Rc@1]
    0:returned R6.open.alert one/verified/- !payment_failed@10-15 {overlay(p-1,failed)} ;; 1:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 10-15: 20000/20000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired: alone]
    0:received R9.unverified_evidence one/~/user_payment_differs
    final 10-15: 20000/10000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: 1interp]
    0:returned R5.review one/~/- <failure_unverified{cyc=10-15,attempts=,payments=p-1,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@10-15 ;; 0:received R9.kept_as_evidence one/~/failed_on_or_before
    final 10-15: 20000/10000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: 2interp,2interp-both,same-binding-2x]
    0:owner R5.review several/~/- <failure_unverified{cyc=10-15,options=10-15,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@-
    final 10-15: 20000/10000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: Rc@0 R@1]
    1:returned R5.review one/~/- <failure_unverified{cyc=10-15,attempts=,payments=p-1,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@10-15 ;; 0:received R9.kept_as_evidence one/~/failed_on_or_before
    final 10-15: 20000/10000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: R@0 Rc@1]
    0:returned R5.review one/~/- <failure_unverified{cyc=10-15,attempts=,payments=p-1,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@10-15 ;; 1:received R9.kept_as_evidence one/~/failed_on_or_before
    final 10-15: 20000/10000 ; 11-15: 10000/10000
[failed: alone]
    0:received R9.ask one/~/user_payment_differs <receipt_differs{cyc=10-15,payments=p-1,unverified,reason=receipt_differs,actions=update_entry|separate_payment|reject}>
    final 10-15: 20000/10000 ; 11-15: 10000/10000
[dup_header: alone]
    0:received R3.duplicated_header one/~/user_payment_differs
    final 10-15: 20000/10000 ; 11-15: 10000/10000
[dup_header: 1interp]
    0:returned R3.duplicated_header one/~/- ;; 0:received R3.duplicated_header one/~/failed_on_or_before
    final 10-15: 20000/10000 ; 11-15: 10000/10000
[dup_header: 2interp,2interp-both,same-binding-2x]
    0:owner R3.duplicated_header several/~/-
    final 10-15: 20000/10000 ; 11-15: 10000/10000
[dup_header: Rc@0 R@1]
    1:returned R3.duplicated_header one/~/- ;; 0:received R3.duplicated_header one/~/failed_on_or_before
    final 10-15: 20000/10000 ; 11-15: 10000/10000
[dup_header: R@0 Rc@1]
    0:returned R3.duplicated_header one/~/- ;; 1:received R3.duplicated_header one/~/failed_on_or_before
    final 10-15: 20000/10000 ; 11-15: 10000/10000
```

### b2 owes200 host-entry100, return stored: true

```
[verified: alone]
    0:received R9.ask one/verified/new <partial{cyc=10-15,reason=partial,actions=record_partial|whole_bill}>
    final 10-15: 20000/20000 ; 11-15: 10000/10000
[verified: 1interp]
    0:returned R6.already_ended one/verified/- ;; 0:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 10-15: 20000/20000 ; 11-15: 10000/10000
[verified: 2interp,2interp-both,same-binding-2x]
    0:owner R6.several several/verified/- <which_payment_failed{cyc=10-15,options=10-15,reason=which_payment,actions=didnt_go_through|reject}> !payment_needs_review@-
    final 10-15: 20000/20000 ; 11-15: 10000/10000
[verified: Rc@0 R@1]
    1:returned R6.already_ended one/verified/- ;; 0:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 10-15: 20000/20000 ; 11-15: 10000/10000
[verified: R@0 Rc@1]
    0:returned R6.already_ended one/verified/- ;; 1:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 10-15: 20000/20000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: alone]
    0:received R9.ask one/~/new <partial{cyc=10-15,unverified,reason=partial,actions=record_partial|whole_bill}>
    final 10-15: 20000/20000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: 1interp]
    0:returned R5.review one/~/- <failure_unverified{cyc=10-15,attempts=,payments=p-1,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@10-15 ;; 0:received R9.kept_as_evidence one/~/failed_on_or_before
    final 10-15: 20000/20000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: 2interp,2interp-both,same-binding-2x]
    0:owner R5.review several/~/- <failure_unverified{cyc=10-15,options=10-15,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@-
    final 10-15: 20000/20000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: Rc@0 R@1]
    1:returned R5.review one/~/- <failure_unverified{cyc=10-15,attempts=,payments=p-1,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@10-15 ;; 0:received R9.kept_as_evidence one/~/failed_on_or_before
    final 10-15: 20000/20000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: R@0 Rc@1]
    0:returned R5.review one/~/- <failure_unverified{cyc=10-15,attempts=,payments=p-1,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@10-15 ;; 1:received R9.kept_as_evidence one/~/failed_on_or_before
    final 10-15: 20000/20000 ; 11-15: 10000/10000
[dup_header: alone]
    0:received R3.duplicated_header one/~/new
    final 10-15: 20000/20000 ; 11-15: 10000/10000
[dup_header: 1interp]
    0:returned R3.duplicated_header one/~/- ;; 0:received R3.duplicated_header one/~/failed_on_or_before
    final 10-15: 20000/20000 ; 11-15: 10000/10000
[dup_header: 2interp,2interp-both,same-binding-2x]
    0:owner R3.duplicated_header several/~/-
    final 10-15: 20000/20000 ; 11-15: 10000/10000
[dup_header: Rc@0 R@1]
    1:returned R3.duplicated_header one/~/- ;; 0:received R3.duplicated_header one/~/failed_on_or_before
    final 10-15: 20000/20000 ; 11-15: 10000/10000
[dup_header: R@0 Rc@1]
    0:returned R3.duplicated_header one/~/- ;; 1:received R3.duplicated_header one/~/failed_on_or_before
    final 10-15: 20000/20000 ; 11-15: 10000/10000
```

### c two-open, return stored: false

```
[verified: alone]
    0:owner R9.ask several/verified/new <two_cycles{cyc=09-15/10-15,options=09-15/10-15,reason=two_cycles,actions=pick|reject}>
    final 09-15: 10000/10000 ; 10-15: 10000/10000
[verified: 1interp]
    0:returned R6.same_email one/verified/- ;; 0:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 09-15: 10000/10000 ; 10-15: 10000/10000
[verified: 2interp,same-binding-2x]
    0:owner R6.several several/verified/- <which_payment_failed{cyc=09-15/10-15,options=09-15/10-15,reason=which_payment,actions=didnt_go_through|reject}> !payment_needs_review@-
    final 09-15: 10000/10000 ; 10-15: 10000/10000
[verified: 2interp-both]
    0:owner R6.several several/verified/- <which_payment_failed{cyc=09-15,options=09-15,reason=which_payment,actions=didnt_go_through|reject}> !payment_needs_review@-
    final 09-15: 10000/10000 ; 10-15: 10000/10000
[verified: Rc@0 R@1]
    1:returned R6.same_email one/verified/- ;; 0:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 09-15: 10000/10000 ; 10-15: 10000/10000
[verified: R@0 Rc@1]
    0:returned R6.same_email one/verified/- ;; 1:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 09-15: 10000/10000 ; 10-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: alone]
    0:owner R9.ask several/~/new <two_cycles{cyc=09-15/10-15,options=09-15/10-15,unverified,reason=two_cycles,actions=pick|reject}>
    final 09-15: 10000/10000 ; 10-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: 1interp]
    0:returned R5.review one/~/- <failure_unverified{cyc=09-15,attempts=,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@09-15 ;; 0:received R9.kept_as_evidence one/~/failed_on_or_before
    final 09-15: 10000/10000 ; 10-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: 2interp,same-binding-2x]
    0:owner R5.review several/~/- <failure_unverified{cyc=09-15/10-15,options=09-15/10-15,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@-
    final 09-15: 10000/10000 ; 10-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: 2interp-both]
    0:owner R5.review several/~/- <failure_unverified{cyc=09-15,options=09-15,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@-
    final 09-15: 10000/10000 ; 10-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: Rc@0 R@1]
    1:returned R5.review one/~/- <failure_unverified{cyc=09-15,attempts=,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@09-15 ;; 0:received R9.kept_as_evidence one/~/failed_on_or_before
    final 09-15: 10000/10000 ; 10-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: R@0 Rc@1]
    0:returned R5.review one/~/- <failure_unverified{cyc=09-15,attempts=,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@09-15 ;; 1:received R9.kept_as_evidence one/~/failed_on_or_before
    final 09-15: 10000/10000 ; 10-15: 10000/10000
[dup_header: alone]
    0:owner R3.duplicated_header several/~/new
    final 09-15: 10000/10000 ; 10-15: 10000/10000
[dup_header: 1interp]
    0:returned R3.duplicated_header one/~/- ;; 0:received R3.duplicated_header one/~/failed_on_or_before
    final 09-15: 10000/10000 ; 10-15: 10000/10000
[dup_header: 2interp,2interp-both,same-binding-2x]
    0:owner R3.duplicated_header several/~/-
    final 09-15: 10000/10000 ; 10-15: 10000/10000
[dup_header: Rc@0 R@1]
    1:returned R3.duplicated_header one/~/- ;; 0:received R3.duplicated_header one/~/failed_on_or_before
    final 09-15: 10000/10000 ; 10-15: 10000/10000
[dup_header: R@0 Rc@1]
    0:returned R3.duplicated_header one/~/- ;; 1:received R3.duplicated_header one/~/failed_on_or_before
    final 09-15: 10000/10000 ; 10-15: 10000/10000
```

### c two-open, return stored: true

```
[verified: alone]
    0:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 09-15: 10000/10000 ; 10-15: 10000/10000
[verified: 1interp]
    0:returned R6.same_email one/verified/- ;; 0:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 09-15: 10000/10000 ; 10-15: 10000/10000
[verified: 2interp,same-binding-2x]
    0:owner R6.several several/verified/- <which_payment_failed{cyc=09-15/10-15,options=09-15/10-15,reason=which_payment,actions=didnt_go_through|reject}> !payment_needs_review@-
    final 09-15: 10000/10000 ; 10-15: 10000/10000
[verified: 2interp-both]
    0:owner R6.several several/verified/- <which_payment_failed{cyc=09-15,options=09-15,reason=which_payment,actions=didnt_go_through|reject}> !payment_needs_review@-
    final 09-15: 10000/10000 ; 10-15: 10000/10000
[verified: Rc@0 R@1]
    1:returned R6.same_email one/verified/- ;; 0:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 09-15: 10000/10000 ; 10-15: 10000/10000
[verified: R@0 Rc@1]
    0:returned R6.same_email one/verified/- ;; 1:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 09-15: 10000/10000 ; 10-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: alone]
    0:received R9.kept_as_evidence one/~/failed_on_or_before
    final 09-15: 10000/10000 ; 10-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: 1interp]
    0:returned R5.review one/~/- <failure_unverified{cyc=09-15,attempts=,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@09-15 ;; 0:received R9.kept_as_evidence one/~/failed_on_or_before
    final 09-15: 10000/10000 ; 10-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: 2interp,same-binding-2x]
    0:owner R5.review several/~/- <failure_unverified{cyc=09-15/10-15,options=09-15/10-15,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@-
    final 09-15: 10000/10000 ; 10-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: 2interp-both]
    0:owner R5.review several/~/- <failure_unverified{cyc=09-15,options=09-15,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@-
    final 09-15: 10000/10000 ; 10-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: Rc@0 R@1]
    1:returned R5.review one/~/- <failure_unverified{cyc=09-15,attempts=,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@09-15 ;; 0:received R9.kept_as_evidence one/~/failed_on_or_before
    final 09-15: 10000/10000 ; 10-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: R@0 Rc@1]
    0:returned R5.review one/~/- <failure_unverified{cyc=09-15,attempts=,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@09-15 ;; 1:received R9.kept_as_evidence one/~/failed_on_or_before
    final 09-15: 10000/10000 ; 10-15: 10000/10000
[dup_header: alone]
    0:received R3.duplicated_header one/~/failed_on_or_before
    final 09-15: 10000/10000 ; 10-15: 10000/10000
[dup_header: 1interp]
    0:returned R3.duplicated_header one/~/- ;; 0:received R3.duplicated_header one/~/failed_on_or_before
    final 09-15: 10000/10000 ; 10-15: 10000/10000
[dup_header: 2interp,2interp-both,same-binding-2x]
    0:owner R3.duplicated_header several/~/-
    final 09-15: 10000/10000 ; 10-15: 10000/10000
[dup_header: Rc@0 R@1]
    1:returned R3.duplicated_header one/~/- ;; 0:received R3.duplicated_header one/~/failed_on_or_before
    final 09-15: 10000/10000 ; 10-15: 10000/10000
[dup_header: R@0 Rc@1]
    0:returned R3.duplicated_header one/~/- ;; 1:received R3.duplicated_header one/~/failed_on_or_before
    final 09-15: 10000/10000 ; 10-15: 10000/10000
```

### d early, return stored: false

```
[verified: alone]
    0:received R9.ask early/verified/new <early_payment{cyc=11-15,reason=early_payment,actions=record|reject}>
    final 11-15: 10000/10000 ; 12-15: 10000/10000
[verified: 1interp]
    0:returned R6.same_email one/verified/- ;; 0:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 11-15: 10000/10000 ; 12-15: 10000/10000
[verified: 2interp,2interp-both,same-binding-2x]
    0:owner R6.several several/verified/- <which_payment_failed{cyc=11-15,options=11-15,reason=which_payment,actions=didnt_go_through|reject}> !payment_needs_review@-
    final 11-15: 10000/10000 ; 12-15: 10000/10000
[verified: Rc@0 R@1]
    1:returned R6.same_email one/verified/- ;; 0:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 11-15: 10000/10000 ; 12-15: 10000/10000
[verified: R@0 Rc@1]
    0:returned R6.same_email one/verified/- ;; 1:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 11-15: 10000/10000 ; 12-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: alone]
    0:received R9.ask early/~/new <early_payment{cyc=11-15,unverified,reason=early_payment,actions=record|reject}>
    final 11-15: 10000/10000 ; 12-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: 1interp]
    0:returned R5.review one/~/- <failure_unverified{cyc=11-15,attempts=,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@11-15 ;; 0:received R9.kept_as_evidence one/~/failed_on_or_before
    final 11-15: 10000/10000 ; 12-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: 2interp,2interp-both,same-binding-2x]
    0:owner R5.review several/~/- <failure_unverified{cyc=11-15,options=11-15,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@-
    final 11-15: 10000/10000 ; 12-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: Rc@0 R@1]
    1:returned R5.review one/~/- <failure_unverified{cyc=11-15,attempts=,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@11-15 ;; 0:received R9.kept_as_evidence one/~/failed_on_or_before
    final 11-15: 10000/10000 ; 12-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: R@0 Rc@1]
    0:returned R5.review one/~/- <failure_unverified{cyc=11-15,attempts=,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@11-15 ;; 1:received R9.kept_as_evidence one/~/failed_on_or_before
    final 11-15: 10000/10000 ; 12-15: 10000/10000
[dup_header: alone]
    0:received R3.duplicated_header early/~/new
    final 11-15: 10000/10000 ; 12-15: 10000/10000
[dup_header: 1interp]
    0:returned R3.duplicated_header one/~/- ;; 0:received R3.duplicated_header one/~/failed_on_or_before
    final 11-15: 10000/10000 ; 12-15: 10000/10000
[dup_header: 2interp,2interp-both,same-binding-2x]
    0:owner R3.duplicated_header several/~/-
    final 11-15: 10000/10000 ; 12-15: 10000/10000
[dup_header: Rc@0 R@1]
    1:returned R3.duplicated_header one/~/- ;; 0:received R3.duplicated_header one/~/failed_on_or_before
    final 11-15: 10000/10000 ; 12-15: 10000/10000
[dup_header: R@0 Rc@1]
    0:returned R3.duplicated_header one/~/- ;; 1:received R3.duplicated_header one/~/failed_on_or_before
    final 11-15: 10000/10000 ; 12-15: 10000/10000
```

### d early, return stored: true

```
[verified: alone]
    0:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 11-15: 10000/10000 ; 12-15: 10000/10000
[verified: 1interp]
    0:returned R6.same_email one/verified/- ;; 0:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 11-15: 10000/10000 ; 12-15: 10000/10000
[verified: 2interp,2interp-both,same-binding-2x]
    0:owner R6.several several/verified/- <which_payment_failed{cyc=11-15,options=11-15,reason=which_payment,actions=didnt_go_through|reject}> !payment_needs_review@-
    final 11-15: 10000/10000 ; 12-15: 10000/10000
[verified: Rc@0 R@1]
    1:returned R6.same_email one/verified/- ;; 0:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 11-15: 10000/10000 ; 12-15: 10000/10000
[verified: R@0 Rc@1]
    0:returned R6.same_email one/verified/- ;; 1:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 11-15: 10000/10000 ; 12-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: alone]
    0:received R9.kept_as_evidence one/~/failed_on_or_before
    final 11-15: 10000/10000 ; 12-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: 1interp]
    0:returned R5.review one/~/- <failure_unverified{cyc=11-15,attempts=,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@11-15 ;; 0:received R9.kept_as_evidence one/~/failed_on_or_before
    final 11-15: 10000/10000 ; 12-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: 2interp,2interp-both,same-binding-2x]
    0:owner R5.review several/~/- <failure_unverified{cyc=11-15,options=11-15,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@-
    final 11-15: 10000/10000 ; 12-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: Rc@0 R@1]
    1:returned R5.review one/~/- <failure_unverified{cyc=11-15,attempts=,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@11-15 ;; 0:received R9.kept_as_evidence one/~/failed_on_or_before
    final 11-15: 10000/10000 ; 12-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: R@0 Rc@1]
    0:returned R5.review one/~/- <failure_unverified{cyc=11-15,attempts=,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@11-15 ;; 1:received R9.kept_as_evidence one/~/failed_on_or_before
    final 11-15: 10000/10000 ; 12-15: 10000/10000
[dup_header: alone]
    0:received R3.duplicated_header one/~/failed_on_or_before
    final 11-15: 10000/10000 ; 12-15: 10000/10000
[dup_header: 1interp]
    0:returned R3.duplicated_header one/~/- ;; 0:received R3.duplicated_header one/~/failed_on_or_before
    final 11-15: 10000/10000 ; 12-15: 10000/10000
[dup_header: 2interp,2interp-both,same-binding-2x]
    0:owner R3.duplicated_header several/~/-
    final 11-15: 10000/10000 ; 12-15: 10000/10000
[dup_header: Rc@0 R@1]
    1:returned R3.duplicated_header one/~/- ;; 0:received R3.duplicated_header one/~/failed_on_or_before
    final 11-15: 10000/10000 ; 12-15: 10000/10000
[dup_header: R@0 Rc@1]
    0:returned R3.duplicated_header one/~/- ;; 1:received R3.duplicated_header one/~/failed_on_or_before
    final 11-15: 10000/10000 ; 12-15: 10000/10000
```

### e-less owes150, return stored: false

```
[verified: alone]
    0:received R9.ask one/verified/new <partial{cyc=10-15,reason=partial,actions=record_partial|whole_bill}>
    final 10-15: 15000/15000 ; 11-15: 10000/10000
[verified: 1interp]
    0:returned R6.same_email one/verified/- ;; 0:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 10-15: 15000/15000 ; 11-15: 10000/10000
[verified: 2interp,2interp-both,same-binding-2x]
    0:owner R6.several several/verified/- <which_payment_failed{cyc=10-15,options=10-15,reason=which_payment,actions=didnt_go_through|reject}> !payment_needs_review@-
    final 10-15: 15000/15000 ; 11-15: 10000/10000
[verified: Rc@0 R@1]
    1:returned R6.same_email one/verified/- ;; 0:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 10-15: 15000/15000 ; 11-15: 10000/10000
[verified: R@0 Rc@1]
    0:returned R6.same_email one/verified/- ;; 1:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 10-15: 15000/15000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: alone]
    0:received R9.ask one/~/new <partial{cyc=10-15,unverified,reason=partial,actions=record_partial|whole_bill}>
    final 10-15: 15000/15000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: 1interp]
    0:returned R5.review one/~/- <failure_unverified{cyc=10-15,attempts=,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@10-15 ;; 0:received R9.kept_as_evidence one/~/failed_on_or_before
    final 10-15: 15000/15000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: 2interp,2interp-both,same-binding-2x]
    0:owner R5.review several/~/- <failure_unverified{cyc=10-15,options=10-15,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@-
    final 10-15: 15000/15000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: Rc@0 R@1]
    1:returned R5.review one/~/- <failure_unverified{cyc=10-15,attempts=,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@10-15 ;; 0:received R9.kept_as_evidence one/~/failed_on_or_before
    final 10-15: 15000/15000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: R@0 Rc@1]
    0:returned R5.review one/~/- <failure_unverified{cyc=10-15,attempts=,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@10-15 ;; 1:received R9.kept_as_evidence one/~/failed_on_or_before
    final 10-15: 15000/15000 ; 11-15: 10000/10000
[dup_header: alone]
    0:received R3.duplicated_header one/~/new
    final 10-15: 15000/15000 ; 11-15: 10000/10000
[dup_header: 1interp]
    0:returned R3.duplicated_header one/~/- ;; 0:received R3.duplicated_header one/~/failed_on_or_before
    final 10-15: 15000/15000 ; 11-15: 10000/10000
[dup_header: 2interp,2interp-both,same-binding-2x]
    0:owner R3.duplicated_header several/~/-
    final 10-15: 15000/15000 ; 11-15: 10000/10000
[dup_header: Rc@0 R@1]
    1:returned R3.duplicated_header one/~/- ;; 0:received R3.duplicated_header one/~/failed_on_or_before
    final 10-15: 15000/15000 ; 11-15: 10000/10000
[dup_header: R@0 Rc@1]
    0:returned R3.duplicated_header one/~/- ;; 1:received R3.duplicated_header one/~/failed_on_or_before
    final 10-15: 15000/15000 ; 11-15: 10000/10000
```

### e-less owes150, return stored: true

```
[verified: alone]
    0:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 10-15: 15000/15000 ; 11-15: 10000/10000
[verified: 1interp]
    0:returned R6.same_email one/verified/- ;; 0:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 10-15: 15000/15000 ; 11-15: 10000/10000
[verified: 2interp,2interp-both,same-binding-2x]
    0:owner R6.several several/verified/- <which_payment_failed{cyc=10-15,options=10-15,reason=which_payment,actions=didnt_go_through|reject}> !payment_needs_review@-
    final 10-15: 15000/15000 ; 11-15: 10000/10000
[verified: Rc@0 R@1]
    1:returned R6.same_email one/verified/- ;; 0:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 10-15: 15000/15000 ; 11-15: 10000/10000
[verified: R@0 Rc@1]
    0:returned R6.same_email one/verified/- ;; 1:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 10-15: 15000/15000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: alone]
    0:received R9.kept_as_evidence one/~/failed_on_or_before
    final 10-15: 15000/15000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: 1interp]
    0:returned R5.review one/~/- <failure_unverified{cyc=10-15,attempts=,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@10-15 ;; 0:received R9.kept_as_evidence one/~/failed_on_or_before
    final 10-15: 15000/15000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: 2interp,2interp-both,same-binding-2x]
    0:owner R5.review several/~/- <failure_unverified{cyc=10-15,options=10-15,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@-
    final 10-15: 15000/15000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: Rc@0 R@1]
    1:returned R5.review one/~/- <failure_unverified{cyc=10-15,attempts=,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@10-15 ;; 0:received R9.kept_as_evidence one/~/failed_on_or_before
    final 10-15: 15000/15000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: R@0 Rc@1]
    0:returned R5.review one/~/- <failure_unverified{cyc=10-15,attempts=,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@10-15 ;; 1:received R9.kept_as_evidence one/~/failed_on_or_before
    final 10-15: 15000/15000 ; 11-15: 10000/10000
[dup_header: alone]
    0:received R3.duplicated_header one/~/failed_on_or_before
    final 10-15: 15000/15000 ; 11-15: 10000/10000
[dup_header: 1interp]
    0:returned R3.duplicated_header one/~/- ;; 0:received R3.duplicated_header one/~/failed_on_or_before
    final 10-15: 15000/15000 ; 11-15: 10000/10000
[dup_header: 2interp,2interp-both,same-binding-2x]
    0:owner R3.duplicated_header several/~/-
    final 10-15: 15000/15000 ; 11-15: 10000/10000
[dup_header: Rc@0 R@1]
    1:returned R3.duplicated_header one/~/- ;; 0:received R3.duplicated_header one/~/failed_on_or_before
    final 10-15: 15000/15000 ; 11-15: 10000/10000
[dup_header: R@0 Rc@1]
    0:returned R3.duplicated_header one/~/- ;; 1:received R3.duplicated_header one/~/failed_on_or_before
    final 10-15: 15000/15000 ; 11-15: 10000/10000
```

### e-more owes60, return stored: false

```
[verified: alone]
    0:received R9.ask one/verified/new <ask{cyc=10-15,reason=ask,actions=record|reject}>
    final 10-15: 6000/6000 ; 11-15: 10000/10000
[verified: 1interp]
    0:returned R6.same_email one/verified/- ;; 0:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 10-15: 6000/6000 ; 11-15: 10000/10000
[verified: 2interp,2interp-both,same-binding-2x]
    0:owner R6.several several/verified/- <which_payment_failed{cyc=10-15,options=10-15,reason=which_payment,actions=didnt_go_through|reject}> !payment_needs_review@-
    final 10-15: 6000/6000 ; 11-15: 10000/10000
[verified: Rc@0 R@1]
    1:returned R6.same_email one/verified/- ;; 0:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 10-15: 6000/6000 ; 11-15: 10000/10000
[verified: R@0 Rc@1]
    0:returned R6.same_email one/verified/- ;; 1:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 10-15: 6000/6000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: alone]
    0:received R9.ask one/~/new <ask{cyc=10-15,unverified,reason=ask_unverified,actions=record|reject}>
    final 10-15: 6000/6000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: 1interp]
    0:returned R5.review one/~/- <failure_unverified{cyc=10-15,attempts=,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@10-15 ;; 0:received R9.kept_as_evidence one/~/failed_on_or_before
    final 10-15: 6000/6000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: 2interp,2interp-both,same-binding-2x]
    0:owner R5.review several/~/- <failure_unverified{cyc=10-15,options=10-15,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@-
    final 10-15: 6000/6000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: Rc@0 R@1]
    1:returned R5.review one/~/- <failure_unverified{cyc=10-15,attempts=,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@10-15 ;; 0:received R9.kept_as_evidence one/~/failed_on_or_before
    final 10-15: 6000/6000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: R@0 Rc@1]
    0:returned R5.review one/~/- <failure_unverified{cyc=10-15,attempts=,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@10-15 ;; 1:received R9.kept_as_evidence one/~/failed_on_or_before
    final 10-15: 6000/6000 ; 11-15: 10000/10000
[dup_header: alone]
    0:received R3.duplicated_header one/~/new
    final 10-15: 6000/6000 ; 11-15: 10000/10000
[dup_header: 1interp]
    0:returned R3.duplicated_header one/~/- ;; 0:received R3.duplicated_header one/~/failed_on_or_before
    final 10-15: 6000/6000 ; 11-15: 10000/10000
[dup_header: 2interp,2interp-both,same-binding-2x]
    0:owner R3.duplicated_header several/~/-
    final 10-15: 6000/6000 ; 11-15: 10000/10000
[dup_header: Rc@0 R@1]
    1:returned R3.duplicated_header one/~/- ;; 0:received R3.duplicated_header one/~/failed_on_or_before
    final 10-15: 6000/6000 ; 11-15: 10000/10000
[dup_header: R@0 Rc@1]
    0:returned R3.duplicated_header one/~/- ;; 1:received R3.duplicated_header one/~/failed_on_or_before
    final 10-15: 6000/6000 ; 11-15: 10000/10000
```

### e-more owes60, return stored: true

```
[verified: alone]
    0:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 10-15: 6000/6000 ; 11-15: 10000/10000
[verified: 1interp]
    0:returned R6.same_email one/verified/- ;; 0:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 10-15: 6000/6000 ; 11-15: 10000/10000
[verified: 2interp,2interp-both,same-binding-2x]
    0:owner R6.several several/verified/- <which_payment_failed{cyc=10-15,options=10-15,reason=which_payment,actions=didnt_go_through|reject}> !payment_needs_review@-
    final 10-15: 6000/6000 ; 11-15: 10000/10000
[verified: Rc@0 R@1]
    1:returned R6.same_email one/verified/- ;; 0:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 10-15: 6000/6000 ; 11-15: 10000/10000
[verified: R@0 Rc@1]
    0:returned R6.same_email one/verified/- ;; 1:received R9.kept_as_evidence one/verified/failed_on_or_before
    final 10-15: 6000/6000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: alone]
    0:received R9.kept_as_evidence one/~/failed_on_or_before
    final 10-15: 6000/6000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: 1interp]
    0:returned R5.review one/~/- <failure_unverified{cyc=10-15,attempts=,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@10-15 ;; 0:received R9.kept_as_evidence one/~/failed_on_or_before
    final 10-15: 6000/6000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: 2interp,2interp-both,same-binding-2x]
    0:owner R5.review several/~/- <failure_unverified{cyc=10-15,options=10-15,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@-
    final 10-15: 6000/6000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: Rc@0 R@1]
    1:returned R5.review one/~/- <failure_unverified{cyc=10-15,attempts=,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@10-15 ;; 0:received R9.kept_as_evidence one/~/failed_on_or_before
    final 10-15: 6000/6000 ; 11-15: 10000/10000
[unaccepted_signer/unsigned/not_qualifying/key_unavailable/key_retired/failed: R@0 Rc@1]
    0:returned R5.review one/~/- <failure_unverified{cyc=10-15,attempts=,unverified,reason=failure_unverified,actions=didnt_go_through|did_pay}> !payment_needs_review@10-15 ;; 1:received R9.kept_as_evidence one/~/failed_on_or_before
    final 10-15: 6000/6000 ; 11-15: 10000/10000
[dup_header: alone]
    0:received R3.duplicated_header one/~/failed_on_or_before
    final 10-15: 6000/6000 ; 11-15: 10000/10000
[dup_header: 1interp]
    0:returned R3.duplicated_header one/~/- ;; 0:received R3.duplicated_header one/~/failed_on_or_before
    final 10-15: 6000/6000 ; 11-15: 10000/10000
[dup_header: 2interp,2interp-both,same-binding-2x]
    0:owner R3.duplicated_header several/~/-
    final 10-15: 6000/6000 ; 11-15: 10000/10000
[dup_header: Rc@0 R@1]
    1:returned R3.duplicated_header one/~/- ;; 0:received R3.duplicated_header one/~/failed_on_or_before
    final 10-15: 6000/6000 ; 11-15: 10000/10000
[dup_header: R@0 Rc@1]
    0:returned R3.duplicated_header one/~/- ;; 1:received R3.duplicated_header one/~/failed_on_or_before
    final 10-15: 6000/6000 ; 11-15: 10000/10000
```

## Appendix F: tests where a receipt ends in a question (M16)

Columns: test; card kinds produced; trust (va verified+accepted, vu verified+unaccepted, uv unverified); other claims in the email (0 none; a prime = another event); stored state (E host payment entries anywhere on the bill, A accepted, S scheduled, F failed, X cancelled, W withdrawn attempt, repfail stored reported failure, - none); card kind the block names; answer applied. ✱ = no test in the block failed when every R9.ask card kind was renamed. Cards map to M14 states: two_cycles = c, early_payment = d, another_payment_email = b, receipt_differs = b2, partial = e-less, ask = a / e-more.

| test | cards | trust | with | state | asserted card | answer |
|---|---|---|---|---|---|---|
| decideOutcomes:48 | ask | va | 0 | E | ask |  |
| decideOutcomes:58 | ask | va | 0 | E | ask |  |
| decideOutcomes:68 | ask | va | 0 | E | ask |  |
| decideOutcomes:79 ✱ | ask | va | 0 | E | - |  |
| decideOutcomes:127 | ask | va | 0 | E | ask |  |
| decideOutcomes:143 | ask | va | 0 | E | ask |  |
| decideOutcomes:159 | partial | va | 0 | E | partial |  |
| decideOutcomes:204 | card_below_balance | va | 0 | E | card_below_balance |  |
| decideOutcomes:217 | partial | va | 0 | E | partial |  |
| decideOutcomes:245 | two_cycles | va | 0 | E | two_cycles |  |
| decideOutcomes:317 | ask | va | 0 | E | ask |  |
| decideOutcomes:357 | ask | va | 0 | E | ask |  |
| decideOutcomes:390 | partial | va | 0 | E | partial |  |
| decideOutcomes:402 | ask | va | 0 | E | ask |  |
| decideOutcomes:461 | early_payment | va | 0 | E | early_payment |  |
| decideOutcomes:570 | another_payment_email | va | 0 | AE | another_payment_email |  |
| decideOutcomes:609 | another_payment_email | va | 0 | AE | another_payment_email |  |
| decideOutcomes:643 | receipt_differs | va | 0 | E | receipt_differs |  |
| decideOutcomes:656 | receipt_differs | va | 0 | E | receipt_differs |  |
| decideOutcomes:720 | receipt_after_return | va | 0 | EF | receipt_after_return |  |
| decideOwners:43 | two_bills | va | 0 | E | two_bills |  |
| decideOwners:183 | ask | vu | 0 | E | ask |  |
| decideOwners:200 | two_bills | vu | 0 | E | two_bills |  |
| decideOwners:225 | two_bills | va | Sc | E | two_bills |  |
| matching:84 | ask | va | 0 | -, E | ask |  |
| matching:155 | ask | va | 0 | E | ask |  |
| matching:163 | ask | va | 0 | E | ask |  |
| matching:184 | ask | va | 0 | E | ask |  |
| matching:190 | partial | va | 0 | E | partial |  |
| matching:196 | partial | va | 0 | E | partial |  |
| matching:202 | ask | va | 0 | E | ask |  |
| matching:212 | another_payment_email | va | 0 | AE | another_payment_email |  |
| matching:220 | another_payment_email | va | 0 | AE | another_payment_email |  |
| matching:226 | receipt_differs | va | 0 | AE | receipt_differs |  |
| matching:263 | card_below_balance | va | 0 | E | card_below_balance |  |
| matching:269 | partial | va | 0 | E | partial |  |
| matching:275 | card_below_balance | va | 0 | E | card_below_balance |  |
| matching:281 | ask | va | 0 | E | ask |  |
| rc1:44 ✱ | another_payment_email | va | 0 | S | - |  |
| rc1:47 ✱ | another_payment_email | va | 0 | S | - |  |
| rc1:50 ✱ | another_payment_email | va | 0 | S | - |  |
| rc1:53 ✱ | another_payment_email | va | 0 | S | - |  |
| rc1:56 ✱ | another_payment_email | va | 0 | S | - |  |
| rc1:95 | receipt_after_return | va | 0 | E | receipt_after_return |  |
| rc11:47 ✱ | two_cycles | va | 0 | S | - |  |
| rc12:38 ✱ | receipt_differs | va | 0 | ES | - |  |
| rc12:49 ✱ | two_cycles | va | 0 | S | - |  |
| rc14:61 ✱ | receipt_differs | va | 0 | ES | - |  |
| rc14:74 ✱ | another_payment_email | va | 0 | S | - |  |
| rc14:100 ✱ | partial | va | 0 | - | - |  |
| rc15:87 ✱ | another_payment_email | va | 0 | E | - |  |
| rc16:91 ✱ | another_payment_email | va | 0 | E | - |  |
| rc16:105 ✱ | another_payment_email | va | 0 | E | - |  |
| rc17:86 ✱ | another_payment_email | va | 0 | E | - |  |
| rc17:93 ✱ | another_payment_email | va | 0 | E | - |  |
| rc17:141 ✱ | receipt_differs | va | 0 | E | - |  |
| rc18:476 ✱ | another_payment_email | va | 0 | A | - |  |
| rc18:489 ✱ | partial | va | 0 | - | - |  |
| rc18:559 ✱ | ask | va | 0 | - | - |  |
| rc18:570 ✱ | early_payment | va | Sc'+X' | - | - |  |
| rc18:585 ✱ | partial | va | 0 | - | - |  |
| rc18:596 ✱ | early_payment | va | 0 | - | - |  |
| rc18:604 ✱ | early_payment | va | 0 | - | - |  |
| rc18:613 ✱ | another_payment_email | va | 0 | A | - |  |
| rc18:635 ✱ | ask | va | 0 | - | - |  |
| rc18:652 ✱ | ask | va | 0 | - | - |  |
| rc18:758 ✱ | another_payment_email, two_bills | va | 0 | - | - |  |
| rc18:884 ✱ | ask, two_bills | va | 0 | - | - |  |
| rc18:998 ✱ | another_payment_email | va | 0 | - | - |  |
| rc18:1027 ✱ | two_bills | va | 0 | - | - |  |
| rc18:1049 ✱ | another_payment_email, two_bills | va | 0 | - | - |  |
| rc18:1090 ✱ | ask, partial | va | S, S' | - | - |  |
| rc18:1131 ✱ | partial | va | S+Sc | A | - |  |
| rc18:1141 ✱ | partial | va | S+Sc | A | - |  |
| rc18:1344 ✱ | two_bills, two_cycles | va | 0 | - | ask |  |
| rc18:1400 ✱ | two_bills | va | 0 | - | - |  |
| rc18:1413 ✱ | two_cycles | vu | Sc' | repfail | - |  |
| rc18:1628 | another_payment_email | va | 0 | AW | - |  |
| rc18:1631 | another_payment_email | va | 0 | A | - |  |
| rc18:1634 | another_payment_email | va | 0 | AW | - |  |
| rc18:1638 | another_payment_email | va | 0 | EW | - |  |
| rc18:1643 | receipt_after_return | va | 0 | FW | receipt_after_return |  |
| rc18:1649 | another_payment_email | va | 0 | FW | - |  |
| rc18:1652 | another_payment_email | va | 0 | AFW | - |  |
| rc18:1658 | another_payment_email | va | 0 | A | - |  |
| rc18:1661 | another_payment_email | va | 0 | A | - |  |
| rc18:1684 | ask | va | 0 | AW | ask |  |
| rc18:1709 | receipt_after_return | va | 0 | repfail | - |  |
| rc18:1717 | receipt_after_return | va | 0 | FX | - |  |
| rc18:1723 | receipt_after_return | va | 0 | Frepfail | - |  |
| rc18:1727 | receipt_after_return | va | R, R' | A | - |  |
| rc18:1786 | receipt_after_return | va | 0 | Frepfail | - |  |
| rc18:1810 | receipt_after_return | va | 0 | FX | - |  |
| rc18:1920 | two_bills | va | 0 | - | two_bills |  |
| rc18:1933 | another_payment_email | va | 0 | A | - |  |
| rc18:1937 | another_payment_email | va | 0 | E | - |  |
| rc18:1956 | two_cycles | va | 0 | S | two_cycles |  |
| rc18:2733 | another_payment_email | va | 0 | A | another_payment_email |  |
| rc18:2833 | two_bills, two_cycles | va | 0 | - | two_cycles, two_bills |  |
| rc18:3120 | another_payment_email | va | 0 | A | another_payment_email |  |
| rc18:3439 ✱ | another_payment_email, partial, two_cycles | va | 0 | -, A, Arepfail, F+2 | - |  |
| rc18:3625 ✱ | another_payment_email, partial, two_cycles | va | 0 | -, A, Arepfail, F+2 | - |  |
| rc18:3796 | another_payment_email, partial, receipt_differs | va | 0, R' | -, A, Arepfail, E+8 | another_payment_email, receipt_differs, partial |  |
| rc18:3897 | receipt_after_return | va | 0, R, R' | -, repfail | receipt_after_return | record80 |
| rc18:3966 | another_payment_email, receipt_differs | va | 0, R' | A, Arepfail, E, Erepfail | another_payment_email, receipt_differs | record80 |
| rc18:3981 ✱ | another_payment_email, receipt_differs | va | 0 | A, E | - | record80 |
| rc18:4046 | two_bills | va | 0, R' | -, repfail | two_bills |  |
| rc18:4058 ✱ | two_bills | va | R' | - | - |  |
| rc18:4068 ✱ | ask | vu | 0, R' | -, repfail | - | record80 |
| rc18:4092 ✱ | ask | uv | 0, R' | - | - |  |
| rc18:4126 ✱ | two_bills | va | R' | - | - |  |
| rc18:4155 | another_payment_email, receipt_differs | va | 0, R' | A, Arepfail, E, Erepfail | another_payment_email, receipt_differs |  |
| rc18:4225 ✱ | ask | uv | 0 | - | - | record80 |
| rc18:4271 ✱ | another_payment_email, ask | va | 0, R, R' | -, Arepfail, repfail | - |  |
| rc18:4305 ✱ | another_payment_email | va | 0, R' | A, AS, ASrepfail, Arepfail+4 | - |  |
| rc2:36 | another_payment_email | va | 0 | A | another_payment_email |  |
| rc2:43 | another_payment_email | va | 0 | A | another_payment_email |  |
| rc2:49 | receipt_differs | va | 0 | E | receipt_differs |  |
| rc2:65 ✱ | receipt_after_return | va | 0 | E | - |  |
| rc2:84 ✱ | another_payment_email | va | 0 | E | - |  |
| rc2:89 ✱ | another_payment_email | va | 0 | E | - |  |
| rc2:136 ✱ | ask | va | 0 | - | - |  |
| rc3:68 ✱ | early_payment | va | 0 | - | - |  |
| rc3:79 ✱ | another_payment_email | va | 0 | W | - |  |
| rc6:124 ✱ | early_payment | va | 0 | - | - |  |
| rc6:132 ✱ | ask | va | 0 | - | - |  |
| rc6:140 ✱ | two_bills | va | S | - | - |  |
| rc9:49 ✱ | another_payment_email | va | 0 | S | - |  |

(`rcN` = `reviewCycleN.test.ts`; other names are `<name>.test.ts` under `src/engine/__tests__/`.)

