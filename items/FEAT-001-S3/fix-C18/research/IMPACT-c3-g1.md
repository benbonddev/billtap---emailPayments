NOTE ON DELIVERY. The skill asks for out/REPORT.md, out/FOLLOWUP.md and out/RESULT.md. This session's rules forbid writing report files, and my Write of REPORT.md was refused with the same instruction, so nothing was written to out/. The three files' contents follow in full: persist them verbatim if the workflow needs the files. The source repositories are untouched (git status clean). The disposable copy /tmp/ep-copy, where I ran the granted reproductions, has been deleted.

=== RESULT.md ===
verdict: complete
Summary: M01 to M06 are answered against their type contracts. Unresolved items, each with the observation that would settle it, are listed at the end of REPORT. No further missions are requested beyond FOLLOWUP.

=== FOLLOWUP.md ===
None.

=== REPORT.md ===

# Group 1: record shapes, value formats and serialization (M01 to M06)

Revision read: /home/claude/billtap---emailpayments-src/src and .../context at f91b06bc17197723cd85dcfa5470a7666c38262e (working tree clean). Paths are relative to /home/claude/billtap---emailpayments-src/ unless prefixed `design:` (= /home/claude/billtap---emailpayments-design/).

Reach words follow the design contract: observed, enumerated, derived, excluded, unresolved. "Reproduced" means a granted run in the disposable copy: a git archive of the revision, `npm ci`, then `npx jest` on throwaway test files (repro, repro2, repro3) that existed only in the copy.

Three framing facts apply to every mission.

1. **No application layer exists in `src`.**
   - `src/app/types.ts` is declarations only; its header says the behaving layer "is S6's" (types.ts:3-4). There is no `src/index.ts`.
   - Outside tests nothing calls `decide`, `replay` or `displace` (grep of `decide(`, `replay(`, `displace(`: only engine definitions and `__tests__`).
   - So every producer of engine input lies outside the repositories: the host read, binding views, events, the stored-record-to-`EngineState` mapping, and the clock value.
   - Where a producer matters, `context/` and design-copy statements are labeled **documentation**.
2. **The engine validates almost nothing.**
   - The only non-test `throw`s in `src/engine` are rules.ts:218 (table not exhaustive), replay.ts:58 (stored inputs give no such unit) and state.ts:45 (`cycleStateOrNew`: no occurrence in the host read).
   - The only input check is `decodeDecisionInputs` (replay.ts:67-86). It checks top-level key counts, array-ness of seven state parts and `typeof eventIndex === 'number'`, then casts.
   - The strong validators are the record schemas (`src/records/schema.ts`). They run at the store boundary (`encode`/`decode`, codec.ts), not in the engine.
   - Date helpers throw `RangeError` only on code paths that call them (M03).
3. **Array position matters wherever a collection is read with `find`, first-of-filter or a last-wins loop.** The combined list is under "Cross-mission discoveries".

---

## M01 (B, contract): shape of every collection the engine reads

**Answer.** The shapes exist as TypeScript types. A record gets schema validation only when it passes through the store. Nothing validates at the engine's entry.

Reach:
- Type definitions: **enumerated** (each read in full).
- Which fields the engine reads: **observed** (grep of each field name over non-test `src/engine/*.ts`).
- Presence and uniqueness consequences: **derived**.
- Producers outside `src`: **unresolved**.

### Entry points and input types

| Entry | Input type | Defined |
|---|---|---|
| `decide(input)` | `DecideInput extends EngineState`, plus `observation`, `events`, `copyOf`, `freshness`, `calendar`, `homeZone`, `now` | engine/types.ts:92-102 |
| `EngineState` | required arrays `bindings, host, cycles, attempts, allocations, overlays, pending`; optional `reportedFailures?` | engine/types.ts:53-69 |
| `replay(verdict, inputs)` | `Verdict`; `DecisionInputs {version:1, facts: OutcomeFacts, context: DecisionContext}` | replay.ts:24; engine/types.ts:253-280 |
| `displace(input)` | `DisplaceInput {cycles, allocations, attempts, watchRead: HostBill[], window{from,through}, today, now}` | displace.ts:9-18 |
| `applyChanges(state, changes, proposal)` | `EngineState`, `Change[]`, number | state.ts:49 |

`DecisionContext` is built by `contextOf` (decide.ts:964-1004). Its fields:
- `eventIndex`, `kind:'claim'`, `interpretations`, `claimKind|null`.
- `unitOwner`: `{kind:'single', bindingId, revision}` or `{kind:'several'|'none'}`.
- `observation {id, location, setAside:boolean, sentAt?}`, `otherEvents`, `copyOf`, `freshness`, `calendar`, `homeZone`, `now`.
- `state`: an `EngineState` filtered to the candidate bills' records.

`Decision.inputs` is stored as plain JSON (records.ts:150-151, schema `json` at schema.ts:175-199): finite numbers only, `undefined` properties dropped, keys sorted, `__proto__` refused.

### Record shapes (type, optionality)

Persisted types come from records.ts. `obj` refuses unknown fields at any depth (schema.ts:130-148). A property whose value is `undefined` counts as absent (schema.ts:139). `opt` marks optional (schema.ts:83-85). `int` and `cents` accept any safe integer, so negatives and `-0` pass (schema.ts:50-55).

- **PaymentAttempt** (records.ts:112-118)
  - Required: `id`, `billId`, `revision:int`, `bindingRevision:int`, `amountCents:int`, `effectiveDate`, `source` (scheduled|reported|recorded|assumed|manual), `lifecycle` (scheduled|accepted|failed|cancelled|withdrawn), `evidenceIds:string[]`.
  - Optional: `withdrawnBy`, `linkedPaymentId`, `endedOn`, `confirmationNumber`, `scheduleId`, `firstShownAt`, `noticeSentAt`.
  - Key is `id` (records.ts:254-274).
