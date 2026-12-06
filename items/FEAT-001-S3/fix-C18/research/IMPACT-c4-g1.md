NOTE TO CALLER: the skill asks for out/REPORT.md, out/FOLLOWUP.md and out/RESULT.md, but my Write call to out/REPORT.md was refused ("Subagents should return findings as text, not write report files"). I did not work around the refusal. Nothing was written to the dispatch folder `/home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/45-plan2-c4-g1/out/`; please persist the three parts below (REPORT, FOLLOWUP, RESULT) yourself. The roots were left untouched (`git status` clean in the src root, HEAD f91b06bc17197723cd85dcfa5470a7666c38262e). All runs were in a disposable copy at `/tmp/ep-copy` (npm ci, npx jest). I did not open the `-design` root.

======== out/RESULT.md ========
verdict: complete
M01, M02, M03, M04 are answered against their contracts. Stated limits: M01's "runtime absence per field" is derived from reading the code, not executed field by field; M03's `mergedAt` has no writer at this revision (absence, not proof of the future); M02's stack-depth threshold was not measured.
Requests for further work: see FOLLOWUP.md (three neutral missions).

======== out/FOLLOWUP.md ========
1. (B) For each engine reader of `BindingRevisionView`, `HostBill`, `HostOccurrence`, `ClaimView`, `Allocation` and `Overlay`, execute the reader with the field absent, `null`, empty, or of another JS type, and record the result (throws which error at which line / substitutes which default / silently differs). Start at `engine/relate.ts`, `engine/owner.ts`, `engine/combine.ts`, `engine/decide.ts`.
2. (J) Find every site that selects one attempt, allocation, occurrence or overlay from several by array position (`find`, `[0]`, `pop`, last-wins `Map`) rather than by an explicit sort. Report, for each, whether a store read (key order, text order of ids) and a host read can present the candidates in different orders, and what changes in the result. Start from `engine/relate.ts:94-98` (`occurrenceOfAttempt`), `engine/combine.ts:283`, `:293-298`.
3. (A) Trace how a `DecisionContext` for an event whose interpretation holds two claims of one `kind` is stored (`Decision.inputs`, `subject.eventKey`) and read back by `replay`, to every consumer of `Decision.subject`/`eventKey` in `src` (including `store/`), recording where two decisions of one call can share a subject.

======== out/REPORT.md ========

# REPORT: Group 1, record shapes, keys and comparability (M01 to M04)

Revision read: `/home/claude/billtap---emailpayments-src/src` and `/context` at `f91b06bc17197723cd85dcfa5470a7666c38262e`. Paths are relative to `src/` unless they start with `context/`. "run" = observed by executing code in `/tmp/ep-copy`. Reach words: observed, enumerated, derived, excluded, unresolved.

## Facts that apply to every mission

- **F1. The engine validates nothing about its inputs.** `decide` (`engine/decide.ts:100-135`), `displace` (`engine/displace.ts:49-106`), `applyChanges` (`engine/state.ts:49-225`), `combineFacts`/`cycleFacts` (`engine/combine.ts:95`, `:280`) rely on TS types only: no runtime type, format, range or uniqueness check on any field. The only structural check on an engine input is `decodeDecisionInputs` (`engine/replay.ts:67-82`): `version === 1`, `checkFacts` (closed domain check of the facts, `engine/facts.ts:179-197`), exactly 3 top-level keys, exactly 13 context keys, `state.*` parts are arrays, `eventIndex` is a number. It never looks inside an array. Observed (run): `decide` accepted `now.device = "NOT-AN-INSTANT"` and copied it into a change.
- **F2. Validation lives in the record codec, which the engine never calls.** `records/schema.ts`: `obj()` refuses unknown/missing fields (`:130-148`); `str` any string; `int`/`cents` any safe integer, negatives included (`:50-55`); `civilDate` real `YYYY-MM-DD` (`:61-65`); `instant` accepts any ISO-8601-Z form and rewrites it canonically (`:67-69`); `arr` refuses holes (`:91-103`); `dict`/`json` sort keys. No codec rule relates two elements of a collection. Records are stored under one key each (`records/records.ts:248-275`); the store refuses a `put` over a stored record not read in the transaction (`store/kernel.ts:295`). `HostBill`/`HostOccurrence` (`ports/host.ts`) and `BindingRevisionView`/`ClaimView`/`EngineEvent`/`ReportedFailure` (`engine/types.ts:15-75`) have no schema.
- **F3. Nothing outside `src/engine` calls the engine** (grep `from '.*engine'` over `src/`, excluding `src/engine`: no hit). `app/types.ts` is declarations only. The code that maps `Change`s to store writes and renames provisional ids (named in comments at `engine/state.ts:9`, `engine/types.ts:295`) is not in this revision. So "stored state" below means what the store can hold or what fixtures supply, not a built producer of engine state.
- **F4. Text comparison is the engine's ordering primitive for dates, instants and ids.** `<`/`>` on strings and a hand-written `cmp` (`owner.ts:107-109`); `localeCompare` is never used (grep, non-test: none). Default `.sort()` (UTF-16 code-unit order) on payment-id lists (`decide.ts:654`, `owner.ts:501`, `:732`) and on `bankingCalendar` lists (`core/bankingCalendar.ts:92`). Numeric subtraction for `revision` (`owner.ts:103`) and `eventIndex` (`decide.ts:96`). `dayNumber()` throws `RangeError` on a non-civil date (`core/civilDate.ts:96-99`).
- **F5. Fixture/test reach (observed).** I instrumented the copy to audit every call of `decide`, `displace`, `combineFacts`, `cycleFacts` across all of `src/engine/__tests__` (26 suites, 417 tests, 305 `decide` calls, all passing). Audited: duplicates of binding `(bindingId, revision)` and of `current` per bindingId, host `billId`, occurrence `key`, host `paymentId`, cycle `occurrence`, attempt `id`, attempt confirmation number/schedule id per bill, allocation `id`, overlay `id`, pending `operationId`, `reportedFailures.observationId`, event `eventIndex`, interpretation `(bindingId, revision)`, claim `kind` per interpretation, amount `meaning` and identifier per claim, `verifiedSigners (domain, selector)`; more than one overlay per `paymentId`; non-canonical instants (`reversedAt`, `suspendedAt`, `mergedAt`, `noticeSentAt`, `holdEndsAt`, `backupReminderAt`, `displacedAt`, `now.device`, `now.anchored.at`, `sentAt`); non-`YYYY-MM-DD` dates; upper-case signer domains. Result: no duplicate of any kind, no non-canonical instant, no malformed date. Only repeats: more than one overlay per payment (37 `cycleFacts`/`decide` and 28 `combineFacts` calls, always one confirmed + one failed, amounts equal or absent) and one claim amount with no `amountCents` (`decideOutcomes.test.ts`, S-01 "E"). Hand-built `EmailCycleFacts` tests were audited at `combineFacts` for overlays, email refs and host payment ids only.

