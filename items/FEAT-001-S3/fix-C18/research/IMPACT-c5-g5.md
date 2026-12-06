verdict: complete

IMPORTANT: `out/REPORT.md`, `out/FOLLOWUP.md` and `out/RESULT.md` were NOT written. The Write tool refused the report file ("Subagents should return findings as text, not write report files"), and I did not work around that with another write path. The full REPORT, FOLLOWUP and RESULT content is below. If the dispatch needs the files on disk, the caller should save this text to `/home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/56-plan2-c5-g5/out/`. Files written: none.

# RESULT
verdict: complete
Missions M24, M25, M26 and M27 are each answered against their type's contract, with a coverage line. Open points that only an observation outside `src/` can settle are listed under FOLLOWUP.

# FOLLOWUP (neutral missions)
1. Establish whether the evidence seam / extraction (FEAT-002, outside `src/`) canonicalizes a confirmation number (trim, case, punctuation) before it reaches `Claim.confirmationNumber`, and whether one event can carry two claims of the same kind (two `credit` claims give two proposals with the same `eventKey`, per probe `one_event_two_credits`).
2. Establish which writers outside `src/engine/` can create `PaymentAttempt` records with `source` `recorded`, `assumed` or `manual` and `lifecycle: 'accepted'`, and in which cycle or slice. (`src/` creates only `scheduled` and `reported` attempts.)
3. Establish, from whatever code will build `Card` records from `CardSpec`, which attempt's revision `Card.attemptRevision` is stamped from for a `refund_matches` card, and how `CardSpec.attempts` and `.payments` are carried to the stored `Card` (the stored `Card` has neither field). Nothing in `src/` builds or stamps cards.

# REPORT: Group 5, credit resolution (M24 to M27)

Repository read: `/home/claude/billtap---emailpayments-src/src` at revision `f91b06bc17197723cd85dcfa5470a7666c38262e` (`git log -1` prints the same hash). `context/` and the design copies were read only for the "specified" column (03 rule 4, S3 notes). No file in any root was changed.

Reproductions: a disposable copy at `/tmp/ep-scratch/repo` (`.git`, `items`, `history` left out; `npm ci`), with two scratch jest files (`src/engine/__tests__/zprobe.test.ts`, `zprobe2.test.ts`). They call `decide`, `resolveOwner` and `watchEnds` using the existing `fixturesA.ts` builders. The "probe" results below come from those runs; the scratch files are not in the repository. Probe base: bill-A, monthly, a settled Sep cycle, open Oct (due 10-07) and Nov (due 11-07) cycles; `att-1`, accepted, 10000 cents, effective 2026-10-03, number `C-100`, allocated to Oct; a verified credit unless stated.

Three claims are kept apart: specified (03 / S3 notes), built (code at this revision), available (a consumer can reach it). The engine is pure. No code in `src/` turns a `CardSpec` into a stored `Card`, stamps one, or reads a decision's `owner`, so for every output named below "available to a user" is not built at this revision.

Reach words: observed, enumerated, derived, excluded, unresolved.

---

## M24 · A · `resolveCredit` end to end

### The path, in order