- **Allocation** (records.ts:123-126)
  - Required: `id`, `billId`, `attemptId`, `occurrence`, `amountCents`.
  - Optional instants: `reversedAt`, `suspendedAt`, `mergedAt`.
  - A live allocation has none of the three (documentation: design 08_HANDOFF.md:198).
- **Overlay** (records.ts:119-122)
  - Required: `id`, `billId`, `paymentId`, `evidenceIds`, `decisionId: string|null` (may be null).
  - Optional: `amountCents`, `effectiveDate`, `status` (confirmed|failed), `failedOn`.
  - It has no occurrence field.
  - The engine reads `paymentId`, `status` (absent is read as 'confirmed', combine.ts:335), `amountCents`, `effectiveDate` (read as `paidOn`, combine.ts:338), `failedOn`, and `billId` (decide.ts:970).
  - It never reads `evidenceIds` or `decisionId`.
- **CycleState** (records.ts:184-202)
  - Required: `occurrence` (the key), `billId`, `dueDate`, `closedRedacted`, `cycleRevision:int`, `planRevision:int`, `planDigest`.
  - Optional:
    - `statementDate`
    - `expected{amountCents, basis, decisionId|null}`
    - `minimumDue{amountCents, decisionId|null}`
    - `settledAmount{amountCents, basis user|assumed_from_range, decisionId|null, replacedCents}`
    - `closedBy` (nothing_due|settled_per_statement|skipped)
    - `closedAsOf`
    - `balanceAssertion{amountCents, statementDate, decisionId|null}`
    - `openRedacted{paymentsToCheck}`
    - `holdEndsAt`, `backupReminderAt`, `displacedAt`
- **PendingManualPayment** (records.ts:127-133)
  - Required: `operationId` (key), `billId`, `occurrence`, `amountCents`, `amountSource`, `countedEmailPayments:string[]`, `paidOn`, `paidAt`, `timeZone`, `settlementIntent`, `expectedFingerprint`, `state` (saving|recorded|already_paid|refused), `decisionId|null`.
  - Optional: `result{paymentId?, reason?}`.
  - The engine reads only `occurrence`, `state==='recorded'`, `result.paymentId`, `countedEmailPayments` (combine.ts:377-380) and `billId` (decide.ts:1000).
  - `operationId`, `paidOn`, `paidAt`, `amountCents` are not read.
- **Binding.** The engine reads the `BindingRevisionView` (engine/types.ts:15-37), not the `BillEmailBinding` record (records.ts:83-94, keyed by `id`, with `revision`).
  - Required: `bindingId`, `billId`, `accountId`, `revision:number`, `current:boolean`, `status` (active|broken|paused), `senderDomain`, `signingDomains:string[]`, `statementSeen`, `probation`, `autoLevel` (ask|auto), `demotedCyclesLeft` (0|1|2), `assumeAutopay`, `rangeIsWholeBill`.
  - Optional: `accountSuffix`, `amountLocator`, `statementLabel{label,meaning,confirmed}`, `autoBasis{templateId,digest}`, `directoryEntryId`.
  - No constructor from the record to the view exists in `src`.
  - Documentation: the caller supplies every revision an interpretation names (design S3 notes :45, :62-63).
  - Read by the engine: `signingDomains`, `accountSuffix`, `autoBasis`, `directoryEntryId`, `statementSeen`, `probation`, `autoLevel`, `demotedCyclesLeft`, `rangeIsWholeBill`, `current`, `status`, `revision`, `bindingId`, `billId`.
  - Not read: `accountId`, `senderDomain`, `amountLocator`, `statementLabel`, `assumeAutopay`.
- **Host** (ports/host.ts:6-58, types only; the adapter is outside `src`)
  - `HostBill {billId, billName, status, captureComplete, amount{kind fixed|varies|unset, rangeCents?}, cardTarget?, lastPaid{amountCents,paidOn}|null, recurrence{frequency, cycleDays:number}, debt{...}|null, occurrences}`.
  - `HostOccurrence {key, fingerprint, dueDate, owedCents, remainingCents, reconciled, uncertain, state open|settled|canceled, deferred, cancelling, payments[{paymentId, amountCents, paidOn, intent}], blockedBy|null, userPaymentCeilingCents|null, replaces?: string[]}`.
  - Read by the engine:
    - `billId`.
    - `status` (only displace.ts:54).
    - `captureComplete` (decide.ts:156).
    - `amount.kind`, `amount.rangeCents`, `cardTarget`.
    - `lastPaid.amountCents` (relate.ts:189-190, 207).
    - `recurrence.frequency` and `recurrence.cycleDays` (relate.ts:77).
    - Occurrence `key`, `dueDate`, `owedCents`, `remainingCents`, `reconciled`, `uncertain`, `state`, `deferred`, `cancelling`, `payments[]`, `replaces` (displace.ts:59).
  - Not read: `billName`, `fingerprint`, `blockedBy`, `userPaymentCeilingCents`, `debt` (including `balanceRevision` and `balanceAsOf`), `lastPaid.paidOn`.
- **ReportedFailure** (engine/types.ts:71-75): `{billId, claim: ClaimView, observationId}`. The collection is optional. The engine reads `billId` and `claim` (owner.ts:307-313; decide.ts:269); `observationId` is never read.
- **Verdict** (records.ts:52-61)
  - Required: `class` (verified|not_qualifying|unsigned|key_unavailable|key_retired|failed), `reasonCodes`, `verifiedSigners:{domain,selector}[]`, `verifiedAt`, `verifierVersion`.
  - Optional: `decidingSignature`, `keySource`.
  - The engine reads `class`, `reasonCodes` (for 'duplicated_header', relate.ts:29-31) and `verifiedSigners[].domain` (lower-cased, relate.ts:15-26).
  - `selector` is never read.
  - `verifiedSigners` may be empty or repeat a domain; nothing checks either.