---

## M01 (B, contract). Element keys of every engine collection

### M01.1 Collections and origin
IN = `DecideInput`/`EngineState` (`engine/types.ts:53-68`, `:92-101`); ENV = `DecideEnv` (`decide.ts:41-51`); CTX = `DecisionContext` (`types.ts:260-280`, built `decide.ts:964-1004`); OUT = returned.

| Collection | Element | Origin | Declared |
|---|---|---|---|
| `bindings` | `BindingRevisionView` | IN, CTX.state | `types.ts:54`, `:15-36` |
| `host` | `HostBill` | IN, CTX.state, `DisplaceInput.watchRead` | `ports/host.ts:34` |
| `host[].occurrences` | `HostOccurrence` | IN | `ports/host.ts:48` |
| `…occurrences[].payments` | `{paymentId, amountCents, paidOn, intent}` | IN | `ports/host.ts:29-34` |
| `…occurrences[].replaces?` | `OccurrenceKey` | IN | `ports/host.ts:36` |
| `cycles` | `CycleState` | IN, CTX.state, `DisplaceInput.cycles` | `records.ts:184-202` |
| `cycles[].openRedacted.paymentsToCheck?` | `PaymentId` | IN | `records.ts:200` |
| `attempts` (+`evidenceIds`) | `PaymentAttempt` | IN, CTX.state, `DisplaceInput.attempts` | `records.ts:112-118` |
| `allocations` | `Allocation` | IN, CTX.state, `DisplaceInput.allocations` | `records.ts:123-126` |
| `overlays` (+`evidenceIds`) | `Overlay` | IN, CTX.state | `records.ts:119-122` |
| `pending` (+`countedEmailPayments`) | `PendingManualPayment` | IN, CTX.state | `records.ts:127-133` |
| `reportedFailures?` | `ReportedFailure` | IN, CTX.state | `types.ts:67`, `:71-75` |
| `events`, `DecideEnv.events` | `EngineEvent` | IN, ENV | `types.ts:44-50` |
| `…interpretations` | `{binding:{bindingId,revision}, claims}` | IN, ENV, CTX | `types.ts:46-49` |
| `…claims` | `ClaimView` | IN, ENV, CTX | `types.ts:39-42` |
| `claims[].amounts` / `identifiers` | amount / `{value, meaning}` | IN | `records.ts:103-108` |
| `verdict.verifiedSigners` / `reasonCodes` | `{domain, selector}` / string | IN | `records.ts:52-59` |
| `BindingRevisionView.signingDomains` | string | IN | `types.ts:24` |
| `calendar.closuresAdded/Removed` | `CivilDate` | IN, ENV, CTX | `types.ts:82-85` |
| `CTX.interpretations/otherEvents/state.*` | as above | CTX | `types.ts:264,273,279` |
| `DecisionProposal[]` and its `changes`, `effects`, `cards`, `reasons`, `candidates`; card `billIds`, `occurrences`, `actions`, `attempts?`, `payments?`, `options?` | `Change`, `Effect`, `CardSpec`, `Reason` | OUT | `types.ts:108-241`, `:282-300` |
| `replay` result | scalars + `facts`, no collection | OUT | `replay.ts:14-18` |
| `displace` result `{proposals[], moves[]}`, `moves[].changes[]` | `DisplacementProposal`, `CycleMove` | OUT | `displace.ts:20-28` |
| `combineFacts` result `countedPayments`, `flaggedPayments` | `{side,id,amountCents,paidOn}`, `PaymentId` | OUT | `types.ts:303-317` |
| `cycleFacts` result `emailPayments`, `overlays`, `toCheck`, `needsPlacing?`, `manualPayments?`, `withdrawnPayments?` | derived rows | exported | `combine.ts:14-40` |
| Objects iterated by key | `checkFacts`, `decodeDecisionInputs` (`replay.ts:75`), `ROLES = Object.keys(ROLE_DOMAINS)` (`facts.ts:166`); no engine code iterates an input record's keys | | |
| Maps/Sets | internal; see M01.5 | | |

### M01.2 Field tables
"Runtime" = what the code accepts (F1, F2). All TS declarations are `readonly`.

**Compare facts common to the fields below.**
- *Civil date*: `YYYY-MM-DD`, zero-padded, years 0001..9999 when it passed the codec/`isCivilDate`. For that format `<` is calendar order. The engine does not check the format: `"2026-9-3" > "2026-10-01"` under `<` (derived), while `dayNumber`/`addDays` throw `RangeError` on it (`core/civilDate.ts:96-110`). All fixture dates are well-formed (F5).
- *Instant*: any ISO-8601-Z form is an accepted `Instant` (`core/time.ts:31-33`); the module writes `YYYY-MM-DDTHH:MM:SS.sssZ`. `<` is time order only for the canonical form. `2026-03-08T04:59:59Z` text-sorts after `2026-03-08T04:59:59.500Z` (`Z` 0x5A > `.` 0x2E; derived); a date-only text sorts before the same day's timestamp. `context/CONTRACTS.md:54-57` states the obligation to compare only canonical instants (M03).
- *Stored id*: `${installationId}:${kind}:${counter}` (`store/kernel.ts:360-363`, `store/port.ts:48`), unpadded decimal counter; the S-29 test pins "increasing" by `Number(...)` (`testing/storeSuite.ts:1469-1472`). Text order differs from counter order at digit-count changes (`…:10` < `…:9`). Store `list` returns key order = text order (`store/kernel.ts:264`, `store/memory.ts:21`). Test fixtures use `att-1`, `al-1`, `ov-1`.
- *Provisional id*: `@${proposal}:${local}` (`state.ts:10-12`); `refTo` recognizes only `^@(\d+):(\d+)$` (`state.ts:15-18`). `@10:0` < `@2:0` as text.
- *Cents*: any safe integer incl. negative; summed numerically, no sign check. *revision/eventIndex*: numbers, compared numerically; `eventIndex` is also interpolated into `eventKey` (`${eventIndex}:${kind}` or `${eventIndex}:owner`, `decide.ts:83`, `:88`).