0. Entry. `decide` (`src/engine/decide.ts:100-135`) resolves each event's owner (`resolveEvent`, `owner.ts:131-141`), turns each into units (`unitsOf`, `decide.ts:75-89`), and decides the units in `KIND_RANK` order (`owner.ts:68-70`: statement 0, past_due 1, failed/returned 2, cancelled 3, received 4, scheduled 5, credit 6). Each unit is decided against the state the earlier ones left (`applyChanges`, `decide.ts:123,132`), so a credit is decided after every other claim of the same call. `resolveCandidate` (`owner.ts:155-164`) judges a candidate by its primary claim (`primaryClaim`, `owner.ts:112-114`, lowest `KIND_RANK`), so `resolveCredit` is the event's resolution only when the credit is the candidate's lowest-ranked claim. Otherwise `decideUnit` -> `refineUnit` (`decide.ts:490-503`) calls `resolveCandidateFor` (`owner.ts:167-175`, credit at 173) on the credit alone, against the state at that moment. A `null` result makes that unit `owner: none`.
1. Amount (`owner.ts:705`): `amountOf(claim, ['credit'])` (`relate.ts:141-143`: first amount of meaning `credit`, currency `usd`, `amountCents` defined), else `anyAmount(claim)` (`relate.ts:156-158`: first usable amount of any meaning). `undefined` if there is none.
2. Attempt pool (`owner.ts:706`): `billAttempts` (`owner.ts:381-384`) = all attempts of the candidate's bill (withdrawn ones are in the list), sorted by `effectiveDate` then `id` by plain string comparison (`cmp`, `owner.ts:107-109`; so `att-10` sorts before `att-2`).
3. "Accepted" (`owner.ts:707`) means `a.lifecycle === 'accepted'` and nothing else. Scheduled, failed, cancelled and withdrawn attempts are excluded; `source` is not read. Schema values: `records.ts:113-118`. In `src/` only `source: 'scheduled'` and `'reported'` are ever created (`decide.ts:745-749, 852-858`), so `recorded`, `assumed`, `manual` exist only as schema values (grep of `'assumed'|'manual'|'recorded'` outside tests finds no producer).
4. Number test (`owner.ts:708`): `claim.confirmationNumber !== undefined && a.confirmationNumber === claim.confirmationNumber`. Strict string equality: no trim, no case folding. `''` equals `''`. It has no amount, date or watch condition and no check against another number.
5. Amount-within-watch test (`owner.ts:709-710`): `amount !== undefined && a.amountCents === amount && a.effectiveDate <= claim.effectiveDate && claim.effectiveDate <= watchEnds(state, a)`. Both bounds inclusive; `YYYY-MM-DD` strings compared with `<=`. `claim.effectiveDate` is used whatever its `dateMeaning`. `a.amountCents` is the attempt's amount, not an allocation's. There is no `conflictingNumber` check here (`relate.ts:119-122` is not called by `resolveCredit`). The two tests are OR-ed.
6. Which attempt (`owner.ts:706`): `Array.prototype.find`, the first passing attempt in step 2's order. No preference for a number match over an amount match, no count, no "several" result. Only one attempt can be named.
7. Occurrence of the match (`owner.ts:712`): `occurrenceOfAttempt` (`relate.ts:94-98`): the live allocation (not reversed, suspended or merged), else the last allocation in `state.allocations` order (reversed or suspended counts), else `undefined`.
   - Defined: returns `{ owner: existing_attempt(match.id), occurrence, early: false, attemptIds: [match.id] }` (`owner.ts:713`).
   - `undefined` (the matched attempt has no allocation record): nothing is returned and execution continues at step 8. It does not look at later attempts, because `find` already chose. Probe `first_match_no_allocation`: two accepted attempts, same amount, both inside the watch, the earlier with no allocation and the later allocated to Oct: result `R4.credit.ignore`, owner kind `owner`, no card.
   - Disconfirming probe `match_only_reversed_alloc`: an accepted attempt whose only allocation is reversed still resolves (`existing_attempt`) and asks.
8. The user's entries (`owner.ts:717-735`), only when `amount !== undefined`. For each occurrence in `occurrencesInOrder` (`relate.ts:48-51`: due date then key; canceled occurrences included) and each entry in `entriesInOrder` (`relate.ts:57-60`: host `paidOn`, then `paymentId`), the entry as it stands (`entryNow`, `owner.ts:319-322`, overlay-corrected amount and date) passes when `now.amountCents === amount && now.paidOn <= claim.effectiveDate && claim.effectiveDate <= watchEndsFor(state, bill, o.key, now.paidOn)` (`owner.ts:723`). No number test (host entries carry only `paymentId`, `amountCents`, `paidOn`, `intent`: `ports/host.ts:22-27`). No check that the entry failed (`entryEnded`) or is paired to an email attempt (`pairedTo`, which `resolveCorrection` applies at `owner.ts:657-662`, is not applied here). Results:
   - one pass: `owner` kind `owner` at that entry's occurrence, `paymentId` set, `attemptIds: []`;
   - several: kind `owner` at the first entry's occurrence in iteration order (not the sorted list), `paymentIds` = all passing ids sorted (`owner.ts:728-733`), `attemptIds: []`. The ids can lie in different occurrences but one `occurrence` is carried.
   - Probes: `entries_two` (two 5000 entries, 11-03 and 11-08, credit 11-12) gives `ask`, payments `['p-1','p-2']`; `entry_failed_overlay` (entry with a failed overlay) still gives `ask`; `attempt_and_entry_same_amount` gives the attempt (step 7 wins, entries not consulted).
9. Fallback (`owner.ts:736-738`): `homeCycle(state, bill, claim.effectiveDate)` (`owner.ts:253-258`: latest occurrence whose window opened by the date, else the earliest) -> `{ owner: kind 'owner', early: false, attemptIds: [] }`. `null` only when the bill has no occurrences. It also runs when `amount` is undefined. Probes `no_match_home_fallback`, `no_amount_no_number`.