- **Events, interpretations, claims**
  - `EngineEvent {eventIndex:number, interpretations:{binding:{bindingId, revision:number}, claims:ClaimView[]}[]}` (engine/types.ts:44-50).
  - **An interpretation refers to its binding by value (bindingId + revision).** `candidatesOf` resolves by bindingId and revision first, else the `current` view of that bindingId (owner.ts:88-89).
  - `ClaimView` is a Pick of the stored Claim (engine/types.ts:39-42): `kind`, `amounts`, `effectiveDate`, `dateMeaning`, `identifiers`, `confirmationNumber?`, `scheduleId?`, `plainTextAgrees`. It omits `id`, `observationId`, `eventIndex`, `eventKey`, `interpretation`, `attemptId` (stored Claim, records.ts:100-111).
  - `amounts[]` items:
    - `amountCents?:int` (optional; negative and zero pass the schema)
    - `currency` (usd|unsupported)
    - `meaning` (paid|due|statement_balance|minimum_due|balance|past_due|scheduled|credit)
    - `source` (locator|template|generic)
    - `locatorId?`, `templateDigest?`
  - `identifiers[]` items: `{value, meaning: biller_account|funding|processor_customer|unknown}`.
  - The engine uses the first matching amount (relate.ts:141-158), so several amounts of one meaning are read by array position.
  - `DecideInput.observation` is `{id, location inbox|spam, verdict, setAsideReason?, sentAt?}` (engine/types.ts:93-94).

### The named fields

| Field | Type | Absent / null / numeric / repeated |
|---|---|---|
| `id` | string | Required. Unique per kind only because the store keys by it. The engine does no uniqueness check. Engine-created ids are `@N:M` (M05). A repeated id in engine input is accepted: `updateAllocation` and `updateAttempt` map over every element with that id. Reproduced: two allocations both named `al` both got `reversedAt`. |
| `occurrence` | string, opaque | Required. The engine never parses keys (grep `indexOf('@')`, `split('@')`: none outside tests). Duplicate CycleStates for one key: `find` takes the first (relate.ts:63, combine.ts:282). `updateCycle` replaces only the first (state.ts:72-80). Reproduced. |
| `operationId` | string | Required, key. Not read by the engine. |
| `bindingId` | string | Required. Repeats across revisions by design (decideCorrections.test.ts:275-290). Nothing in `src` maps the view's `bindingId` to the record's `id`. |
| `revision` | number (int) | Required, numeric everywhere. Compared with `<`, `===` and subtraction (owner.ts:95, 103). A string would behave differently under each; nothing checks the type. Fixtures use 1 and 2. |
| `billId` | string | Required. Duplicate bill ids in `host`: `find` takes the first (owner.ts:93). |
| `dueDate`, `paidOn`, `effectiveDate` | CivilDate | See M03. `effectiveDate` is optional on Overlay only. |
| `key` | string | Required. The same key under two bills: `findOccurrence` returns the first (combine.ts:272-277). |
| `paymentId` | string | Required on host payment and Overlay. May repeat across overlays (M06). The same id in two occurrences' `payments` makes an overlay apply to both (combine.ts:330-332). |
| `observationId` | string | Required. Never read in `ReportedFailure`. |
| `kind` | string literals | Required where present. |
| `domain` | string | Required; read lower-cased. |
| `selector` | string | Required; never read. |
| `eventIndex` | number (int) | Required, numeric. Two events with one `eventIndex` are accepted; effect in M05. |
| `meaning`, `value` | literal / string | Required; `value` is trimmed (relate.ts:39). |

Null appears only where typed:
- `decisionId` on Overlay, PendingManualPayment and the CycleState sub-records
- `lastPaid`, `debt`, `blockedBy`, `userPaymentCeilingCents`
- `copyOf`, `freshness`, `claimKind`

`applyChanges` writes `decisionId: null` on every cycle sub-record and overlay it creates (state.ts:139, 146, 149, 154, 203).

### Producers and validators

- **Engine constructors:**
  - `create_attempt` builds a PaymentAttempt with `revision: 1` (state.ts:84-95).
  - `allocate` builds an Allocation (state.ts:122-127).
  - `put_overlay` builds an Overlay (state.ts:200-217).
  - `cycleStateOrNew` builds a CycleState from the host read with revisions 0 and `planDigest ''` (state.ts:33-46).
  - None calls a schema.
- **Validators:**
  - `decode`, `encode` and `decodeStored` (records/codec.ts) over `schemaOf(kind)` refuse unknown fields, wrong types and array holes. The store calls them (kernel.ts:341); the engine does not.
  - `decodeDecisionInputs` and `checkFacts` (facts.ts:179-197) check key sets and domain membership. They do not look inside `interpretations`, `otherEvents` or the state arrays' elements.
- **Not in `src`:** producers of HostBill, BindingRevisionView, EngineEvent, ReportedFailure, the verdict, `DecideInput.now`, `observation.sentAt`.

### Tests

- Absent optional field: `binding(over, drop)` in fixturesA.ts:99-122 (used decideOutcomes.test.ts:69). Claims omit `confirmationNumber` and `scheduleId` unless given (fixturesA.ts:176-184).
- Repeated `bindingId`: two revisions in one array (decideCorrections.test.ts:275-290).
- Two overlays of one payment with different status: reviewCycle10.test.ts:44, one confirmed with an amount and one failed with a date. In combined.test.ts no payment has two overlays of one status.
- No fixture repeats an `id` within a collection, repeats an `eventIndex`, or carries a non-canonical instant or non-YYYY-MM-DD date.

**Surprises.**
- Overlay carries no occurrence. It attaches to a cycle only through `paymentId` membership in the host occurrence.
- `now.anchored` and `homeZone` reach `decide` but are never read. They are only copied into the stored context (decide.ts:991; replay). `calendar` is read only to build `bankingCalendar` (decide.ts:59).

