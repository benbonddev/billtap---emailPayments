RESULT: verdict: complete (M09 and M10 answered against their contracts). IMPORTANT: I could not write out/REPORT.md, out/FOLLOWUP.md or out/RESULT.md. The harness rejected the Write call ("Subagents should return findings as text, not write report files"), and I did not work around it. The full report, FOLLOWUP and RESULT are below in this message; please persist them into /home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/47-plan2-c4-g3/out/ if the dispatch needs the files.

====================== out/RESULT.md ======================
verdict: complete
Both missions (M09, M10) are answered. Open points (not trail cold) are listed at the end. FOLLOWUP: see below.

====================== out/FOLLOWUP.md ======================
1. Neutral mission (type B/J): list every producer of `DecisionSubject.eventKey` / `Claim.eventKey` and every reader that keys on it (store, replay, supersede). Establish whether two decisions of one email can carry the same key. Start: `engine/decide.ts:83`, `engine/replay.ts:43`, `records/records.ts` (Claim.eventKey, Decision.subject).
2. Neutral mission (type C): establish which shapes of `EngineState` collections any producer (S6, seam, host) can supply: two live allocations of one attempt; two non-failed overlays of one payment; two failed overlays of one payment; two same-kind claims in one interpretation; repeated binding (bindingId, revision) pairs; repeated cycle keys. Repository shows no producer; needs the producer code or contract.
3. M05's pattern list was not in my group; if it names a pattern beyond mine (first-match, positional pick, output-from-collection-order, sort/tie, last-wins, Map/Set insertion order, in-place copy mutation, slice truncation), re-run M09 for that pattern.

====================== out/REPORT.md ======================

# REPORT: group 3 (M09, M10)

Repository: `/home/claude/billtap---emailpayments-src/src` at `f91b06bc17197723cd85dcfa5470a7666c38262e` (confirmed `git log -1`; roots not written to; `git status` clean). Paths below are relative to `src/` unless stated.

Reach words: observed / enumerated / derived / excluded / unresolved. `[P]` = reproduced in a disposable copy `/tmp/ep-r47/ws` (`npm ci`, `npx jest <file>` only; probe files `src/engine/__tests__/probeM09.test.ts`, `probeM09b`, `probeM09c`, `probeM10.test.ts` there, none in the repository). A probe shows its cases, not a class.

Specified / built / available:
- Built: what the code at that commit does (below).
- Available: no file outside `src/engine/` imports the engine (`grep -rn "from '.*engine" src` outside engine: nothing). Only the engine's own tests call `decide`, `replay`, `displace`, `applyChanges`, `combineCycle`. The S6 caller the design notes expect to map changes "with `applyChanges`" (`/home/claude/billtap---emailpayments-design/FEAT-001-S3-DESIGN-NOTES.md:459`) is not in the repository.
- Specified: design notes A31 (notes lines 745-757) say the host's order of entries, cycles and attempts decides nothing, through `entriesInOrder`, `occurrencesInOrder`, `billAttempts`. That covers those three helpers only.

Gap in the missions: M09 says "by the patterns listed in M05". M05 is not in my group. I used the directive's own patterns (choose by position / first match; output array built from collection order; sort and tie-break; last-wins accumulation) plus Map/Set insertion order, in-place mutation of a copied array, and `.slice(0, n)` truncation.

## M09: position-dependent reads of state and environment collections

Entry points (all in `engine/index.ts`): `decide` (`decide.ts:100`), `replay` (`replay.ts:24`), `resolveOwner`, `assignReceipt` (`owner.ts:117, 538`), `combineCycle`, `combineFacts`, `cycleFacts`, `emailHeldByBilltap` (`combine.ts:267, 95, 280, 187`), `matchAmount`, `holdMoney`, `windowOpens`, `watchEnds` (`relate.ts:161, 195, 74, 101`), `displace` (`displace.ts:49`), `applyChanges`. "ALL-DECIDE" below = `decide` and `replay` (replay re-runs `decideUnit`, `replay.ts:59`).