**BindingRevisionView** (`types.ts:15-36`; stored `BillEmailBinding`, `records.ts:83-94`)
| Field | Runtime / compare | Used at |
|---|---|---|
| `bindingId`, `billId` (string, required) | any string; text; `cmp` sort keys 1-2 (`owner.ts:103`) | match `===` (`owner.ts:88-89`, `decide.ts:966,969`); `host.find(billId)` (`owner.ts:93`) |
| `revision` (number, required) | any number; numeric (`owner.ts:95`, `:103`) | matched against interpretation's revision (`owner.ts:88`) |
| `current` (boolean) | unchecked; several `current` per `bindingId` accepted | fallback `find(bindingId && current)` (`owner.ts:89`); `earlier` flag (`:95`) |
| `status` | any other value counts as unbound (`owner.ts:77`) | gate |
| `signingDomains` (string[]) | `undefined` or a non-string element throws (`relate.ts:16,24`); empty accepted; compared lower-cased via `Set` | `acceptSigner`, `acceptedSignerOf` |
| `accountSuffix?` | `.trim()` throws on a non-string (`relate.ts:44`); empty accepted | `ruledOut` |
| `autoBasis?`, `directoryEntryId?` | `autoBasis.digest` `===` to amount `templateDigest` (`decide.ts:168`, `:31`); presence only for `directoryEntryId` (`decide.ts:161`) | facts `source`, `templateBinding` |
| `statementSeen`, `probation`, `autoLevel`, `demotedCyclesLeft`, `assumeAutopay`, `rangeIsWholeBill` | `demotedCyclesLeft > 0` (`decide.ts:260`) | facts |
| `senderDomain`, `accountId`, `statementLabel`, `amountLocator` | not read by the engine (grep) | none |
Interpretation binding `{bindingId, revision}` (`types.ts:47`): both required. **Uniqueness:** nothing rejects two views with one `(bindingId, revision)` or two `current` of one `bindingId`; selection is `find`, so the first in array order wins. Observed (run): two views `(bnd-A1,1)` differing only in `signingDomains` gave `verified_accepted` with the accepting view first and `verified_unaccepted` second. An interpretation naming revision 7 when only revision 1 (current) exists is accepted and read as `current` (`owner.ts:95`). Built path producing a repeat: none (F3). Tests: none (F5); revision 1 `current:false` + revision 2 `current:true` (distinct revisions) at `decideCorrections.test.ts:277-279`.

**HostBill / HostOccurrence / host payment** (`ports/host.ts`)
| Field | Runtime / compare | Used at |
|---|---|---|
| `HostBill.billId` | any; text | `host.find` first wins (`owner.ts:93`; `displace.ts:54`; `state.ts:36-38`) |
| `occurrences[].key` | opaque string (`core/types.ts:15`); no code parses it (grep `split`/`indexOf('@')` in `src/engine`: none; fixtures use `<billId>@<dueDate>`); text, tie-break after `dueDate` (`relate.ts:48-51`); displace sorts cycles by key text (`displace.ts:52`) | `find` first wins (`combine.ts:272-277`, `decide.ts:248`, many) |
| `dueDate` | civil date, unchecked | order (`relate.ts:49`, `owner.ts:185`, `displace.ts:56`) |
| `payments[].paymentId` | any; text, tie-break after `paidOn` (`relate.ts:57-60`, `combine.ts:91-92`) | overlay join (`combine.ts:330-332`), pairing |
| `payments[].paidOn`, `amountCents`, `intent` | civil date / any number / union | order, windows, counting |
| `replaces?` | `?? []` (`displace.ts:59`) | first matching successor (`displace.ts:59`) |
**Uniqueness:** nothing rejects a repeated `billId`, occurrence `key` (inside a bill or across bills), `paymentId`, or `dueDate`. Observed (run): two occurrences of one bill with key `bill-A@2026-10-07` (owed 10000 then 5000) made the event resolve as "several" with the same option twice, and the receipt's `match` read `equal` (10000 first) or `above` (reversed). No built path produces it (F3); no test does (F5).

**CycleState** (`records.ts:184-202`): key `occurrence` (string); `billId`, `dueDate`, `cycleRevision`, `planRevision`, `planDigest`, `closedRedacted` required; email fields optional. Engine reads `statementDate`, `closedAsOf`, `balanceAssertion.statementDate` as civil dates (`<`, `>`: `decide.ts:365-395`, `:640`); `holdEndsAt`/`backupReminderAt`/`displacedAt` only for presence/deletion (`state.ts:174-182`). Chosen by `find(occurrence === key)` (`relate.ts:62-64`, `combine.ts:282`); `updateCycle` rewrites the first match only (`state.ts:76-78`); `cycleStateOrNew` throws `Error` when no host occurrence has the key (`state.ts:45`). A repeated `occurrence` in a supplied array is not rejected; the store cannot hold one. Tests: none.

**PaymentAttempt** (`records.ts:112-118`): `id`, `billId`, `revision` (store-managed), `bindingRevision`, `amountCents`, `effectiveDate`, `source`, `lifecycle`, `withdrawnBy?` (defaults `'undo'`, `combine.ts:307`), `linkedPaymentId?`, `endedOn?`, `confirmationNumber?`, `scheduleId?`, `firstShownAt?`, `evidenceIds`, `noticeSentAt?`.
- `id` choices: tie-break `cmp(a.id, b.id)` after `effectiveDate` (`owner.ts:381-384`); `find` first wins (`decide.ts:307,427,436`); `updateAttempt` rewrites **every** element with the id (`state.ts:57-62`); `cycleFacts` builds `new Map(...)` so the **last** wins (`combine.ts:283`). The two disagree on a repeated id.
- `noticeSentAt` is an instant compared as text: `cand.sentAt < a.noticeSentAt` (`owner.ts:579`).
- `confirmationNumber`, `scheduleId`: free text, `===` only, not unique per bill by any rule; `numbered.find(non-ended) ?? numbered[0]` (`owner.ts:437-438`) is the choice rule on a shared number.
No uniqueness check in the engine; the store keys by `id`. No built path or test repeats (F5).

**Allocation** (`records.ts:123-126`): `id`, `billId`, `attemptId`, `occurrence`, `amountCents`, `reversedAt?`, `suspendedAt?`, `mergedAt?`. Several allocations per attempt are normal (a reschedule leaves a reversed and a live one, `decide.ts:840-848`). Choices: `occurrenceOfAttempt` = first *live* in array order, else the **last array element**, not the latest `reversedAt` (`relate.ts:94-98`); `lastHeld` ranks by instant text then id text (`combine.ts:293-298`); displace sorts by id text (`displace.ts:60-61`) and groups in a `Map` in that first-seen order (`displace.ts:74-75`). A store read returns key (text) order, so `…:Allocation:10` precedes `…:Allocation:2`. Uniqueness: M03.