**Coverage.**
- Read in full: records.ts, schema.ts, codec.ts; engine types.ts, state.ts, replay.ts, displace.ts, facts.ts, decide.ts, owner.ts, relate.ts, combine.ts; ports/host.ts; core/types.ts.
- rules.ts: grepped for dates and ids only.
- Greps over non-test `src/engine` for each host and binding field name; over `src` for `indexOf('@')`, `split('@')`, `isCivilDate`, `isInstant`.
- Fixtures: fixturesA.ts, fixturesB.ts, reviewCycle10, decideCorrections:270-300, decideOwners:165-205.
- Design copies: 08_HANDOFF:190-215; S3 notes:44-66.
- store/*, testing/storeSuite.ts: only kernel.ts:340-365, effects.ts and port.ts read; storeSuite grepped.

---

## M02 (C, assumption): `stableStringify`

**Answer.** It behaves as its header comment says. It is injective on accepted values except `-0` versus `0` and `undefined`-valued versus absent properties. It is applied to no engine record.

Reach:
- **Observed.** The implementation (digest.ts:161-224) was read line by line, and each row was reproduced.
- **Derived.** The claim that no two distinct accepted values collide beyond the listed pairs, argued from strings, keys and numbers all going through `JSON.stringify`.
- **Unresolved.** Deep nesting beyond the JS stack was not run.

| Value | Result (R = reproduced) |
|---|---|
| Nested objects and arrays | Keys sorted by UTF-16 code unit (digest.ts:215), no whitespace, arrays in order. R: different insertion order gives equal strings. |
| Property set to `undefined` | Omitted (digest.ts:217). R: `{a:undefined,b:1}` equals `{b:1}`. Array element `undefined`, hole, or top-level `undefined`: TypeError (digest.ts:201, 194, 176-188). |
| `null` | `null` |
| Numbers | `JSON.stringify` (digest.ts:181). `-0` gives `0` (R). NaN and Infinity: TypeError. R: `1e21` gives `1e+21`; `2**53` and `2**53+2` give distinct integers; `0.1+0.2` gives `0.30000000000000004`. |
| bigint, function, symbol | TypeError (digest.ts:186-187). An own function-valued property such as `toJSON` throws; `toJSON` is never called (R). |
| Strings | `JSON.stringify` (digest.ts:183). Non-ASCII written raw (R). A lone surrogate is written as the escape `\ud800` (R), so it stays distinct from U+FFFD. No normalization (R: 'é' differs from 'e'+U+0301). Key order is UTF-16 order (R: U+1F600 sorts before U+FFFF). Numeric-looking keys sort as strings (R: `10` before `9`). |
| Date, Map, class instance, boxed String, typed array | TypeError "only plain objects and arrays" (digest.ts:206-209). Null-prototype objects accepted (R). |
| Sparse array, array with extra properties | TypeError (digest.ts:194-196) |
| Symbol keys | TypeError (digest.ts:210-212) |
| Cycle / shared reference | Cycle throws. A shared non-cyclic reference is written twice (R). |
| Getter / non-enumerable | Getter value written (R). Non-enumerable skipped (R). |
| Own `__proto__` key from JSON.parse | Written as an ordinary key (R). |

Two records with the same fields in a different insertion order give the same string. Two records differing in a field can give the same string only in these cases:
- `undefined` versus absent
- `-0` versus `0`
- an accessor versus a data property with the same value
- a non-enumerable property being present or absent

**Callers** (enumerated by grep over `src`):
- Non-test: bankingCalendar.ts:110 (`{added, removed}`, lists of normalized civil-date strings, bankingCalendar.ts:91) and kernel.ts:52 (`identitySaltOf`).
- Export at core/index.ts:31.
- 21 test references.
- No file in `src/engine` calls it. No engine ordering or comparison falls back to a serialization. effects.ts:57 uses per-field `JSON.stringify`, not `stableStringify`.
- The documented consumer, the decision `contentDigest` (design 08_HANDOFF:305-306), is documentation only. No code in `src` computes it (`contentDigest` appears only as a schema field and a comparison: records.ts:151, kernel.ts:206, 422).

**Surprise.** An own function-valued property throws rather than being skipped.

**Coverage.** digest.ts in full; digest.test.ts listed, not read; grep `stableStringify` over `src`; context/CONTRACTS.md:57-62 (documentation); reproduction.

---

## M03 (C, assumption): date and instant fields

**Answer.** It exists differently from a uniform canonical-text guarantee.
- Records that pass through a schema are canonical.
- The engine neither validates nor normalizes any date or instant, and compares both as text.

Reach:
- **Enumerated** for the fields the engine compares (all seven engine files read).
- **Derived** for the ordering conclusions (regexes read and probed).
- **Reproduced** for the inconsistent instant pair.
- **Unresolved** for what the host and evidence seam emit.

### Formats

- **CivilDate**
  - Exactly `YYYY-MM-DD`, ASCII digits, year 0001-9999, a real calendar day (civilDate.ts:6, 33-40).
  - Any two valid values order the same as text and as time (fixed width, zero padded, most-significant first). Derived.
- **Instant**
  - `parseInstant` (time.ts:9, 14-30) accepts `YYYY-MM-DDTHH:MM:SS`, an optional `.` with 1 to 3 fraction digits, then `Z`.
  - Offsets, lower-case `t`/`z`, 4 or more fraction digits, second 60 and hour 24 are refused (R).
  - The canonical form is `YYYY-MM-DDTHH:MM:SS.sssZ` (time.ts:10; `instantFromMs` time.ts:52-66).
- **Schema.**
  - The `civilDate` schema refuses non-dates (schema.ts:61-63).
  - The `instant` schema accepts any form `parseInstant` accepts and returns `canonicalInstant` (schema.ts:67-69). A record decoded or encoded through its schema always holds canonical text.
- **Engine validation: none directly.**
  - The engine imports nothing from `core/time` (grep).
  - `dayNumber` and `addDays` throw `RangeError` via `requireCivilDate` (civilDate.ts:48-52, 87-90, 107-109). They are called on arithmetic paths: owner.ts:218, 355, 427, 461, 473, 493, 558; relate.ts:78, 107-115, 133; combine.ts:74.
  - `bankingCalendar(input.calendar)` throws `RangeError` for a malformed or doubly listed closure date (bankingCalendar.ts:91, 100-103). It is built in `envOf` (decide.ts:59) and in `replay` (replay.ts:20).
  - Everywhere else dates are compared as text with no check.
- `isCanonicalInstant` (time.ts:36) has **no non-test caller**. `compareInstants`, `instantToMs` and `canonicalInstant` are called only by schema.ts:68, zoneCalendar.ts and tests.

### Text order versus time order

- **Civil dates.** None can differ if valid. A malformed string on a no-arithmetic path (for example dueDate '2026-10-7') compares as text and misorders; on an arithmetic path it throws. No fixture covers this.
- **Instants.** Two valid values can differ, only via the optional fraction.
  - '…:00Z' is earlier in time than '…:00.500Z' but greater as text, because 'Z' sorts after '.'.
  - '.12Z' and '.120Z' are equal in time and unequal as text.
  - Reproduced: text order false, time order true.
  - Padding and offset cases cannot occur in a valid value.
- **Engine sites comparing instants as text** (enumerated; there are no others):
  - owner.ts:579: `cand.sentAt < a.noticeSentAt`. `sentAt` comes from `DecideInput.observation.sentAt`. `noticeSentAt` comes from a stored attempt or from the in-state copy of the raw `observation.sentAt` (state.ts:92, 100).
  - combine.ts:296-297: `rank` of an allocation (`reversedAt ?? mergedAt`, or '￿' when live), then `rank(a) > rank(held)`.
- `now.device` is stored verbatim into `reversedAt`, `suspendedAt` and `displacedAt` (state.ts:129, 132, 182, 196) with no normalization.
- No engine site compares `holdEndsAt`, `backupReminderAt`, `displacedAt`, `paidAt`, `verifiedAt`, `now.device` or `now.anchored.at`. They are only tested for presence (state.ts:174; decide.ts:479; displace.ts:353) or carried.

### Civil-date fields compared as text (enumerated)

- `effectiveDate`: relate.ts:135; owner.ts:379-384, 411, 419, 473, 579, 637, 723; decide.ts:434, 464, 496, 883; combine.ts:311.
- `dueDate`: relate.ts:50; displace.ts:56; owner.ts:185-186, 205, 249; decide.ts:496, 916.
- `paidOn`: relate.ts:59, 85; combine.ts:91-92, 153, 155, 157, 221, 251-258; owner.ts:723.
- `endedOn`: owner.ts:419; combine.ts:155-156.
- `failedOn`: combine.ts:153.
- `statementDate`, `closedAsOf`, `balanceAssertion.statementDate`: decide.ts:371, 385, 394, 456, 464, 640, 883, 918; relate.ts:76; combine.ts:150-157.
- `window.from`, `window.through`, `today`: displace.ts:56.
- Window and watch results compare text against `addDays` outputs, which are always canonical (civilDate.ts:57-59).

### What context/CONTRACTS.md says (documentation)

- CONTRACTS.md:53-57 says instants are accepted with 0 to 3 fraction digits and written canonically "so instants the module writes compare lexically".
- It also states: "**Obligation:** store and compare only canonical instants (convert with `canonicalInstant` at every boundary that receives one)."
- Sites in `src` that enforce it:
  - the `instant` schema (schema.ts:67-69)
  - `systemClock().now()` (systemClock.ts:15)
- Sites that rely on it without enforcing it: owner.ts:579 and combine.ts:296-297.
- No `src` code converts `observation.sentAt`, `now.device`, `DisplaceInput.now` or host dates on entry.

### revision and eventIndex

- Both are `number` in every type (`int` in schemas, schema.ts:50-52).
- The engine uses arithmetic and `===` on them (owner.ts:95, 103; decide.ts:91-97; `${eventIndex}:` keys at decide.ts:83, 88).
- Producers are outside `src`. Documentation: `eventIndex` is "the event's position in the email as the parser lists events" (design 08_HANDOFF:197).
- Fixture values: eventIndex 0-2; revision 1-2.
- In `src`, `revision: 1` is the only literal emitted (state.ts:86). The store raises attempt revision by exactly 1 per commit (kernel.ts:476-511).

**Surprises.**
- The documented lexical guarantee is conditional on writers canonicalizing. The one place the engine writes an instant into state copies its input unchanged.
- `isCanonicalInstant` exists but nothing calls it.

**Coverage.** time.ts, civilDate.ts, systemClock.ts, bankingCalendar.ts:85-130, schema.ts; engine files in full; greps for `isCivilDate|parseCivilDate|isInstant|isCanonicalInstant|canonicalInstant|compareInstants|instantToMs|requireCivilDate`, `anchored`, `homeZone`, `\.now\b|sentAt|noticeSentAt`; CONTRACTS.md:40-125; reproduction.

---

## M04 (C, assumption): writers of `reversedAt`, `suspendedAt`, `mergedAt`; allocation ids

**Answer.** It exists differently from "an injected clock and engine-assigned unique ids".
- The two instants the engine writes come from a caller-supplied field and are not normalized or checked.
- `mergedAt` has no writer in `src`.
- Allocation ids are provisional and are not unique across `decide` calls when a caller carries them forward.

Reach:
- Writers: **enumerated** (grep of the three names over `src`, all hits listed).
- Guarantee statements: **derived**.
- Id collision: **reproduced**.
- S6 behavior: **unresolved**.

### Writers

| Field | Writer | Value source |
|---|---|---|
| `reversedAt` | `applyChanges` `reverse_allocation` (state.ts:128-130), an unconditional overwrite. The Change is built at decide.ts:325 (`correctionChanges`) and decide.ts:841 (reschedule), each only for allocations with `reversedAt === undefined`. | `env.now.device` (decide.ts:325, 841) from `DecideInput.now.device` (types.ts:87-90) via `envOf` (decide.ts:61). In replay it comes from the stored `ctx.now` (replay.ts:21). It is not derived from the claim, the host or `now.anchored`. |
| `suspendedAt` | `applyChanges` `suspend_allocation` (state.ts:131-133). The Change is built only in `displace` (displace.ts:79), for live allocations (displace.ts:37, 60-61). | `DisplaceInput.now` (displace.ts:17), a separate caller-supplied instant. |
| `mergedAt` | **None in `src`.** Readers only: combine.ts:296, 303, 317; relate.ts:96; displace.ts:37. The one write is a store-suite fixture (testing/storeSuite.ts:1277). | Documentation: DD-27's link commit in `reevaluate` "sets the email allocation's `mergedAt`" (design 08_HANDOFF:483-484; 04_DECISIONS:102). S6 owns it. |
| `displacedAt` (related) | state.ts:181-183, 196 | `input.now` in displace (displace.ts:67, 81, 101) |

### What the engine guarantees across calls on one store

Nothing. The functions are pure over their arguments (engine/types.ts:1-2) and keep no state between calls.
- There is no check that `now.device` is later than an existing `reversedAt` or `suspendedAt`.
- One call's reversals of several allocations of one attempt all carry the same `at` (decide.ts:324-326), so instants repeat across allocations.
- `applyChanges` overwrites an existing `reversedAt` if a Change names that allocation (state.ts:129). The guards are in the producers (decide.ts:325, 841), not in `applyChanges`.
- A `suspend_allocation` Change on an already-reversed allocation would apply. `displace` does not produce one.

### What the engine expects of its caller (documentation)

- "Instants a change needs (`reversedAt`, `suspendedAt`) take `now.device` (C4a: event-time writes use the device)" (design S3 notes:386-387).
- DD-15: "Record timestamps come from the injected `Clock`" (design 04_DECISIONS:90).
- The injecting layer is S6 and `runDeadlines` (design 08_HANDOFF:409-412, 444-456).
- In `src` the only clock is `systemClock()` (core/systemClock.ts:11-17): `instantFromMs(Date.now())`, canonical and not monotonic. The other pieces are the `Clock` type (core/types.ts:33-36) and the `EmailPaymentsDeps` type (app/types.ts:170-180).
- `now.anchored` is carried and never read by the engine (M01).
- A non-canonical `now.device` is stored verbatim (M03).

### Id assignment and sharing

- **Engine.**
  - `provisionalId(proposal, local)` is `@${proposal}:${local}` (state.ts:10-12). It is used for attempts (state.ts:86), allocations (state.ts:124) and overlays (state.ts:202).
  - There is no collision check.
- **Within one `decide` call** two allocations cannot share an id. `proposal` is the unit's position (decide.ts:123, 132) and `local` is 0 or 1 (decide.ts:728, 750, 847, 859).
- **Across calls** they can.
  - If a caller applies one call's changes and feeds the state into the next `decide`, both calls assign `@0:1`.
  - Reproduced: after two chained calls, attempt ids were ["@0:0","@0:0"] and allocation ids ["@0:1","@0:1"].
  - The test helper `after()` does the chaining (reviewCycle10.test.ts:10-14; reviewCycle1.test.ts:17). No fixture chains two decisions that both create records.
- **Store.**
  - `newId(kind)` returns `${installationId}:${kind}:${counter}` (kernel.ts:360-364; port.ts:48-49). The engine does not call it.
  - Documentation: records a decision creates take `${decisionId}:${localIndex}` (design 08_HANDOFF:304-305, DD-12).
  - The store keys by `id` (records.ts:254-274), so one store holds one Allocation per `id`. The engine's input array has no such constraint.
- **Ranking by these values:** combine.ts:296-297 (instant text, then `a.id > held.id`), displace.ts:61, owner.ts:383, combine.ts:91-92.

**Surprise.** `lastHeld` in `cycleFacts` (combine.ts:293-298) iterates all allocations including suspended ones. `rank` treats an allocation with neither `reversedAt` nor `mergedAt` as live even when `suspendedAt` is set. The later loop skips suspended allocations (combine.ts:300), but `lastHeld` is already computed.

**Coverage.** Greps `reversedAt|suspendedAt|mergedAt` and `\.now\b|device|anchored` over `src` (all hits read); state.ts; displace.ts; decide.ts:314-334, 827-865; combine.ts:280-382; kernel.ts:340-365; systemClock.ts; design copies as cited; reproduction.

---

## M05 (B, contract): provisional ids `@N:M`

**Answer.** `N` is the position of the proposal in the `decide` output. `M` is a literal constant (0 or 1) in the code that builds the change.

Reach:
- Creation sites: **enumerated** (every `local:` in decide.ts).
- `decide` and `replay` behavior: **observed** (reproduced).
- Replacement by stored ids: **unresolved** (no code in `src`).

- **Creation.**
  - `provisionalId(proposal, local)` is at state.ts:10-12.
  - The `proposal` argument is `proposals.length - 1` after the push (decide.ts:121-123, 130-132), so `N` is the zero-based index of the decision in the returned array.
  - `applyChanges` is also called with `-1` in correction coverage (decide.ts:429). Those `@-1:0` ids do not match `refTo`'s `^@(\d+):(\d+)$` (state.ts:15-18) and are used only inside `combinedOf`.
  - Tests call it with `0` or the loop index.
- **`local` values (enumerated).**
  - `create_attempt` 0 and `allocate` 1 (decide.ts:746, 750, 853, 859).
  - `allocate` 0 when the attempt already exists (decide.ts:728, 847).
  - `put_overlay` 0 (decide.ts:329 via `startLocal` 0 from :348; :339 via `local` 0 from :349; :739).
  - All are literals. None depends on a collection length, event index or input position.
  - Derived: no rule branch emits two creations of one kind with one `local`.
- **Does `N` depend on position?**
  - `N` depends on the order units are decided: kind rank, then `eventIndex` (decide.ts:91-97, 107), with stable ties.
  - With distinct `eventIndex`, the `events` array order changes nothing (reproduced; decideOwners.test.ts:165-205 checks interpretation order).
  - **With two events sharing an `eventIndex`, array position decides the output.** `resolved` is keyed by `eventIndex` (decide.ts:109, 113-117) and the first event iterated wins. Reproduced: `[d0,d1]` gave `auto` with card amount 10000; `[d1,d0]` gave `ask` with 4000.
  - Two claims of one kind in one interpretation give two proposals with the same `eventKey` '0:received' (reproduced).
  - Provisional ids do not depend on the position of a record in a state collection.
- **Replacement by stored ids.**
  - No code in `src`.
  - Documentation: `{local:n}` within a proposal and `{proposal:i, local:n}` across proposals of one call, which S6 maps to `${decisionId}:${n}` (design S3 notes:383-385). An `allocationId` "may still name a provisional ID" (:568).
  - `refTo` turns an exact `@N:M` string into `{proposal:N, local:M}`; `refId` reverses it (state.ts:15-22).
  - Cards reference earlier-created attempts as `{proposal:0, local:0}` (decide.ts:770-796; pinned reviewCycle1.test.ts:199-200).
- **State and stored contexts contain provisional ids.** A later unit is decided against the state earlier units left (decide.ts:121-123), and `contextOf` stores that state (decide.ts:993-1002). Reproduced: the second proposal's `inputs.context.state.attempts` ids are ["@0:0"] and allocations ["@0:1"].
- **decide versus replay.**
  - `replay` calls `decideUnit(unit, ctx.state, env, 0)` (replay.ts:59) and returns only `{outcome, ruleId, facts}`. It never applies changes, so it creates no `@N:M`.
  - The `index` argument of `decideUnit` is unused (decide.ts:530, `void index`).
  - Replay's internal changes refer to state ids through `refTo`, so a stored `@0:0` becomes `{proposal:0, local:0}` again.
  - Whether replay's `changes` equal the original's was not compared, because `replay` does not expose them. That is unresolved beyond outcome, rule id and facts, which the harness checks after every test (fixturesA.ts:292-318).
- **Character set and ordering.**
  - `@N:M` is `@`, unpadded decimal digits, `:`, decimal digits.
  - Store ids are `${installationId}:${RecordKind}:${decimal counter}` (kernel.ts:361-363). `installationId` is any string from `SecretStore.installationId()` (core/types.ts:47-51) with no validator in `src`; fixtures use 'inst-1' and 'inst-c'.
  - Documented decision-derived ids are `${64 lowercase hex}:${localIndex}` (`sha256Hex`, digest.ts:128-131; design DD-12).
  - As text, '@' (U+0040) sorts after digits and ':' and before every letter, including lowercase-hex ids starting with a-f.
  - Counters are unpadded, so `@10:0` < `@2:0` and `…:Allocation:10` < `…:Allocation:9` as text.
  - The engine orders ids as text at owner.ts:383, combine.ts:91-92, 297, displace.ts:61, and in `.sort()` of payment ids (decide.ts:654; owner.ts:501, 732).
- **Tests pinning provisional id values:** none (grep for `@\d+:\d+` in engine tests). They pin only the `{proposal, local}` form (reviewCycle1.test.ts:199-200).

**Coverage.** state.ts; decide.ts in full; replay.ts; the owner.ts id-sort sites; kernel.ts:360-364; port.ts:48; greps `local`, `@[0-9]`, `provisionalId`, `proposal:`; design S3 notes:374-386, 564-570; reproductions.

---

## M06 (C, assumption): overlays of one payment

**Answer.** Several overlays of one payment can coexist with different amounts and dates, in input and, for different statuses, in a state `applyChanges` returns. The readers combine them by array position.

Reach:
- Writers and readers: **enumerated** (grep `put_overlay`, `overlays`, `Overlay`).
- Combination rules: **derived** from the code.
- Order dependence: **reproduced**.

### Writers

- `put_overlay` Change producers, all in decide.ts:
  - :329: a correction tied to an email attempt that has a paired user payment (`status:'failed'`, `failedOn`).
  - :339: a correction tied directly to the user's entry (`status:'failed'`).
  - :739: R9.user_payment (`status:'confirmed'`, no amount, no date).
- The `Change` type has **no amount or date field** (engine/types.ts:201-208), so the engine never originates an overlay amount or date.
- The applier (state.ts:200-217) creates `@N:M` with `status` and optional `failedOn`, then:
  - (a) copies `amountCents` and `effectiveDate` from every existing overlay of that payment in array order, last value wins, whatever their status (state.ts:210-214);
  - (b) removes every existing overlay of that payment whose "is failed" equals the new one's (state.ts:215);
  - (c) appends the new overlay.
- Reproduced: from `[o1 conf 9000, o2 conf 8000+date, o3 failed 7000, o4 failed]`:
  - `put confirmed` leaves `[o3, o4, @0:0 confirmed amount 7000 date 2026-10-11]`.
  - `put failed` leaves `[o1, o2, @3:0 failed 7000 2026-10-11]`.
- Other writers: only the generic store writer. There is no unique index and no Overlay-specific code in kernel.ts. effects.ts:119-123 raises the bill only.
- Documentation: the user's correction, the DD-27 link and the DD-30 (3) removal of the confirming overlay are S6's and not in `src` (design 04_DECISIONS:102, 105).

### Can two overlays of one payment differ in amount or date?

- **Input state:** yes. There is no validator or store constraint. Nothing in `src` writes an overlay amount, so differing amounts need an external writer (documented: the user's correction, S6).
- **State returned by `applyChanges`:** after any `put_overlay`, a payment has at most one overlay of the new status plus every overlay of the other status the input had. Same-status overlays collapse to one. Different-status overlays coexist.
- A new overlay carries the last-in-array amount and date of all prior overlays. An input whose overlays disagree keeps the other-status overlay's own values.
- **Tests with more than one overlay per payment:** only reviewCycle10.test.ts:44 (one confirmed with an amount, one failed with a date). No test has two overlays of one payment and one status.

### Readers and how each combines several

- `cycleFacts` (combine.ts:331-341) keeps overlays whose `paymentId` belongs to the occurrence, in array order, with `status` defaulting to 'confirmed' and `effectiveDate` read as `paidOn`.
- `correctionFor` (combine.ts:47-57): for amount and for date separately, the value of the **last overlay in array order that carries it**, whatever its status. A failed overlay's amount counts. Reproduced: `[o1 9000, o2 8000]` gives 8000; reversed gives 9000.
- `overlayFor` (combine.ts:60-70): the **first** failed overlay in array order, else the **last** overlay.
  - The comment says "a failed one whatever its position". With two failed overlays of different `failedOn`, the first in array order wins.
  - Reproduced: `failedOn` 2026-10-20 for `[o3,o4]` and 2026-10-12 reversed.
  - It feeds `entryEnded` (owner.ts:334-339; `failedOn` may be `undefined`) and `combineFacts`.
- `combineFacts` (combine.ts:102-122):
  - Amount and date come from `correctionFor`.
  - `failed` comes from `overlayFor(...).status==='failed'` or a failed linked pair.
  - `failedOn` comes from the chosen failed overlay.
  - `hasOverlay` and `amountChanged` come only from the overlay `overlayFor` returned (combine.ts:119-120, and :193 in `emailHeldByBilltap`), not from `correctionFor`'s merge.
  - Derived, not executed: for `[confirmed with amount, then confirmed without amount]`, `correctionFor` gives the amount but `overlayFor` returns the last overlay, so `hasOverlay` and `amountChanged` are false.
  - The failed add-back uses that overlay's `failedOn` (combine.ts:153). Reproduced: with a balance assertion as of 2026-10-15, remaining is 10000 for `[failed 2026-10-20, failed 2026-10-12]` and 0 for the reverse order.
- `entryNow` (owner.ts:319-322) uses `correctionFor` over `cycleFacts(...).overlays`.
- Role of a `failed` overlay:
  - It makes the payment count nothing (combine.ts:106, 123).
  - It removes the payment from pairing (combine.ts:119, 194).
  - In `entryEnded` it marks the entry ended, with `failedOn`.

**Surprise.** The two readers choose "which overlay speaks" by different rules: first-failed or last for status and `failedOn`, last-carrying for amount and date. The engine's own writer collapses same-status overlays but copies amount and date from all of them, failed ones included.

**Coverage.** combine.ts in full; state.ts:200-217; owner.ts:319-339; decide.ts:314-350, 736-743; engine/types.ts:195-208; greps for `put_overlay`, `overlays`, `Overlay` (tests and non-test); fixturesB.ts:87-91; combined.test.ts:354-370; reviewCycle10; design S3 notes:664-676, 04_DECISIONS:102, 105; reproductions.

---

## Cross-mission discoveries

1. **Array-position-dependent reads.**
   - Binding view lookup (owner.ts:88-89) and bill lookup (owner.ts:93).
   - First CycleState (relate.ts:63; state.ts:34; combine.ts:282).
   - First bill or occurrence by key (combine.ts:272-277).
   - `occurrenceOfAttempt`: the first live allocation, else the last in array order (relate.ts:94-98).
   - Overlays (M06).
   - `manualPayments` last-wins in `notLinkable.set` (combine.ts:206).
   - Unit ties and events sharing an `eventIndex` (M05).
   - First matching amount (relate.ts:141-158).
   - `displace`'s `watchRead.find` and successor `find` (displace.ts:54, 59).
2. **Id text order is not numeric** (M05), and the engine breaks ties by id text.
3. **Carried or typed but never read by the engine:** `now.anchored`, `homeZone`, host `debt`, `blockedBy`, `fingerprint`, `userPaymentCeilingCents`, and the verifier `selector`.
4. The documentation states an obligation on callers (CONTRACTS.md:56-57). The code has no check at the boundary that receives engine input (M03).

## Partial or trail-cold missions

None. Unresolved items, each with the observation that would settle it:
- (a) Deep-nesting behavior of `stableStringify`: run a nested-array generator.
- (b) Whether S6 rewrites provisional ids inside stored `Decision.inputs`: needs the S6 code, outside `src`.
- (c) Whether replay's `changes` equal the original's: needs an exported or instrumented `decideUnit` comparison.
- (d) The producers' actual date and instant formats for host reads, `observation.sentAt` and `now.device`: outside `src`.
- (e) The M06 `hasOverlay`/`amountChanged` inconsistency was derived from the code, not executed.

## Reproduction record

- Method: `git archive HEAD` of the source repository into a disposable copy, `npm ci` (394 packages), then `npx jest src/repro` on three throwaway files.
  - repro: stableStringify, instants, overlays, duplicate ids.
  - repro2: overlay order with balance add-back, same-kind claims, event array order, provisional ids in stored context, duplicate `eventIndex`.
  - repro3: chained `decide` and `applyChanges`.
- All probes passed. The printed values are the ones quoted above.
- The copy has been deleted and the source repositories were not modified.

Files written: none (see the delivery note at the top).