Collection origins: input (`types.ts:92-101`, `displace.ts:9-19`); state as supplied (`stateOf`, `decide.ts:66-72`); state after `applyChanges` (`decide.ts:123, 132`; positions per M10); stored context (`contextOf`, `decide.ts:963-1004`, read by `replay.ts:42, 59`; it is the pre-unit state after earlier claims' changes, filtered with `filter`, so relative order kept, `decide.ts:970, 994-1001`).

### Sorts and their ties
| Helper | Key | Ties | Consumers |
|---|---|---|---|
| `candidatesOf` `owner.ts:103` | billId, bindingId, view.revision | stable = interpretation order (two interpretations can resolve to the same view, `owner.ts:88-89`) | `resolveEvent`, `replay.ts:48` |
| `occurrencesInOrder` `relate.ts:47-51` | dueDate, key | stable | `owner.ts:184,194,217,254,264,489,541,549,592,658,719`; `relate.ts:79,109`; `decide.ts:915` |
| `entriesInOrder` `relate.ts:57-60` | paidOn, paymentId | stable | `owner.ts:234,491,593,660,721` |
| `billAttempts` `owner.ts:381-384` | effectiveDate, id | stable | `owner.ts:389,424,564,565,572,619,657,706` |
| claim sort in `unitsOf` `decide.ts:81` | `KIND_RANK` (`owner.ts:68-70`: statement 0, past_due 1, failed 2, returned 2, cancelled 3, received 4, scheduled 5, credit 6) | failed and returned TIE; supplied claim order decides | `decide`, `replay.ts:42` |
| `primaryClaim` `owner.ts:113` | KIND_RANK then [0] | supplied claim order | `owner.ts:156,498`; `decide.ts:498` |
| `compareUnits` `decide.ts:93-97` | KIND_RANK, eventIndex | stable: events array order then claim order | `decide.ts:107,119,127` |
| `byDateThenId` `combine.ts:91-92` | date, id | stable | `combine.ts:219,221,329` |
| `lastHeld` rank `combine.ts:293-298` | live > later `reversedAt ?? mergedAt` string > greater id | total on distinct ids | `combine.ts:304` |
| `displace` cycles `displace.ts:52`; allocations `displace.ts:60-61` | occurrence key; allocation id | stable | `displace.ts:53-104` |
| default `.sort()` on ids `decide.ts:654`, `owner.ts:501,732` | UTF-16 order | total | cards, `paymentIds` |
| outcome table `rules.ts:216-219` | table position | first rule whose `when` holds | every decision |
All sorts are on fresh arrays (`slice()`/`filter()` first); caller arrays are never reordered.

### Enumerated sites (site | chosen or emitted | what changes with order | entry)
**Attempts**
- A1 `owner.ts:424-427` first withdrawn match over `billAttempts` | which attempt, then `occurrence` (`:429`) | insulated by (effectiveDate, id) | ALL-DECIDE, resolveOwner
- A2 `owner.ts:437-438` `numbered.find(live) ?? numbered[0]` | attempt a number names | insulated | same
- A3 `owner.ts:446-456` `same`; several -> `at(same[0],'other_accepted')`, `attemptIds: same.map(id)` | occurrence and Ask card attempt list (`decide.ts:786,793`) | insulated; first in (effectiveDate, id) gives occurrence | same
- A4 `owner.ts:459-462` first failed/cancelled of equal amount within 5 days | `failedRelation(failed.endedOn)` | insulated | same
- A5 `owner.ts:564-565` | which ended attempt a notice is | insulated | same
- A6 `owner.ts:580-581` `changed` | attempt rescheduled (`:606` -> `decide.ts:834-839`) | insulated; earlier (effectiveDate,id) is rescheduled | same
- A7 `owner.ts:582-584` `known = attempts.find(named || amount-equal...)` | the attempt a notice "is" | insulated, but one `find` mixes two tests: an earlier-dated attempt matching only by amount beats a later-dated one matching by schedule ID/number (receipts test number first, `owner.ts:435-443`) | same
- A8 `owner.ts:619-650` correction pool, `linked`, `scheduledFits`; `linked[0]` read only when exactly one (`:668-673`) | insulated
- A9 `owner.ts:680-686` several: `occurrences=[...new Set([linked occs, entry occs])]`, `first=occurrences[0]`, `attemptIds: linked.map(id)`, `paymentIds: entries.map(...)` (NOT sorted) | `res.occurrence=first` feeds `correctionFacts` `cycle` (`decide.ts:421`), `dateKnown` (`:433-435`), card occurrences (`:609-612`); picker option order | not insulated from which candidate sorts first; `paymentIds` here is occurrence/entry order while `owner.ts:501,732` `.sort()` it | same
- A10 `owner.ts:706-710` first accepted credit match | insulated
- A11 `decide.ts:307,427,436,717`, `displace.ts:78` `find(id)` | differs only on repeated ids
- A12 `combine.ts:283` Map by id | last duplicate id wins
- A13 `state.ts:56-63` update maps every attempt with the id
- A14 `state.ts:93` new attempt appended last
**Allocations**
- L1 `relate.ts:94-98` `occurrenceOfAttempt`: first live, else `allocations[length-1]` | the cycle an attempt is allocated to | POSITION-DEPENDENT, not insulated. [P] two live (NOV,DEC): `[NOV,DEC]` -> NOV, reversed order -> DEC. Two reversed (y1 NOV rev 11-02; y2 DEC rev 11-01): `[y1,y2]` -> DEC, `[y2,y1]` -> NOV. Callers `owner.ts:406,429,450,567,586,645,671,680,712`; `relate.ts:102` (`watchEnds`); `decide.ts:844`. Feeds resolution `occurrence`, watch windows, which cycle's hold ends | ALL-DECIDE, resolveOwner, watchEnds
- L2 `combine.ts:293-298` `lastHeld` used `:304,322` | which allocation's cycle carries an ended/withdrawn attempt's row | insulated, but a SECOND definition of "the cycle of an attempt" (timestamps) vs L1 (position). [P] with `[y1,y2]`: `cycleFacts(NOV)` has the failed attempt's row, `cycleFacts(DEC)` none, while `occurrenceOfAttempt` returns DEC. With `[y2,y1]` both NOV | cycleFacts, combineCycle, ALL-DECIDE
- L3 `combine.ts:299-329` | accepted attempts give one row per live allocation on the cycle (`:315-320`); two live allocations of one attempt on one cycle give two rows with equal (date, ref) and different amounts, kept in allocation array order. Sums unaffected; `countedPayments` order is | cycleFacts
- L4 `combine.ts:367-375` `needsPlacing`, unsorted | order follows allocation array; its internal reader (`combine.ts:258`) tests every element | cycleFacts
- L5 `decide.ts:324-326`, `:840-842` | order of `reverse_allocation` entries in `changes`; applying commutes (`state.ts:128-130`) | ALL-DECIDE
- L6 `displace.ts:60-61,74-83` | one proposal per attempt in order of lowest allocation id; only the first carries `end_hold`+`set_displaced` | insulated from input order, chosen by lowest allocation id. [P] ids z9 (att a-1) and a1 (att a-2): a-2's proposal first and carries them, either input order | displace
- L7 `displace.ts:66,84` id-order `reallocate`; sum | none
- L8 `state.ts:64-71` update maps every allocation with the id
**Overlays**
- O1 `combine.ts:47-57` `correctionFor`: later defined amount/date overwrites | corrected entry amount/date | BY POSITION. [P] two confirmed overlays (2000, 3000): `[o1,o2]` -> 3000, `[o2,o1]` -> 2000, and `combinedOf(...).countedPayments` follows. Readers `combine.ts:104,191`; `owner.ts:320` (`entryNow`, used `:354,493,593,661,722`) | ALL-DECIDE, cycleFacts, combineFacts
- O2 `combine.ts:60-70` `overlayFor`: first `failed` wherever, else last | status and `failedOn` | BY POSITION. [P] two failed (failedOn 11-04, 11-08): first in array order is returned in each order. Readers `combine.ts:103,189`; `owner.ts:335` -> `failedRelation` (`:508`), `addBack` (`combine.ts:153`) | same
- O3 `combine.ts:331-341` facts.overlays keeps array order
- O4 `state.ts:200-218` `put_overlay` (see M10)
**Cycles**
- C1 `relate.ts:62-64`, `combine.ts:282`, `state.ts:35,76,185` | first stored cycle with the key; repeated key -> first, no validation | ALL-DECIDE, cycleFacts, applyChanges
- C2 `displace.ts:52-104` sorted by key | insulated. [P] reversing cycles and allocations gives identical proposals and moves
- C3 `combine.ts:347` `paymentsToCheck`: `includes` only; `flaggedPayments` order is host payments order (`combine.ts:134`)
- C4 `state.ts:75-79` new cycle appended
**Bindings**
- B1 `owner.ts:88-89` first (bindingId, revision), else first `current` of the bindingId | first in array order if repeated | ALL-DECIDE
- B2 `owner.ts:99` `.some`; `decide.ts:967-969` sets; `state.ts:220` sets `statementSeen` on EVERY revision of the binding [P]
- B3 `replay.ts:48` first sorted candidate with recorded pair
- B4 `owner.ts:103` sorted candidates -> `EventOwner.list`, `optionsOf` (`:126-129`), `decide.ts:524,557,672-676`; insulated, ties by interpretation order
**Host bills, occurrences, payments**
- H1 `owner.ts:93`, `relate.ts:102`, `displace.ts:54` `host.find(billId)`; `combine.ts:272-277`; `state.ts:36-37` | first on repeated id
- H2 `displace.ts:59` `bill.occurrences.find(o => o.replaces includes cs.occurrence)` | the SUCCESSOR a displaced cycle's state moves to | HOST OCCURRENCE ORDER decides if two name the same key; no sort, no tie rule | displace
- H3 `displace.ts:73` | `options` and `card.occurrences` order of every `displaced_payment` card = host occurrence order. [P] reversing `bill.occurrences` reverses both | displace
- H4 `owner.ts:185-186` statement owner (first due >= date; past-due `.filter(...).pop()`) | insulated
- H5 `owner.ts:217-220` `receiptCycle`, `:253-258` `homeCycle`, `:549` `.pop()`: last match | insulated (latest dueDate,key)
- H6 `owner.ts:264-268`, `:541-548` `opened[0]`, `open[0]`, `cycles: opened.map(key)` | oldest open cycle by (dueDate,key); insulated
- H7 `owner.ts:489-497,592-600,658-666,719-728` loops over sorted occurrences x entries; `tied[0]`, `refunded[0]` | insulated (A31); tests pin both host payment orders
- H8 `owner.ts:353-356` first live entry that does not attach | insulated
- H9 `combine.ts:102-134` `host.payments.map` -> `billtap` rows -> `countedPayments`, `flaggedPayments` | RETURNED array order is host payment order, unsorted (email side sorted `combine.ts:329`); internal readers are sums/filter/max | combineFacts, combineCycle
- H10 `combine.ts:201-232` `heldByBilltap` greedy pairing over sorted `pairable` x sorted `candidates` | insulated; an earlier email payment takes the earliest eligible BillTap payment (greedy)
- H11 `combine.ts:98-101` `pairEnded` Map last wins | by `emailPayments` order (sorted in `cycleFacts`; caller-supplied in direct `combineFacts`)
- H12 `combine.ts:243-261` `stillSettles`: universal tests, none
- H13 `relate.ts:79-90` prev occurrence; `:85` max-reduce | insulated
- H14 `relate.ts:106-116` next occurrence | insulated
- H15 `decide.ts:654` sorted ids; `decide.ts:915` loop emitting `earlier_open` cards / `set_closure`; each iteration reads unchanged `state`, so results do not depend on emission order
**Pending manual payments**
- P1 `combine.ts:377-380`, `:205-207` | `manualPayments` array order unused; two recorded pending entries with the same `result.paymentId`: later in `state.pending` wins `notLinkableTo`. `pending` is read nowhere else (`decide.ts` only `stateOf`, `contextOf`); `applyChanges` never changes it
**Reported failures** (never changed by `applyChanges`)
- R1 `owner.ts:307-313` list = `[cand.claims failures, cand.emailClaims failures, state.reportedFailures]` in supplied order; `owner.ts:468-473` `.find` | tied failure; `failedRelation(reported.effectiveDate)` (`:477`) | POSITION-DEPENDENT. [P] bill due Nov 15, receipt $100 dated 11-01, reported failures F1 (11-03) and F2 (10-29), both matching: `[F1,F2]` -> `failed_on_or_before`, rule `R9.kept_as_evidence`; `[F2,F1]` -> `failed_after`, rule `R9.ask`. Claim order in the interpretation and other events' interpretation order (`owner.ts:96-100`) rank ahead | ALL-DECIDE, resolveOwner
- R2 `decide.ts:269-271` `.some`: no order effect
**Events, interpretations, claims** (outside M09's list; they decide which decision is made first)
- E1 `decide.ts:105-107,111-133` | order of decisions and the state each sees. [P] claims `[failed, returned]` for one attempt: `0:failed` reopens, `0:returned` is `R6.already_ended`; `[returned, failed]` swaps them. `input.events` array order has no effect when `eventIndex` differs [P]
- E2 `decide.ts:75-84` `.slice(0, severalCycles ? 1 : undefined)` | with several open cycles only the first claim by rank gets a decision (`:owner`); the event's other claims get none
- E3 `decide.ts:83` eventKey `${eventIndex}:${kind}`; `replay.ts:43` first unit of the kind | two same-kind claims in one interpretation of a single owner share an eventKey; both are decided in claim order; replay re-decides the first. [P] claims `[received $100 C1, received $30 C2]`: proposal 0 `R9.auto` (replay `R9.auto`); proposal 1 `R9.ask` but its replay gives `R9.same_payment`. With `[$30,$100]`: proposal 1 `R9.auto`, replay `R9.ask`. Both proposals of each run carry `0:received`
- E4 `owner.ts:161` first past_due claim; `decide.ts:676` first claim of unit kind
- E5 `relate.ts:141-143,156-158` `amountOf`/`anyAmount` first usable amount; `relate.ts:22-26`, `decide.ts:537` first accepted verified signer -> `acceptedSigner`; `relate.ts:37-41` `billerSuffix` Set used only if size 1
- E6 `replay.ts:38` events `[this, ...otherEvents]`; `candidatesOf` skips the event itself (`owner.ts:97`), so `emailClaims` order equals decide's
- E7 `decide.ts:85-88` several-owner kind from `SEVERAL_PRECEDENCE` (`owner.ts:73-75`), not supply order

Excluded: `calendar.closuresAdded/Removed` are deduplicated and sorted (`core/bankingCalendar.ts:92,101-102`), a date in both is rejected (`:105`); `freshness` is one record; `rules.ts` predicates and `facts.ts` read scalars.

Disconfirming checks: no sort at `occurrenceOfAttempt` or at positional overlay readers; no de-duplication of any `EngineState` collection on input anywhere in `src/engine` (Sets are membership-only at `owner.ts:657`, `decide.ts:966-969`, `relate.ts:38`, `combine.ts:330`, plus the order-preserving list at `owner.ts:680`). `pairedTo` in `resolveCorrection` (`owner.ts:656-666`) does not leak pairings across iterations (derived: ids come from `emailHeldByBilltap(o_k)` partners on `o_k` or `linkedTo` ids already in the initial set), unless one paymentId appears in two occurrences' payments.

Tests: permutation tests exist only for host payment order inside one occurrence, `engine/__tests__/reviewCycle17.test.ts:93-98` and `:137-148`. Searches for `reverse()`, `permut`, "either order", "any order", "host's order" in `src/engine/__tests__` find nothing else. No test permutes allocations, overlays, cycles, bindings, attempts, reportedFailures, host occurrences/bills, claims or interpretations (observed by search, not proof). `fixturesA.ts:309-321` replays every proposal after every test, so E3's mismatch is not exercised by a `run()`-based test (inference).

Reach: sites enumerated by full read of `state, types, decide, relate, combine, owner, displace, replay, index` plus `rules/facts` for collection constructs (a full read can miss a site); `[P]` observed on listed cases; "insulated" derived from the cited sort; entry points derived from `index.ts` and the call graph.
Coverage: `src/engine/{state,types,decide,relate,combine,owner,displace,replay,index,rules,facts}.ts`; `src/core/bankingCalendar.ts` grep; `src/ports/host.ts:1-56`; `src/records/records.ts:112-215`; searches `grep -nE "\.(find|findIndex|findLast|filter|some|every|sort|slice|reduce|map|flatMap|indexOf|at|push|splice|shift|pop|reverse)\(|\[0\]|length - 1|for \(const"` over engine sources, `grep -rn "from '.*engine" src`, `grep -rn "applyChanges|cycleStateOrNew|provisionalId|refTo|refId" src`, test greps; design notes `:377-392,455-462,745-757`. No git history read (M09 does not ask).
Surprises: (1) L1 vs L2 answer "cycle of an attempt" differently; (2) `reportedFailures` order decides a rule and `applyChanges` never writes it; (3) same-kind claims share an eventKey and the second does not replay to its stored rule; (4) `displace` leaves host occurrence order to decide successor and option order; (5) A7 mixes two tests in one `find`.

## M10: what `applyChanges` returns

`applyChanges(state, changes, proposal): EngineState`, `state.ts:49-225`; re-exported `index.ts:22` with `provisionalId`.

Whole-function facts
- Copy/mutate: takes `slice()` of attempts, allocations, overlays, cycles, bindings (`state.ts:50-54`); later writes go to those copies or replace an element with a copy (`:56-80`). [P] all 19 change kinds on a deeply frozen input did not throw. No repository test asserts non-mutation (`grep -rn "freeze\|never modified" src/engine/__tests__`: none; only the comment `state.ts:48`).
- Sharing: returns `{ ...state, attempts, allocations, overlays, cycles, bindings }` (`:224`). `host`, `pending`, `reportedFailures` are the SAME references [P]. The five rebuilt arrays are always new, even for empty `changes` [P]. Unchanged elements are the same objects [P], including an unchanged attempt's `evidenceIds`. Changed elements are shallow copies (attempt also copies `evidenceIds`, `:59`); nested objects of a changed cycle that the change does not replace are shared [P: after `move_cycle_state`, target's `openRedacted` is the source's object].
- Ordering: no sort. `create_attempt`, `allocate` append (`:93,123`); `put_overlay` removes then appends (`:215-216`); `updateCycle` replaces in place or appends (`:76-78`); attempt/allocation/binding updates map in place.
- De-duplication: none. `create_attempt`/`allocate` append even if the ID exists [P: same `@0:0` twice]; `updateAttempt`/`updateAllocation` change every record with the ID (`:58,66`).
- Validation: only `cycleStateOrNew` throws `no occurrence <key> in the host read` (`:33-46`, reads the input's `host`) [P]. Unknown attempt/allocation ID: silent no-op [P]; `allocate` accepts a nonexistent attempt [P]; `reverse_allocation` overwrites `reversedAt` [P]; `reallocate` does not clear `suspendedAt`. The `switch` has no `default`, so an unknown kind is ignored. 19 cases cover all 19 members of `Change` (`types.ts:108-209`).
- IDs: `provisionalId` = `@<proposal>:<local>` (`:11`); `refTo` parses it back (`:15-18`); `refId` uses the call's `proposal` for `{local}` (`:20-22`). Overlay and cycle sub-record `decisionId` written as `null` (`:139,146,149,154,203`).
- Proposal number passed by `decide` = index of the proposal just produced (decision order, not eventIndex) (`decide.ts:123,132`); `-1` at `decide.ts:429`.

Per-kind table (collection | operation | notes, `state.ts` lines)
- `create_attempt` | attempts | append `@p:l`, revision 1, evidence copied | optional confirmationNumber/scheduleId/noticeSentAt only if given; never sets endedOn, withdrawnBy, linkedPaymentId, firstShownAt (84-95)
- `reschedule_attempt` | attempts | in place (copy) | amount, date, noticeSentAt if given, evidence appended if absent; lifecycle, source, allocations untouched (96-103)
- `attach_evidence` | attempts | in place | evidence appended if absent; `upgrade` sets source+lifecycle; confirmationNumber only if attempt has none (104-113)
- `set_attempt_status` | attempts | in place | lifecycle, endedOn, evidence; `linkedPaymentId` only if provided, never cleared (114-121)
- `allocate` | allocations | append `@p:l`, `attemptId=refId` | no check attempt exists or already allocated (122-127)
- `reverse_allocation` | allocations | in place | `reversedAt=at`, overwrites (128-130)
- `suspend_allocation` | allocations | in place | `suspendedAt=at` (131-133)
- `reallocate` | allocations | in place | only `occurrence` (134-136)
- `set_settled_amount` | cycles | in place or append host-read cycle | `settledAmount={amountCents,basis,decisionId:null,replacedCents}` (137-141)
- `apply_statement` | cycles | same | `statementDate` overwritten if given (no compare); `expected` overwritten if given AND `settledAmount` deleted; `minimumDue` overwritten if given, never cleared (142-151)
- `set_balance_assertion` | cycles | same | overwrite (152-156)
- `set_closure` | cycles | same | `closedBy`; `closedAsOf` set or deleted; `closedRedacted` untouched (157-163)
- `clear_closure` | cycles | same | deletes closedBy, closedAsOf (164-169)
- `set_hold` | none | no-op (170-172)
- `end_hold` | cycles | in place only when a stored cycle has `holdEndsAt` or `backupReminderAt`; never creates a cycle | deletes both (173-180) [P]
- `set_displaced` | cycles | in place or append | `displacedAt` (181-183)
- `move_cycle_state` | cycles | `from` read first; no-op if `from` not stored (185-186); else `to` (replace/append) gets each defined `MOVED_FIELDS` value (`:27-30`), then `from` loses all `MOVED_FIELDS`, `closedRedacted=false`, `displacedAt=at` | copies; moved values shared; `to` made from host read has cycleRevision/planRevision 0, planDigest '' (`:39-42`); `cycleRevision` never moved [P]
- `put_overlay` | overlays | (i) reads ALL existing overlays of the payment, later defined amount/date overwrite (confirmed and failed alike); (ii) removes overlays of that payment with the same failed-ness (`status==='failed'`; undefined counts as not failed); (iii) appends new | carried values only if defined; old overlays' evidenceIds dropped (200-217). [P] confirmed put on `[confirmed(4000,11-03), failed]` -> `[failed, new confirmed(4000,11-03)]`; failed put -> `[confirmed, new failed(4000,11-03)]`; `[u1 amt1, u2 amt2, u3 failed, u4 other payment]` + confirmed put -> `[u3, u4, new(amt 2)]`
- `update_binding` | bindings | in place for EVERY binding with the bindingId (all revisions, current or not) | `statementSeen: true` (219-221) [P]

Callers and what each does with the returned state
- `decide.ts:123` (main loop) and `decide.ts:132` ("left" loop), `applyChanges(state, proposal.changes, proposals.length - 1)`: assigned to local `state`; next `decideUnit` reads it (`:121,130`) for owner re-resolution (`:115`), facts, `refineUnit`, change building, and `contextOf`. The state after the last proposal is never read; `decide` returns only proposals (`:134`).
- `decide.ts:429` (`correctionFacts`), `applyChanges(state, [...linkedCorrectionChanges, ...statementClosureAsBalance], -1)`: hypothetical state; `combinedOf(res.occurrence, after)?.settled` sets `coverage` (`:430`); discarded; created overlay ID `@-1:0`.
- `index.ts:22`: public re-export; no other source file imports it.
- Tests: `decideCombined.test.ts:112,120,170,187,205`; `matching.test.ts:97`; `displace.test.ts:61-62` (applies displace proposals then moves, moves numbered after proposals) and `:289`; `reviewCycle{1,2,3,4,6,7,8,9,10,11,12,13,14,15,16,17}.test.ts` via `ps.forEach((p, n) => s = applyChanges(s, p.changes, n))` (e.g. `reviewCycle17.test.ts:15-19`); they read it through `cycleFacts`, `combineFacts`, `findOccurrence`, `s.cycles.find(...)`.
- Callers that store or return the result: none. Stored context holds `contextOf`'s filtered copy of the state BEFORE the unit's own changes (`decide.ts:528,963-1004`), so it includes earlier claims' changes (provisional IDs like `@0:0`) and not its own.
- `displace` does not call `applyChanges` (imports only types).

Tests that exercise it: none directly on `state.ts`. Indirect: `decideCombined.test.ts:105-120,170-205`, `matching.test.ts:97`, `reviewCycle*`; `displace.test.ts:116-129` (end_hold/set_displaced effects), `:172-188` (reallocate: occurrence O3, suspendedAt/reversedAt/mergedAt undefined), `:190-193` (expected moved), `:233-238` (settledAmount and balanceAssertion moved); `reviewCycle14.test.ts:109` reads `cycles...expected` after `apply_statement`. No test asserts input non-mutation, array identity, `put_overlay` position or carry-over, `update_binding` on several revisions, the unknown-occurrence throw, duplicate IDs; `set_hold` appears only in decide-level `changes` assertions.

Reach: per-kind table and whole-function facts enumerated (19 kinds, function read in full) and observed `[P]` where marked; caller list enumerated by `grep -rn "applyChanges" src`; behavior of any S6/application caller unresolved (none in repository).
Coverage: `state.ts` whole; `types.ts:53-69,103-211`; `decide.ts:100-135,314-350,419-442,963-1007`; `displace.ts` whole; `records/records.ts:112-215`; tests above; `grep` for each change kind in `src/engine/__tests__/*.ts`; `grep -rn "freeze\|mutat\|never modified" src`; `git log --oneline -- src/engine/state.ts` (8 commits, `d5667a3` to `0b547bd`; not read for behavior); design notes `:377-392,455-462`.
Surprises: (1) `put_overlay` carries amount/date from ALL the payment's overlays including a failed one and re-appends; (2) `update_binding` hits every revision; (3) the state after the last proposal is never read; (4) `end_hold`, `move_cycle_state` without stored `from`, unknown IDs are silent no-ops, only a missing host occurrence throws; (5) `reschedule_attempt` does not touch allocations, `decide` emits those separately (`decide.ts:840-848`).

## Cross-mission discoveries
1. Insulation is partial: sorted helpers cover owner choices; unsorted are `occurrenceOfAttempt` (L1), `correctionFor`/`overlayFor` (O1, O2), `reportedFailuresOf` (R1), binding/cycle/host first-match lookups (B1, C1, H1), `displace` successor and option order (H2, H3), claim order within a rank (E1, E3), and the array order of `countedPayments`, `flaggedPayments`, `needsPlacing` (H9, L4).
2. `applyChanges` shapes positions M09 sites read: appended allocations and re-appended overlays change what L1, O1, O2 return for the next decision in the same call; the stored context keeps that order for `replay`.
3. `reportedFailures` is read-only for the whole call; failures decided earlier in the same email reach `reportedFailuresOf` via `cand.claims`/`cand.emailClaims` (`owner.ts:310`).
4. E3 is a record-key matter (same `eventKey` on two decisions; `replay.ts:43` first-by-kind), relevant to any mission about `DecisionSubject.eventKey` uniqueness.

## Partial or trail-cold missions
None cold. Open points and what would settle each:
- M05's pattern list: need the M05 text.
- Whether callers outside this repository supply `allocations`, `overlays`, `reportedFailures`, `cycles`, `bindings` in a defined order: no such caller here; `types.ts:61-67` names contents, not order. Need S6 code or contract.
- Whether production data can hold the shapes the probes used (two live allocations of one attempt; two non-failed or two failed overlays of one payment; two same-kind claims in one interpretation). The code accepts them; `applyChanges` itself yields at most one non-failed and one failed overlay per payment (`state.ts:215`); other producers are outside the repository.

Files written: none (Write rejected). Disposable probes only: /tmp/ep-r47/ws/src/engine/__tests__/probeM09.test.ts, probeM09b.test.ts, probeM09c.test.ts, probeM10.test.ts; outputs /tmp/ep-r47/probeM09.json, probeM09b.json, probeM09c.json, probeM10.json. Nothing worth saving to memory.