**Overlay** (`records.ts:119-122`): see M04. `id` is never read by the engine; `status` is optional in the record (absent reads as `confirmed` in `cycleFacts`, `combine.ts:335`, and as non-failed in `put_overlay`, `state.ts:209-215`); `effectiveDate` is renamed `paidOn` (`combine.ts:338`); `cycleFacts` keeps only overlays whose `paymentId` is a payment of that occurrence (`combine.ts:330-332`).

**PendingManualPayment** (`records.ts:127-133`): read only in `cycleFacts` (`combine.ts:377-380`): `occurrence === key`, `state === 'recorded'`, `result?.paymentId !== undefined`, yielding `{paymentId, notLinkableTo: countedEmailPayments}`. `operationId` is never read. `heldByBilltap` fills a `Map` by `paymentId` in array order (`combine.ts:205-206`): with two pending records naming one `paymentId`, the last array element's list wins. Not rejected; none in tests.

**ReportedFailure** (`types.ts:71-75`): `billId`, `claim: ClaimView`, `observationId`. **`observationId` is never read** (only type and `inBills` filter, `decide.ts:1001`). Kind must be failed/returned/cancelled (`owner.ts:308-311`). The match is `find` over `[candidate claims, email's other events' claims, then state.reportedFailures in array order]` (`owner.ts:307-313`, `:468-473`); the first match fixes `failedRelation(reported.effectiveDate)` (`:477`). Absent = none (`decide.ts:269`, `owner.ts:311`).