### Owner kinds `resolveCredit` can return
`existing_attempt` (step 7); `owner` with `paymentId` (step 8, one); `owner` with `paymentIds` (step 8, several); `owner` with neither (step 9); `null` (step 9, no occurrence). It never returns `candidates`, `cycles`, `early: true`, or `attemptIds` longer than 1. At event level an event can also end up `candidates` (several candidate bills) or `none` (see M26/M27).

### From the result to the cards
- Facts (`decide.ts:216`): `matchesPayment = res.owner.kind === 'existing_attempt' || res.paymentId !== undefined || (res.paymentIds?.length ?? 0) > 0`. Owner count (`decide.ts:185`) is `'one'` for a credit (never `cycles`, never `early`). An event with several owners gets `neutralFacts` (`decide.ts:239-240`, `matchesPayment: false`).
- Rules in order (`rules.ts`): `R1.trash/copy/set_aside` (53-55), `R2.spam` (57-60), `R3` (62), `R4.unbound` (64), `R4.other`, `R4.earlier_sender` (66-69: any non-correction claim from an earlier revision is ignored), then `R4.credit.ask` (70-73: `credit && trusted(f) && matchesPayment && owner === 'one'`; `trusted` = `verified_accepted`, `rules.ts:28`), then `R4.credit.ignore` (74: all other credits, reason `credit_no_match`).
- `R4.credit.ask` -> outcome `ask`, result `asked`; `buildProposal` (`decide.ts:594-596`) -> `askCard` (`decide.ts:760-772`): one `CardSpec` `refund_matches`, actions `['still_paid','not_paid']`, `billIds [billId]`, `occurrences [res.occurrence]`, priority `medium`, `verified` true, `amountCents` from `amountFields` (first usable amount of any meaning, `decide.ts:658-661`), `paidOn: claim.effectiveDate`, `attempts: res.attemptIds.map(refTo)`, `payments` from `paymentId`/`paymentIds` (`decide.ts:765`). No `changes`, no `effects`.
- `R4.credit.ignore` -> no card, no changes, no effects (probe); the decision still records owner, facts and reason.
- Amount surprise: matching prefers the `credit`-meaning amount but the card shows the first usable amount of any meaning. Probe `amount_meaning_due_first` (a 777 `due` amount before a 10000 `credit`): matches the 10000 attempt, card `amountCents` 777.
- Earlier-sender probe: a credit under revision 1 while the binding is revision 2 resolves `existing_attempt att-1` (attempts are not filtered by `bindingRevision` here, unlike `owner.ts:621`) but is then `R4.earlier_sender`, ignored, with `matchesPayment: true` in the stored facts.

### Reach
Steps 1-9: derived from source and observed by probe for each branch named. Whether anything can feed an `accepted` attempt with a `source` other than `reported`: unresolved (no producer in `src/`).