**EngineEvent / interpretation / ClaimView** (`types.ts:39-50`; record `records.ts:100-111`)
- `eventIndex`: `number`; any number (fractions, negatives, NaN) passes `decodeDecisionInputs`. Used as `Map` key (`decide.ts:109-117`), in `eventKey` strings, as `!==` filter (`decide.ts:985`, `owner.ts:97`), in numeric sort (`decide.ts:91-97`).
- `claims` may be empty: `primaryClaim` returns `undefined` (`owner.ts:112-114`) and the candidate resolves null.
- `kind`: `scheduled|received|failed|returned|cancelled|past_due|credit|statement` (`records.ts:102`). `effectiveDate`: civil date. `dateMeaning`: `statementDateOf` reads it (`relate.ts:151-153`).
- `amounts[]`: `claim.amounts.find(a => meanings.includes(a.meaning) && a.currency === 'usd' && a.amountCents !== undefined)` (`relate.ts:141-143`); `anyAmount` = first usable (`:156-158`). With two amounts of one meaning the first in array order is used; `amountCents` absent or currency `unsupported` is skipped. No test has two amounts of one meaning.
- `identifiers[]`: only `meaning === 'biller_account'`, `value.trim()`, in a `Set` (`relate.ts:37-41`).
- **Kind rank.** Defined once as `KIND_RANK`, `engine/owner.ts:68-70`: `statement 0, past_due 1, failed 2, returned 2, cancelled 3, received 4, scheduled 5, credit 6`. **`failed` and `returned` share rank 2**; all other kinds are distinct. Used at `owner.ts:113`, `decide.ts:81`, `:91-97` (`unitRank = [KIND_RANK, eventIndex, 0]`; `compareUnits` uses the first two). A separate `SEVERAL_PRECEDENCE` (`owner.ts:73-75`, all distinct) picks the kind of an event with no single owner (`decide.ts:85-88`). Sorts are stable (ES2019), so ties (same rank and eventIndex) keep input order (derived).
- **Uniqueness (observed, run).** Nothing rejects: (a) two claims of one `kind` in one interpretation: both are decided in input order with the **same** `subject.eventKey` (`0:received`); `replay` of the second proposal rebuilds the first claim (`units.find(kind === claimKind && claim !== null)`, `replay.ts:43`) and returned `auto/R9.same_payment` where the stored decision is `ask/R9.ask` (both proposals' context carries both claims, `claimKind: received`, no index). (b) two events with one `eventIndex`: only the first yields a proposal (units cached by `eventIndex`, `decide.ts:109-117`); the second's claims also leave `emailClaims`/`otherEvents` (`owner.ts:97`, `decide.ts:985`). (c) two identical interpretations in one event: resolves as "several"; `owner.options`/`candidates` list the same `(binding, occurrence)` twice. No built path; no test (F5).

**Verdict signer** (`records.ts:52-59`): the engine reads only `domain`, lower-cased for comparison, `some`/`find` first wins (`relate.ts:16-18`, `:22-25`); `acceptedSigner` stored on the proposal (`decide.ts:534-538`) is that first match's `domain` in the case supplied. `selector`, `decidingSignature`, `keySource` are unread (grep). Repeats not rejected; none in tests.

**Outputs.** `DecisionProposal.subject.eventKey` is unique per call only when no two claims share a kind and eventIndex (see (a), (b)). Provisional ids: `@${proposalIndex}:${local}` with the index `proposals.length - 1` (`decide.ts:123,132`), unique across a call's proposals. `local` used: `create_attempt` 0 (`decide.ts:746,853`), `allocate` 1 (`:750`, `:859`) or 0 (`:728`, `:847`), `put_overlay` 0 (`:329`, `:339`, `:739`); at most one `allocate` per proposal. `candidates`/`options` from several owners: candidate sort `(billId, bindingId, revision)` then cycle order. Displace: cycles sorted by key text, pickers per attempt in first-seen order of allocations sorted by id text, `card.occurrences/options` in the host's `occurrences` order (`displace.ts:73-75`). `CombinedCycle.countedPayments`: BillTap rows in host `payments` order, then email rows sorted `(paidOn, ref)` (`combine.ts:128-133`, `:329`); `flaggedPayments` in host order (`:134`).

### M01.3 Repeat table
| Collection (identifying fields) | Rejected? | Built path produces? | Fixture/test? | Selection on a repeat |
|---|---|---|---|---|
| bindings (`bindingId`,`revision`) | no | none | none | first in array |
| host bills (`billId`) | no | none | none | first |
| occurrences (`key`) | no | none | none | first; duplicated options in "several" |
| host payments (`paymentId`) | no | none | none | each row counted; overlay applies to all |
| cycles (`occurrence`) | no (store: one per key) | none | none | first |
| attempts (`id`) | no (store: one per key) | none | none | `find` first; `updateAttempt` all; `cycleFacts` Map last |
| allocations (`id`) | no (store: one per key) | none | none | `lastHeld` tie `a.id > held.id`; `find` first |
| overlays (`id`; `paymentId`) | `id`: store only; `paymentId`: no | `put_overlay` keeps ≤1 failed and ≤1 non-failed per payment from a conforming state | one confirmed + one failed, 37 calls | M04 |
| pending (`operationId`) | no | none | none | `Map` last by `paymentId` |
| reportedFailures (`observationId`) | no | none | none | first match |
| events (`eventIndex`) | no | none | none | first wins, others dropped |
| interpretations (`bindingId`,`revision`) | no | none | none | duplicated candidates |
| claims per interpretation (`kind`) | no | none | none | all decided, same `eventKey`; replay picks the first |
| amounts per claim (`meaning`) | no | none | none | first |
| verifiedSigners (`domain`) | no | none | none | first |
| closure date lists | `bankingCalendar` de-duplicates and refuses a date in both (`core/bankingCalendar.ts:89-110`) | n/a | n/a | n/a |

### M01.4 Contradictions and disconfirming checks
- `context/CONTRACTS.md:54-57` (compare only canonical instants) has no engine-boundary enforcement (M03).
- `sentAt` is optional on the engine input (`types.ts:94`) and required on the stored `Observation` (`records.ts:95-99`); the engine handles absence (`decide.ts:104`).
- Search for any engine uniqueness check (`new Set(`, `size !==`, `duplicate` in `src/engine`): only output de-duplications (`owner.ts:680`, `decide.ts:674`). `store/kernel.ts:200-201` refuses a repeated decision id in one commit (not an engine collection).

### M01.5 Order and choice sites (derived by grep of `.find(`, `.sort(`, `[0]`, `.pop()`, `new Map(`, `new Set(` in `engine/*.ts`)
Explicit sorts: `decide.ts:81,107,119,127`; `owner.ts:103,113`; `relate.ts:48-51,57-60`; `owner.ts:381-384`; `combine.ts:91-92,216-221,329`; `displace.ts:52,60-61`; default `.sort()` at `decide.ts:654`, `owner.ts:501,732`.
Array-position choices (no sort): bindings (`owner.ts:88-89`), host bills/occurrences (`owner.ts:93`, `combine.ts:272-277`), cycles (`relate.ts:62-64`), attempts by id, `occurrenceOfAttempt` (`relate.ts:94-98`), amounts (`relate.ts:141-158`), `verifiedSigners` (`relate.ts:16-25`), `reportedFailures` (`owner.ts:468`), `overlayFor`/`correctionFor` (M04), last-wins Maps `attemptsById` (`combine.ts:283`), `notLinkable` (`:205-206`), `pairEnded` (`:98-101`), displace `successor` (`displace.ts:59`), `decide.ts:676`, `:907`, `attemptIds[0]` (`decide.ts:254,347,424,587,715`), `same[0]` (`owner.ts:454-456`), `tied[0]` (`:497`), `refunded[0]` (`:728`), `occurrences[0]` (`:681`), `opened[0]`/`open[0]` (`:266-268`, `:544-548`).

**Reach (M01).** Collections and fields: enumerated from the type and record declarations and the engine readers. Runtime-absence behavior: derived from reading (which line throws or substitutes), not executed per field; items marked "run" were executed. Repeats: observed (F5 audit and run probes).
**Coverage (M01).** Read in full: `engine/types.ts`, `state.ts`, `displace.ts`, `replay.ts`, `combine.ts`, `relate.ts`, `owner.ts`, `decide.ts` (all 1007 lines), `facts.ts` (domains/`checkFacts`), `records/records.ts`, `schema.ts`, `codec.ts`, `ports/host.ts`, `core/types.ts`, `time.ts`, `civilDate.ts`. `engine/rules.ts` read to line 80 only (it reads `OutcomeFacts` only). Greps over `src/`: `reversedAt|mergedAt|suspendedAt`, `overlay|Overlay`, `stableStringify`, `canonicalInstant|isInstant|…`, `provisionalId|refTo|refId`, `selector|verifiedSigners`, `.sort(|localeCompare|.pop()|[0]`, `.find(|.some(|new Map|new Set|Object.keys`, `from '.*engine'`, `split(|indexOf('@`. Tests: full `src/engine/__tests__` run under audit (F5); `store`, `records`, `testing/storeSuite.ts` by grep and cited ranges. Git history not needed.

---

## M02. `stableStringify` (`core/digest.ts:161-224`)

**Implementation.** `stableStringify(v) = write(v, new Set())` (`:170-172`). `write`: `null` → `null`; boolean; number: non-finite throws `TypeError` (`:180`) else `JSON.stringify` (`:181`); string → `JSON.stringify` (`:183`); any other `typeof` (undefined, function, symbol, bigint) throws `TypeError`, top level included (`:186-187`). Objects: ancestor-set cycle check (`:190-191`, entry removed on exit `:222`, so shared non-cyclic references are written twice and accepted). Arrays: throws if `Object.keys(arr).length !== arr.length` (extra enumerable props **or holes**) or any own symbol (`:194-196`); an explicit `undefined` element throws (`:199-201`); order kept. Non-arrays: prototype must be `Object.prototype` or `null` (`:206-209`); own symbol keys throw (`:210-212`); keys `Object.keys(...).sort()` (UTF-16 code-unit order, enumerable own string keys), `undefined`-valued properties omitted (`:215-217`).

**Behavior (run, verbatim results).**
| Input | Result |
|---|---|
| key order | sorted at every depth; insertion order irrelevant; `{"10","9","2","a","B"}` → `10, 2, 9, B, a` (text order, not numeric) |
| arrays | order kept; `[null]` ok; `[undefined]` TypeError; hole `[1,,3]` TypeError via the extra-properties branch (the hole message at `:201` is reachable only for explicit `undefined`); subclass accepted; non-enumerable extra property ignored |
| `{a:undefined,b:1}` / `{a:undefined}` | `{"b":1}` / `{}` |
| `-0` | `0` |
| `NaN`, `±Infinity` | TypeError |
| numbers | `JSON.stringify` of the double: `9007199254740993` is already `…992` when parsed (one value, one text); `1e21` → `1e+21`; `1e-7`; `0.1+0.2` → `0.30000000000000004`; distinct doubles differ in text except `-0`/`0` |
| strings | `"`, `\`, C0 controls escaped; DEL (U+007F), U+2028, non-ASCII, astral written raw; lone surrogates written as `\ud800` escapes (so distinct from a literal backslash-u text); no Unicode normalization (NFC and NFD forms differ) |
| key order, astral | `a` < `😀` (U+1F600) < `￿` (UTF-16 order, not code-point order) |
| `Date`, `Map`, `Set`, class instance, `RegExp`, `Error`, boxed `String`, typed array | TypeError "only plain objects and arrays" |
| `Object.create(null)`, frozen object, `Proxy` of a plain object | accepted; same text as the equal plain object |
| getter property | invoked (`{get a(){return 7}}` → `{"a":7}`); a throwing getter propagates its own error (`RangeError: boom` observed), not `TypeError` |
| symbol key (enumerable or not) | TypeError |
| non-enumerable string property | ignored |
| `toJSON` method | not called (function value → TypeError) |
| own `"__proto__"` key (from `JSON.parse`) | written as an ordinary key |
| cycle (object or array) | TypeError |
| 100000-deep nesting | `RangeError: Maximum call stack size exceeded` (threshold not measured) |

**Can it throw?** Yes: `TypeError` for the refused kinds, `RangeError` on stack exhaustion, and any error a getter or `Proxy` trap throws. It never returns text for a refused value.
**Different values, identical text (observed):** `{a:undefined}` and `{}`; `-0` and `0`; null-prototype and plain object; a non-enumerable string property present or absent; a getter versus a data property; shared sub-object versus copies. **Equal values, different text:** for plain JSON only array order (intended) and Unicode normalization of strings; key order never matters; `1`, `1.0`, `1e0` give one text.

**Tests that pin it.** `core/__tests__/digest.test.ts:117-162` (sorting, nesting, arrays, `undefined` omission, empty object, scalars; insertion-order independence `:133-141`; refusals `:142-157`: top-level `undefined`, `[1, undefined]`, hole, `NaN`, `Infinity`, bigint, `Map`, array with extra property, symbol key, cycle; `-0`, escaping, null prototype `:158-161`). Not pinned: getters, `Proxy`, deep nesting, `Date`/`Set`/class instance individually, `toJSON`, non-enumerable properties, lone surrogates, astral key order, array subclasses. `records/__tests__/codec.test.ts:108`, `:264` compare two encodings; `core/__tests__/bankingCalendar.test.ts:185-220` pins the calendar `version` (deterministic, changes with closures, input order and repeats do not change it).

**Every caller in `src` (non-test) and what the output feeds.**
1. `store/kernel.ts:52` (`identitySaltOf`): `sha256Hex(stableStringify({installationId, storeNonce, storeEpoch}))` (strings and an integer) → `StoreMeta.identitySalt` (`store/kernel.ts:60`, `:371`; `records.ts:278,293`): a stored value; the only readers in `src` are the store and tests.
2. `core/bankingCalendar.ts:110`: `sha256Hex(stableStringify({added, removed}))` over two sorted de-duplicated validated civil-date arrays (`:89-93`) → suffix of `BankingCalendar.version` (`fed-holidays-1+<hex>`), a returned value. **No engine code reads `calendar.version`** (grep `\.version` in `src/engine`: only `replay.ts:70`, an unrelated field); `DecisionContext` stores the closure lists, not the version (`types.ts:276`). `context/CONTRACTS.md` states an obligation that decisions store `version`; the built `DecisionContext` has no such field.
3. Tests only: `digest.test.ts`, `codec.test.ts`.
No caller uses it to order records, build `Decision.contentDigest` (supplied by callers; `store/port.ts:15`, `store/kernel.ts:206,422` only compare), build `planDigest` (`store/kernel.ts:340` copies a supplied value), or test equality in the engine. `src/engine` has zero references to `stableStringify` or `sha256Hex`.

**History.** `git log -- src/core/digest.ts`: `1767dfe` (S1 build), `6098d25`, `aa10480`. At `1767dfe` arrays used `obj.map(...).join(',')` (a hole would have written `[1,,3]`); `6098d25` replaced it with an indexed loop refusing holes and `undefined`; `aa10480` added the extra-array-property and symbol-key refusals.

**Reach.** Implementation observed and read in full (one 55-line function). Table: observed by running each case. "All plain JSON data" is derived from the source (only the `-0` collapse and `undefined` omission lose information). Callers: enumerated by grep over all of `src/`.
**Coverage (M02).** `core/digest.ts` in full; grep `stableStringify` over `src/` including tests; `digest.test.ts`, `codec.test.ts` (cited lines), `bankingCalendar.test.ts:185-220`; git history of `digest.ts` (3 commits). Surprise: the engine does not use it at all.

---

## M03 (C, assumption). Allocation instants and ids

**Exists differently.** Two writers of `reversedAt`/`suspendedAt` (via one reducer), time from an injected parameter, no engine normalization or validation, no monotonicity guard across allocations, and `mergedAt` has no writer at this revision.

**Writers and time source.**
| Field | Writer | Time source | Guard |
|---|---|---|---|
| `reversedAt` | `applyChanges` `reverse_allocation` (`state.ts:128-130`) `a.reversedAt = c.at` | the change's `at` | none: unconditional overwrite (run: re-applying with an earlier `at` replaced the value) |
| ↳ emitted by | `correctionChanges` (`decide.ts:324-326`), all allocations of the failed/cancelled attempt with `reversedAt === undefined` (suspended ones included) | `env.now.device` = `DecideInput.now.device` (`types.ts:87-90`) | skips already reversed |
| ↳ emitted by | `scheduledChanges` reschedule branch (`decide.ts:840-842`) | `env.now.device` | `reversedAt === undefined` |
| `suspendedAt` | `applyChanges` `suspend_allocation` (`state.ts:131-133`) | the change's `at` | none (overwrite) |
| ↳ emitted by | `displace` (`displace.ts:79`) for live allocations of a displaced cycle's payments | `DisplaceInput.now` (`displace.ts:18`), caller-supplied | only `live(a)` ones (`displace.ts:37`, `:60`) |
| `mergedAt` | **none** | n/a | n/a |
`mergedAt`, three distinct searches: (1) grep over non-test `src`: only the schema (`records.ts:125`) and readers (`displace.ts:37`, `relate.ts:96`, `combine.ts:296,303,317`); (2) the `Change` union (`types.ts:108-209`) has no merge variant (grep `merge` in `src/engine`: none); (3) the `applyChanges` switch (`state.ts:82-223`) has no case setting it. Tests set it by hand (`reviewCycle3.test.ts:112`, `decideCombined.test.ts:30`, `combined.test.ts` several, `storeSuite.ts:1277`). This is "no writer at this revision", not proof none is planned.
Source class: an injected parameter of the call, not a claim date, not evidence, not a clock read in the engine (grep `Date`/`systemClock` in `src/engine`: none; `core/systemClock.ts` is the only clock reader). `now.anchored` is carried but never read by the engine.

**Normalization / validation.**
- Engine write: none. Run: `decide` with `now.device = "NOT-AN-INSTANT"` produced `{kind:'reverse_allocation', at:'NOT-AN-INSTANT'}` and `applyChanges` set `reversedAt` to it.
- Acceptance of supplied state/input by `decide`, `replay`, `displace`: none (F1; `replay.ts:74-80` checks arrays only).
- Where it exists: codec `instant` schema (`records/schema.ts:67-69`) canonicalizes on `encode`/`decode` of an `Allocation` record (`records.ts:125`); `core/time.ts:68-70` `canonicalInstant`. No engine entry point calls the codec (F3).
- `context/CONTRACTS.md:54-57`: "**Obligation:** store and compare only canonical instants (convert with `canonicalInstant` at every boundary that receives one)"; `:117`: "instants are always written canonically". Code enforcing it: the codec (`schema.ts:67-69`) and `systemClock.now()` (`core/systemClock.ts:13`). Nothing at the engine boundary. Tests: `core/__tests__/core.test.ts:49-55,79`, codec round-trips; no engine test feeds a non-canonical instant (F5).

**Can a later write be earlier than a stored one?**
- Same allocation: `decide`/`displace` do not rewrite a set value (guards above); `applyChanges` does (run). Nothing clears a value.
- Different allocations: yes. `at` is the deciding call's device time and no code compares it to any stored instant, so a device clock that moves back or a call decided with an older `now` writes an earlier value than another allocation's; nothing prevents it. One `decide` call uses one `now.device` for all its writes, so several allocations of one attempt can get identical `reversedAt` (e.g. reschedule in two proposals).
- A suspended allocation can later be reversed (`reversedAt === undefined` is the only decide guard): one record can hold both.

**Consumer of the instants.** `cycleFacts` (`combine.ts:293-298`): `rank = '￿'` when neither `reversedAt` nor `mergedAt` is set, else `reversedAt ?? mergedAt`; greatest rank by `>`, ties by `a.id > held.id` (text). Run, two reversed allocations of one failed attempt: `reversedAt` `2026-10-20` versus `2026-10-20T00:00:00.000Z` (one moment) selected the canonical one in both array orders; with equal canonical instants ids decide: `al-1`/`al-2` → `al-2`; `al-9`/`al-10` → `al-9` (text order though `al-10` is the later counter); `@10:0`/`@2:0` → `@2:0`. `occurrenceOfAttempt` (`relate.ts:94-98`) ignores instants: first live in array order, else the last array element.

**Allocation ids.** Stored: `store.newId('Allocation')` → `${installationId}:Allocation:${counter}`, counter from `StoreMeta.idCounters`, incremented in the transaction (`store/kernel.ts:360-364`; `store/port.ts:48`); pinned distinct and increasing per kind by `storeSuite.ts:1448-1480` (S-29). In a `decide` call: `provisionalId(proposal, local)` (`state.ts:10-12`, `:123-127`), proposal = index in the call's list (`decide.ts:123,132`), at most one `allocate` per proposal (`local` 0 or 1): unique within a call. The renaming to `${decisionId}:${local}` named at `state.ts:9` is not in this revision. The hypothetical-state path uses proposal `-1` (`decide.ts:429`), ids `@-1:n`, which `refTo` does not read as provisional. Two allocations sharing an id: (a) in the store, no (key = id; `put` over an unread stored record throws, `store/kernel.ts:295`; within one transaction a second `put` overwrites); (b) in state handed to the engine, nothing rejects it: `updateAllocation` rewrites all of them (`state.ts:64-71`), `find` takes the first, and `lastHeld` keeps the first iterated (`a.id > held.id` is false on equality); (c) from a built code path: none; (d) fixtures/tests: none (F5, 0 duplicate allocation ids).

**Reach.** Writers: enumerated (every hit of the three field names classified). Validation: excluded in the engine (every entry point read), present only in the codec. Cross-allocation monotonicity: derived from guards, observed by run. Id uniqueness: enumerated for built paths, observed for fixtures.
**Coverage (M03).** greps over `src/`: `reversedAt|mergedAt|suspendedAt|reverse_allocation|suspend_allocation`, `canonicalInstant|isCanonicalInstant|isInstant|compareInstants|parseInstant|instantToMs`, `newId|idCounters`, `provisionalId|refTo|refId`, `'@[0-9]`, `merge`, `now.device|anchored`, `Date|systemClock`; reads of `state.ts`, `displace.ts`, `combine.ts:280-382`, `relate.ts:94-98`, `store/kernel.ts:285-365`, `store/port.ts`, `schema.ts`, `core/time.ts`, `systemClock.ts`, `context/CONTRACTS.md:45-60,108-122`; tests `core.test.ts`, `decideCorrections.test.ts:22` (pins `at: now`), `displace.test.ts:21,276`, `storeSuite.ts:1249-1280,1448-1480`.

---

## M04 (I, joint consistency). Overlays of one payment

**Writers.**
1. `put_overlay` in `applyChanges` (`state.ts:200-218`) is the only engine writer. Emitted by: `correctionChanges` when a failure ties to an email attempt that is one transfer with a user entry (`decide.ts:327-332`, `failed`, `failedOn = claim.effectiveDate`); `entryCorrectionChanges` for a failure tied to the user's own entry (`decide.ts:337-342`, `failed`); R9.user_payment (`decide.ts:736-742`, `confirmed`, no `failedOn`). The change carries `billId`, `paymentId`, `status`, `failedOn?`, `evidenceIds`: **no amount, no date** (`types.ts:200-208`).
2. `put_overlay` semantics (`state.ts:200-218`): builds `{id @p:l, billId, paymentId, evidenceIds (copy), status, decisionId: null, failedOn?}`; copies `amountCents` and `effectiveDate` from **every** existing overlay of the payment in array order, last in array order wins per field, any status (`:210-214`); removes every existing overlay of the payment whose failed-ness equals the new one's (absent `status` counts as not failed) (`:215`); appends the new one (`:216`). The replaced overlay's `evidenceIds`, `failedOn`, `decisionId`, `id` are not carried. Run: `[confirmed 9000]` + put failed → `[confirmed 9000, failed 9000]`; `[confirmed, failed]` + put failed again → the failed one replaced, confirmed kept; `[A 9000, B 7000]` + put confirmed → one overlay with `7000`; `[B, A]` → `9000`.
3. Other writers: none in non-test `src` (`store/effects.ts:119-123` only raises the bill on an Overlay write). **Nothing writes `Overlay.amountCents` or `effectiveDate` except the carry in 2**; they originate only in supplied state (fixtures, host side, or a later layer). The store lets any number of Overlay records with one `paymentId` coexist (key = `id`, no uniqueness rule).
4. Entry points accepting overlays: `decide`, `replay` (`ctx.state.overlays`, arrays only), `applyChanges`, `combineFacts`/`combineCycle` (`app/types.ts:80-87`). `displace` does not read overlays.
**Can two overlays of one payment hold different amounts or dates?** In a state an entry point accepts: yes (not rejected anywhere). In a state the built code produces from a state with at most one overlay per (payment, failed-ness) and agreeing values: no, because the new overlay carries the last amount/date and removes its same-status predecessor; the other-status overlay keeps its own value, which equals the carried one only if all older overlays agreed (derived from `state.ts:200-218`; excluded for states that already disagree). Tests: no test has two overlays of one payment with different amounts, dates, or two failed overlays (F5).

**Fields.** `id`, `billId`, `paymentId`, `evidenceIds`, `amountCents?`, `effectiveDate?` (user's corrected date; mapped to `paidOn`), `status?` (absent = confirmed), `failedOn?`, `decisionId` (`string|null`) (`records.ts:119-122`). `cycleFacts` keeps array order, maps `status ?? 'confirmed'`, `effectiveDate → paidOn`, drops overlays whose payment is not in the occurrence (`combine.ts:330-341`; run).

**Readers.**
| Reader | Rule | Position-dependent when |
|---|---|---|
| `correctionFor` (`combine.ts:47-57`) | per field, last element in array order that has the field, any status | two overlays carry the field with different values |
| `overlayFor` (`combine.ts:60-70`) | first failed in array order, else the last element | two failed overlays; or no failed and the last element differs in fields |
| `combineFacts` (`combine.ts:103-121`) | amount/date from `correctionFor`; `failed`, `failedOn` from `overlayFor`; `hasOverlay` and `amountChanged` from that single overlay only (`:119-120`) | see table below |
| `emailHeldByBilltap`/`heldByBilltap` (`combine.ts:187-232`) | amount/date `correctionFor`; `hasOverlay`/`counts` `overlayFor` | `hasOverlay` flips with the chosen overlay |
| `entryNow` (`owner.ts:319-322`) | `correctionFor` | as `correctionFor` |
| `entryEnded` (`owner.ts:334-339`) | `overlayFor`; failed → its `failedOn` (may be `undefined`), else linked ended pair, else `null` | two failed with different/absent `failedOn` |
| `cycleFacts`, `contextOf` (`decide.ts:999`) | copy in array order | n/a |
| `put_overlay` (`state.ts:210-216`) | last-wins carry; removes same-failed-ness | older overlays disagree |

**Combination results (run).** A = confirmed 9000, 10-04; B = confirmed 7000, 10-05; C = confirmed, no fields; F1/F2 = failed `failedOn` 10-08/10-09; F3 = failed, no `failedOn`; Fx = failed 10-08 with amount 8000. Host payment 10000 on 10-03, owed 10000.
| Overlays | `overlayFor` | `correctionFor` | Result |
|---|---|---|---|
| [A,B] / [B,A] | B / A | 7000,10-05 / 9000,10-04 | counted 7000, remaining 3000 / counted 9000, remaining 1000: differs by position |
| [A,C] / [C,A] | C / A | 9000,10-04 both | counted 9000 both; remaining 0 / 1000: `hasOverlay` and `amountChanged` false/true change `stillSettles` (`combine.ts:249-260`); an equal-amount email payment pairs with the entry in [A,C] (`heldBy` `[["e1","p1"]]`) but not in [C,A] (`[]`): differs by position with agreeing values |
| [A,A] | A | same | none |
| [F1,F2] / [F2,F1] | F1 / F2 | none | `entryEnded` 10-08 / 10-09; with a balance statement `asOf 10-08` the add-back (`combine.ts:150-157`, `failedOn > asOf`) gives remaining 0 / 10000: differs by position |
| [F1,F3] / [F3,F1] | F1 / F3 | none | `entryEnded` `"2026-10-08"` / `undefined`; add-back at `asOf 10-05`: remaining 10000 / 0: differs by position |
| [A,F1] / [F1,A] | F1 both | 9000,10-04 both | counted none; no position dependence found (`overlayFor`, `entryEnded`, balance remaining 9000 both) |
| [C,F1] / [F1,C] | F1 both | none | same |
| [A,Fx] / [Fx,A] | Fx both | 8000 / 9000 | the failed overlay's amount counts; add-back amount = corrected amount (`combine.ts:153-154`): 8000 vs 9000 where an add-back applies: differs by position |
Tests: `reviewCycle5.test.ts:57-65` pins "a failed overlay counts the entry for nothing whatever the overlays' order" for `[failed, confirmed]`/`[confirmed, failed]` without amounts; `reviewCycle10.test.ts:44-47` pins `[confirmed 9500, failed]` add-back 9500. No test orders two overlays that disagree on amount, date or `failedOn`.

**Coupling rule as built.** A failed overlay anywhere makes the entry failed (`combine.ts:66`); amount and date are a field-wise last-in-array merge over all overlays including failed ones; `failedOn`, `hasOverlay`, `amountChanged` come from one chosen overlay. Results are position-independent exactly when overlays do not disagree on a consumed field, and position-dependent when they disagree in amount, date, or presence/value of `failedOn`, or when an overlay without amount/date is last ([A,C]).

**Reach.** Writers and readers enumerated (grep + read of every hit). Table observed by running the functions on those arrays. "Built code does not produce disagreeing overlays" is derived for conforming starting states.
**Coverage (M04).** greps `overlay|Overlay|put_overlay` over `src/` non-test and `engine/__tests__`; reads of `state.ts`, `combine.ts`, `owner.ts:315-340`, `decide.ts:314-351,736-742`, `records.ts:119-122`, `store/effects.ts:105-130`, `app/types.ts:80-88`; probes in `/tmp/ep-copy`; F5 audit.

---

## Cross-mission discoveries
1. Array order is an input to several engine readers with no sort: `occurrenceOfAttempt` (last array element when no allocation is live, `relate.ts:97`), `overlayFor`/`correctionFor`, `bindings.find`, `host.find`, `amounts.find`, `verifiedSigners.find`, `reportedFailures.find`. A store read returns key order, which is text order of ids.
2. Two readers of one collection disagree on a repeated attempt id: `state.attempts.find` (first) versus `new Map(...)` in `cycleFacts` (last, `combine.ts:283`).
3. `replay` does not identify its claim when two claims share a kind: the stored context carries no claim index; replay reproduces the first (M01(a), run: recorded `ask/R9.ask`, replayed `auto/R9.same_payment`).
4. Same-`eventIndex` events are silently collapsed and duplicate interpretations doubled (M01(b),(c), run).
5. `Allocation.mergedAt` has no writer but three readers and fixtures (M03); `now.anchored` is carried and unused; `calendar.version` is not stored in `DecisionContext` (M02).
6. Nothing outside `src/engine` calls the engine at this revision (F3).

## Partial or `trail cold`
None cold. Open points inside answered missions: M01 runtime-absence per field is derived from reading; M03 `mergedAt` writer absent at this revision (settling observation: the layer that maps `Change`s to store writes, not in `src`); M02 stack-depth threshold not measured.

## Memory-derived content
None of this report used the user's memory; nothing new worth saving.