### Tests
`src/engine/__tests__/decideOutcomes.test.ts:733-770` (S-39): A (amount equal, no number: ask), D (number `C-100`, amount 2500 vs 10000, date inside watch: ask), B (amount differs: ignore), C (unsigned: ignore), E (date 2026-10-20 past watch end 10-17: ignore). `reviewCycle5.test.ts:67-77` (entry of equal amount asks), `reviewCycle7.test.ts:135-146` (entry's watch ended: ignore), `reviewCycle17.test.ts:145-158` (two entries named / one named; host order irrelevant), `reviewCycle1.test.ts:186-205` (credit after a new receipt in the same email refers to the new attempt as `{ proposal: 0, local: 0 }`), `outcomeTable.test.ts:44-46` (E7) and `:236` (O2), `oracle.ts:108-109, 182`. All `fixturesA` proposals are also replayed after each test (`expectReplays`).
Not pinned by any test found: number match outside the watch or before the attempt date; conflicting number with equal amount; number normalization; two passing attempts (tie order, number vs amount); the no-allocation shadowing; reversed allocations; a failed entry still matching; entry/attempt precedence; two credits; any boundary day of the watch.

### Probe table (observed)
| Probe | Result |
|---|---|
| amount credit dated 10-02 / 10-03 / 10-17 / 10-18 | ignore / ask / ask / ignore (both ends inclusive; the 10-18 ignore owner is `owner` at Nov) |
| number `C-100`, amount 2500, dated 12-30, and dated 10-01 (before the attempt) | both ask: number branch has no date or amount bound |
| claim number `C-999` vs attempt `C-100`, equal amount, inside watch | ask (no conflict test on the amount branch) |
| claim number `c-100`, and ` C-100` | ignore (exact comparison) |
| `''` on both | ask |
| `att-1` (10-03, no number) and `att-2` (10-05, `C-200`), credit names `C-200`, equal amount | names `att-1`; same when `att-2` is listed first |
| two accepted attempts both `C-100` (`att-9` 10-03, `att-2` 10-04), credit names `C-100` | names `att-9` (earlier date) |
| scheduled / withdrawn (same number) / failed (same number) attempt | ignore |
| no amount, no number | ignore, home cycle |

---

## M25 · C + B · `watchEnds`

### Exists as stated, with these particulars
- `watchEnds(state, attempt)` (`relate.ts:101-103`) = `watchEndsFor(state, state.host.find(b => b.billId === attempt.billId), occurrenceOfAttempt(state, attempt.id), attempt.effectiveDate)`. Inputs: engine state (host read, cycles, attempts, allocations) and the attempt; the mark is the attempt's current `effectiveDate`.
- `watchEndsFor(state, bill, key, mark)` (`relate.ts:106-116`; also used for user entries with `mark = now.paidOn`):
  1. `cap = addDays(mark, 35)`.
  2. `key` or `bill` undefined -> `cap`.
  3. `ordered = occurrencesInOrder(bill)`; `next = ordered[index(key)+1]` (undefined if key not found). No `next` -> `cap`. Canceled/deferred occurrences are not skipped.
  4. `nextOpen = windowOpens(state, bill, next)` (`relate.ts:74-91`): the next cycle's stored `statementDate` if present; else `dueDate - lead` (lead 21 for `monthly`, `Math.round(0.7 * cycleDays)` otherwise), moved up to the day after the latest counted payment of the previous occurrence (the one being watched) if that cycle is settled with counted payments (`relate.ts:80-89`).
  5. `later = max(nextOpen, mark + 14)`; return `min(later, cap)`. All string comparisons of `YYYY-MM-DD` (`addDays`/`dayNumber`, `core/civilDate.ts:107-110`).
- Boundary: the function returns only the end. Every caller treats both ends as inclusive: credit `a.effectiveDate <= claim.effectiveDate && claim.effectiveDate <= watchEnds(...)` (`owner.ts:709-710`), entries `now.paidOn <= claim.effectiveDate && claim.effectiveDate <= watchEndsFor(...)` (`owner.ts:723`), `watched` (`owner.ts:636-637`), `watchedAt` (`owner.ts:328-331`).
- It is recomputed on every call from current state; nothing stores it. It moves with the next cycle's `statementDate`, the previous cycle's counted payments, the host occurrence list, the attempt's live-else-latest allocation, and a reschedule's new date.
- Specified: 03 "Watch period" (`03-Decisions-and-scheduling.md:155`: later of next window opening and 14 days after the mark, never more than 35 days); S3 notes lines 29-31 give `min(M + 35, max(nextWindowOpen, M + 14))`, and line 492 the no-next-occurrence case. Neither says whether the end day is inside; the code's answer is inclusive.

### Callers (enumerated by grep of `watchEnds|watchEndsFor` over `src/`)
`watchEnds`: `owner.ts:621` (earlier-sender corrections, an upper bound only), `owner.ts:710` (credit, amount branch). `watchEndsFor`: `owner.ts:330` (`watchedAt`, itself called from `namesReceived` `owner.ts:299` and the reported-failure test `owner.ts:472`), `owner.ts:637` (`watched` in `resolveCorrection`, for attempts at 645 and entries at 662), `owner.ts:723` (credit, entries). `watchEnds` is re-exported publicly at `src/engine/index.ts:16`; nothing under `src/` outside `engine/` imports it.

### Probes (observed)
Direct `watchEnds`: attempt dated 10-03 allocated to Oct -> `2026-10-17`; dated 10-10 -> `2026-10-24` (the +14 floor beats Nov window opening 10-17); dated 10-03 with no allocation -> `2026-11-07` (cap); dated 10-03 with only a reversed allocation -> `2026-10-17`; dated 10-03 allocated to Nov (last occurrence) -> `2026-11-07` (cap). Through `decide`: Nov stored `statementDate` 10-25 -> credit 10-25 asks; stored `statementDate` 12-25 -> credit 11-07 asks, 11-08 ignores (cap = mark + 35); Oct as last occurrence -> credit 11-07 asks, 11-08 ignores.

### Tests
No test imports or names `watchEnds`, `watchEndsFor` or `windowOpens` (grep of `src/**/__tests__`). Indirect: S-39 case E (`decideOutcomes.test.ts`, credit 10-20 against end 10-17, three days past), `reviewCycle7.test.ts:135-146`, the corrections' watch cases in `reviewCycle9.test.ts`. No test sits on a boundary day.

### Reach
Implementation and callers: enumerated. Boundary behavior: observed (probes) and derived (`<=` in each caller).

---

## M26 · B + A · Owner kinds and their consumers

### The union
Stored `OwnerResolution` (`records.ts:63-75`), on `DecisionProposal.owner` and `Decision.owner` (`records.ts:148`, optional):

| kind | fields |
|---|---|
| `existing_attempt` | `attemptId` |
| `owner` | `binding {bindingId, revision}`, `occurrence`, `early` |
| `candidates` | `options: {binding, occurrence}[]` |
| `none` | none |

The in-memory `CandidateResolution` (`owner.ts:31-50`) carries the union (minus `none`) plus fields the stored union lacks: `occurrence`, `early`, `cycles?`, `relation?`, `scheduledRelation?`, `link?`, `attemptIds: string[]`, `paymentId?`, `places?`, `paymentIds?`, `reschedules?`. `attemptIds`, `paymentId` and `paymentIds` live only on the resolution; they reach a decision through facts (`matchesPayment`, relation, link), `DecisionContext` (claims and state, re-derived on replay) and the cards' `attempts`/`payments`. `EventOwner` (`owner.ts:52-55`): `single`, `several`, `none`.

### Producers
| kind | producers |
|---|---|
| `existing_attempt` | `existing()` (`owner.ts:151-153`) at `404`, `415`, `569`, `588`, `673`, `713` (credit); literal at `displace.ts:93` (DD-09 displaced-payment picker) |
| `owner` | `ownerOf()` (`owner.ts:147-149`), about 25 sites in the `resolve*` functions (credit at `731`, `738`); `decide.ts:561` (past due); replay placeholder `replay.ts:54` (occurrence `''`) |
| `candidates` | `resolveOwner` several-case (`owner.ts:121`); `resolveCorrection` with several linked attempts/entries (`owner.ts:684`, as the candidate's own owner); `decide.ts:557` (several owners) and `563` (receipt/notice with `cycles`) |
| `none` | `owner.ts:123`, `decide.ts:556`, `decide.ts:562` |

A credit itself produces only `existing_attempt` and `owner`; `candidates`/`none` for a credit come from the event level.

Observed difference between two producers: for a receipt that could belong to two open cycles, the public `resolveOwner` (`owner.ts:117-124`) returns kind `owner` at the first cycle (`cycles` dropped), while `decide` records `candidates` with both cycles (`decide.ts:563`). Probes `C_resolveOwner` vs `C_decide_owner`.

### Consumers
Reading sites of the union: `decide.ts:216`, `ownerResolutionOf` (`decide.ts:554-565`), and `resolveOwner`. No other code reads `.owner` of a resolution or proposal (grep of `\.owner\b` over `src/` outside `owner.ts`/`decide.ts`: none; `combine.ts`, `state.ts`, `store/*`, `app/*`, `records/*` other than the schema never read it). Enumerated.

Reading sites of `attemptIds`/`paymentId`/`paymentIds` (all `decide.ts`), at length 0 / 1 / more than 1:

| Site | 0 | 1 | >1 |
|---|---|---|---|
| `216` credit `matchesPayment` | does not read `attemptIds`; reads owner kind and `paymentId(s)` | same | same |
| `254` receipt `confirmed` | none; whole state | `[0]` if `confirms_scheduled` | first only (confirmed attempt is put first, `owner.ts:377`) |
| `347`, `424` correction changes/facts (`link 'one'` only) | falls to `paymentId` | `[0]` | not reached (`link 'several'` returns no changes) |
| `587-588` `R8.same_payment`, `R6.already_ended` evidence | no attach | attach `[0]` | first only (not reachable for these) |
| `715` `R9.same_payment` | returns, no change | `[0]` | first only (not reachable: several ids carry `other_accepted`) |
| `611-612` reconcile card `which_payment_failed` | no `paymentIds`: every accepted email payment of the cycle (`acceptedOn`, `648-650`) and every entry (`entriesOn`, `653-656`); with `paymentIds`: attempts `[]` | all | all |
| `620-621` review card `failure_unverified` | `attempts []`, payments from `paymentId(s)` | all | all |
| `770` credit card `refund_matches` | `attempts []` | `[id]` | all (not producible for credit) |
| `778` `two_cycles` card | attempts only when `places` | same | same |
| `786, 793, 796` `another_payment_email`, `receipt_after_return` | `[]` | `[id]` | all (`other_accepted` with several same-payment attempts, `owner.ts:456`) |
| `replay.ts:54` placeholder | `[]` | n/a | n/a |

`paymentId(s)` go to `CardSpec.payments` (`decide.ts:621, 765`), the reconcile card (`612`) and `matchesPayment` (`216`). The `entry` spread (`decide.ts:765`) applies to every `askCard` card.

Card builders (`decide.ts`): via `askCard`: `refund_matches` (770), `two_cycles` (775), `another_payment_email` (785, 793), `receipt_differs` (790), `receipt_after_return` (796), `early_payment` (802), `card_below_balance` (810), `partial` (812), `ask` (817, 820, 823). Others: `which_payment_failed` (608, 686), `failure_unverified` (617, 686), `two_bills` (680), `payment_row` (753), `earlier_open` (920), `past_due_after_payments` (943); `displaced_payment` (`displace.ts:85`).

Combined view (`combine.ts`): reads state only (attempts, allocations, overlays, cycles, host); contains no read of an owner, `attemptIds` or card. Excluded (grep `owner` in `combine.ts`, `state.ts`: no match).

Revision/fingerprint stamping: the stored `Card` has `decisionRevision`, `cycleRevisions`, `hostFingerprints`, `attemptRevision`, `bindingRevision` (`records.ts:150-157`); the store lets a finalizer write exactly those onto cards written in the same commit (`store/kernel.ts:314-330`, `store/port.ts:75`). No code in `src/` implements a finalizer, builds a `Card` from a `CardSpec`, or sets any stamp (grep `cycleRevisions`, `Finalizer`, `attemptRevision`, `CardSpec` outside tests). The stored `Card` has no `attempts`, `payments`, `amountCents`, `paidOn`, `verified` or `priority`, and the public `Card` (`app/types.ts:49-59`) has no `attempts`/`payments`; `CardSpec.attempts` and `.payments` are the only place those ids appear. Which attempt's revision the future stamp reads for `refund_matches`: unresolved (not built). The design copy (HANDOFF line 344) lists the question-card stamps as decision revision, `cycleRevisions`, `hostFingerprints`, binding revision.

### An owner of kind `owner` produced from a credit, to the final consumer
- From a user's entry (`paymentId`/`paymentIds`, `attemptIds: []`): `matchesPayment` true -> `R4.credit.ask` if verified -> `refund_matches` with `attempts []`, `payments [ids]`, `occurrences [first entry's occurrence]` (probe `entries_two`). Last consumer in `src/`: the `CardSpec` and `owner` on the returned `DecisionProposal`. With several entries the card has one occurrence though the entries may span several, and the decision `owner` does not name the entries. Unverified -> `R4.credit.ignore`.
- Home cycle (neither field): `matchesPayment` false -> `R4.credit.ignore`; no card, no changes, no effects; the decision records `owner: { kind: 'owner', binding, occurrence: home, early: false }`. Only consumer is the stored decision (`records.ts:148`), whose reader is not built.

### Reach
Union and sites: enumerated. Per-site handling: derived from code, credit-relevant cases observed. `attemptIds` longer than 1 for a credit: excluded (one `find`).

---

## M27 · I + D · Confirmation numbers and outcomes sharing an attempt

### Where numbers are stored
- Claim: `Claim.confirmationNumber?` (`records.ts:110`); `ClaimView` picks it (`types.ts:~41`). Separate fields: `scheduleId?` and `identifiers[]` (`biller_account | funding | processor_customer | unknown`), not confirmation numbers.
- Attempt: `PaymentAttempt.confirmationNumber?` (`records.ts:116`) and `scheduleId?`. Writers: `create_attempt` carries the claim's number when present (`decide.ts:748` receipt Auto, `855` scheduled notice; applied `state.ts:83-93`); `attach_evidence` sets it only when the attempt has none (`decide.ts:723`, `state.ts:111`). Nothing overwrites an existing number; `reschedule_attempt` does not touch it.
- Not stored: user host entries (`ports/host.ts:22-27`), `Overlay`, `Allocation`, `Card`.
- No uniqueness rule in the engine, schema (`records.ts:113-118`) or store (grep `confirmationNumber` outside `engine/` and `records/`: none).

### Can one number name several attempts
By schema and store, yes (derived). Lookups are bill-scoped (`billAttempts`), so equal numbers on two bills never meet. Within one bill the engine's own producers keep a number on one attempt on the paths traced: a receipt with a known number resolves to the holder (`owner.ts:435-442`), a withdrawn attempt's number routes a receipt to Ask (`owner.ts:424-433`), a scheduled notice naming an attempt reschedules or attaches. Not excluded: (a) a scheduled notice naming an attempt that has no allocation record falls through (`owner.ts:585-590`) to `create_attempt` with the same number (`decide.ts:852-858`); no engine change leaves an attempt without an allocation, so it would need a stored attempt written by something else; (b) the "separate payment" answer to `another_payment_email` is S6's, not built. The code anticipates several: `resolveCorrection` keeps `linked` as a list (`owner.ts:623-628, 679-687`) and reconciles; a receipt prefers a live holder over an ended one (`owner.ts:437-438`; test in `reviewCycle9`). Probe `same_number_two_accepted`: both accepted attempts numbered `C-100` -> the credit names the earlier-dated one only; it never surfaces that two held the number.

### How a number match is tested
Exact `===` on raw strings after an `!== undefined` check, at `relate.ts:120-121`, `owner.ts:279-280`, `293-294`, `425`, `437`, `469-471`, `561`, `624`, `708`, and `decide.ts:723`. No trim, case folding or canonicalization anywhere in `src/` (probe: `c-100` and ` C-100` do not match `C-100`). Whether the evidence seam (outside `src/`) normalizes: unresolved.

| Site | Number matches | Number conflicts |
|---|---|---|
| receipt (`owner.ts:435-442`) | names the attempt before and instead of the same-payment test, even with another amount (`other_accepted`) | blocks the same-payment test (`relate.ts:131`) |
| scheduled (`561`), correction (`624`) | names it | amount path blocks on a conflict (`583`, `644`) |
| credit (`708`) | names it with no amount, date or watch bound, in addition to the amount branch | never consulted; an equal amount within the watch matches whatever the number says |

A receipt's number matches attempts of any lifecycle then prefers a live one; a credit's matches `accepted` only.

### Other outcomes decided in the same call as a credit naming the same attempt
Mechanism: units are ordered by `KIND_RANK`, so every other claim kind is decided before a credit and its `changes` are applied to the state the credit reads (`decide.ts:111-133`).

| Other claim, same call | Effect on the attempt before the credit | The credit then |
|---|---|---|
| failed/returned naming the attempt with outcome reopen/correct/alert (`decide.ts:953-961`, `314-334`) | `set_attempt_status` failed + `reverse_allocation` | no match (lifecycle no longer accepted) -> `R4.credit.ignore`, owner `owner` at home cycle. Probes `same_event_returned_then_credit_conf` and `two_events_returned_and_credit`: `R6.failed.reopen` then `R4.credit.ignore` |
| the same correction with outcome reconcile/review/ignore or no link | no status change (`decide.ts:603-624`) | still matches -> ask; the email carries two cards about one attempt. Derived (probes covered only reopen) |
| cancelled naming the attempt (rank 3) | same as above when applied | same |
| received naming it by number (`R9.same_payment`, `decide.ts:714-735`) | `attach_evidence` only (number set only if absent; upgrade only when it was scheduled) | matches -> ask. Probe `same_event_received_same_number_then_credit`: `R9.same_payment` then `R4.credit.ask`. A receipt confirming a scheduled attempt upgrades it to accepted first, so the credit then matches it (derived) |
| a new receipt (`R9.auto`) creating the attempt | `create_attempt` (`@0:0`) + `allocate` | matches the provisional attempt: `existing_attempt "@0:0"`, card `attempts [{proposal:0, local:0}]` (probe `received_new_then_credit_same_email`; test `reviewCycle1.test.ts:186-205`) |
| scheduled notice (rank 5) | creates or reschedules a `scheduled` attempt | a scheduled attempt never matches (probe) |
| statement (rank 0) for the next cycle | `apply_statement` sets that cycle's `statementDate`, moving `windowOpens(next)` and so the credit's `watchEnds` (`relate.ts:75-77, 112-115`) | probe: a credit dated 10-18 (end 10-17 alone) is ignore alone and ask with a statement dated 10-18 in the same email |
| past due (rank 1) | `set_balance_assertion`, `clear_closure`, `end_hold`; can change settled state hence `windowOpens(next)` via `combinedOf(previous)` | derived only |
| another credit | none (a credit writes no change) | each is decided independently: two events (`0:credit`, `1:credit`) each ask, two `refund_matches` cards naming the same attempt, no de-duplication (probe `two_events_two_credits`). Two credit claims in one event give two proposals with the same `eventKey` `0:credit` (probe `one_event_two_credits`; key built at `decide.ts:83`); whether one event can carry two is decided outside `src/` (HANDOFF line 195) |

Cases where the credit gets no decision at all because of how the event resolved (probes):
- Event over several candidate bills: `unitsOf` (`decide.ts:85-88`) makes one `:owner` unit of the highest-precedence kind in `SEVERAL_PRECEDENCE` (`owner.ts:73-75`, credit last). Credit plus a received on another bill: only the received is decided (`several_bills_credit_and_received`: one `two_bills` card). Credits only: one `R4.credit.ignore`, owner `candidates`, even if one names an accepted attempt by number (`several_bills_credit_only`).
- A single candidate whose primary claim resolves to several open cycles: `unitsOf` keeps one unit (`slice(0, 1)`, `decide.ts:82`); the credit has no decision (`A_received_several_cycles_plus_credit`: only `0:owner`, `two_cycles`).
- A single candidate whose primary claim has no owner and no past due (a statement with no occurrence due on or after its date): event is `none`, one unit of the highest-precedence kind; the credit has no decision (`B_unowned_statement_plus_credit`: only `R7.no_owner`).

Across calls (a later email's receipt or return after an earlier credit): a credit records no state, so the engine holds no memory that a refund question is open. What the user's "still paid"/"not paid" answer does is S6's, not built (excluded for this revision).

### Reach
Storage and test sites: enumerated. Interactions: observed where a probe is named, derived where marked. Whether a producer outside `src/` can put one number on several attempts: unresolved.

---

## Cross-mission discoveries
1. A credit's number branch is unconditional (`owner.ts:708` ignores date, amount, conflict) while the amount branch has the watch bound. Spec text (03 rule 4, `03-Decisions-and-scheduling.md:44`; S3 notes 151-152): "amount equals an accepted payment still in its watch period, or it names that payment's confirmation number". The prose does not say whether the watch governs the number branch; no ruling read settles it.
2. A credit can name only one attempt (`find`): first by date then id, even when a number names a later one or several share a number. Receipts and corrections keep lists and ask.
3. The first matching attempt with no allocation hides later matching attempts (M24 step 7).
4. `resolveOwner` and `decide` disagree on owner kind for an event with several open cycles (M26).
5. `resolveCredit` does not apply the user-entry exclusions that `resolveCorrection` does (failed entries; entries paired to an email attempt).
6. The watch period is computed from present state, not stored; another claim in the same call can move it (M27, statement row).

## Partial or trail-cold missions
None cold. Points only an observation outside `src/` can settle are in FOLLOWUP.

## Coverage line
Read: `src/engine/owner.ts` (all), `relate.ts` (all), `decide.ts` (all), `facts.ts` (60-197), `rules.ts` (1-246), `state.ts` (1-135, 195-225), `replay.ts`, `displace.ts` (60-106), `types.ts` (25-60, 100-150, 225-319), `index.ts`, `records/records.ts` (25-160), `ports/host.ts` (1-50), `app/types.ts` (1-120), `store/kernel.ts` (300-345), `store/effects.ts` (125-161), `store/port.ts` (56-80), `core/civilDate.ts` (1-60, 100-112). Tests: `decideOutcomes.test.ts:725-775`, `reviewCycle1/5/7/17`, `outcomeTable.test.ts` and `oracle.ts` credit lines, `fixturesA.ts`. Spec: `context/specs/BillTap-Email-Payment-Detection/03-Decisions-and-scheduling.md` lines 28-44, 114, 153-157. Design copies: S3 notes lines 25-33, 150-153, 600-650, 750-760; HANDOFF lines 195, 344. Greps over `src/` (tests included): `resolveCredit`, `watchEnds`, `watchEndsFor`, `windowOpens`, `confirmationNumber`, `OwnerResolution`, `attemptIds`, `paymentIds`, `refund_matches`, `still_paid`, `credit_no_match`, `CardSpec`, `cycleRevisions`, `attemptRevision`, `Finalizer`, `\.owner\b`, `'existing_attempt'`, `'assumed'|'manual'|'recorded'`. Git history not read (no mission asked). Disclosure: I listed the names in the workspace `items/FEAT-001-S3` directory once and read nothing in it.

Files written: none (see the note at the top). Scratch probes only under `/tmp/ep-scratch/` (outside the repository roots).
