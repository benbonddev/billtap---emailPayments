# M06 — persisted JSON and versions

Revision read: application `7fede5571de0c24d696acc5c96f7fd839d2dc526`. Paths below are relative to `/workspace/scratch/628c0886f810/emailpayments-resume-src`; historical citations name the revision before the path. Isolation: procedural. No application commands were executed. No deployment store or real user data was available. “Producible” below means source can create the value, not that it was issued to a deployed user.

## Answer and reach

**Enumerated:** the current record codecs, store kernel/memory backend, engine envelope producer/decoder/replay, their callers under `src/`, and the envelope/facts history in the pinned revision's ancestry were read. The implemented decision envelope has **version 1**, exactly **3 outer keys**, and **13 context keys**. There is no implemented version-2 envelope or `selection` member in this source. A 14-key context obtained by adding `selection`, whether null or populated, is refused by the decoder's exact-count check. A separately evidenced **14-key facts shape is `past_due`**, detailed below. Current source evidence: `src/engine/types.ts:253`, `src/engine/types.ts:260`, `src/engine/replay.ts:74`, `src/engine/replay.ts:78`, `src/engine/facts.ts:157`.

**Observed repository examples, not deployment facts:** generic `Decision.inputs: {}` fixtures exist and pass through the generic record schema; engine tests exercise generated v1 inputs, direct replay, and a JSON round trip through the engine decoder (`src/testing/storeSuite.ts:149`, `src/records/__tests__/codec.test.ts:137`, `src/engine/__tests__/fixturesA.ts:303`). No stored deployment populations were inspected.

## Exact current shapes

### Decision record and store containers

The `Decision` record has 15 required fields: `id`, `billId`, `occurrence`, `subject`, `revision`, `ruleId`, `rulesVersion`, `current`, `candidates`, `outcome`, `result`, `reasons`, `inputs`, `contentDigest`, `decidedAt`. Its six optional fields are `templateDigest`, `owner`, `acceptedSigner`, `ownerLocator`, `supersedes`, `userAssertion`. `billId` and `occurrence` are required but nullable strings. `inputs` and each `candidates` member use unrestricted-shape JSON validation, not `decodeDecisionInputs`. `subject` is the exact claim shape `{kind:'claim', eventKey, observationId}`, or one of the exact cycle shapes keyed by prompt; a displaced-payment cycle additionally requires `attemptId` (`src/records/records.ts:134`). Record `revision` and `rulesVersion` do not select an envelope decoder (`src/records/records.ts:147`, `src/records/codec.ts:10`).

There are 22 record kinds, enumerated by the schema's own keys (`src/records/records.ts:77`, `src/records/records.ts:216`). Their key domains are:

| Kind(s) | Stored key |
|---|---|
| EmailAccount, BillEmailBinding, Observation, Claim, PaymentAttempt, Overlay, Allocation, Decision, Card, CompletedCheck, DirectoryVersion, FreshnessStamp, DisconnectOperation, ReadLogEntry, PageCheckpoint | `id` |
| CycleState | `occurrence` |
| PendingManualPayment | `operationId` |
| EmailFingerprint | `keyedDigest` |
| MonitoringEvent | `effectId` |
| BillEmailState | `billId` |
| ProcessedMessage | `accountId + U+0000 + providerMessageId + U+0000 + location` |
| DkimKeyCache | `domain + U+0000 + selector` |

These are the exhaustive `keyOf` cases; composite parts containing U+0000 throw (`src/records/records.ts:247`). Store `put` rejects unknown kinds, empty/nonstring keys and `__proto__`; record schemas themselves permit any string, including empty strings, where `str` is used (`src/store/kernel.ts:285`, `src/records/schema.ts:40`). Generic `decode` assumes a `RecordKind`; an arbitrary runtime kind has no schema rather than a special returned unknown-kind error (`src/records/codec.ts:10`, `src/records/records.ts:243`). `idCounters` is typed as a partial record-kind map, but its runtime schema is `dict(int)`, so it does not restrict keys to that finite kind domain (`src/records/records.ts:284`, `src/records/records.ts:292`).

`StoreMeta` has seven required keys: `identitySalt`, `storeNonce`, `eventSeq`, `storeEpoch`, `schemaVersion`, `installationId`, `idCounters`; optional eighth key `cycleFloors` maps arbitrary strings to exact `{cycleRevision, planRevision}` safe-integer pairs. `schemaVersion` is any safe integer at codec entry, not a literal 1. `SCHEMA_VERSION` is 1; kernel load rejects a stored version greater than 1 after decoding it, accepts older numeric versions if their fields fit the current schema, and performs no conversion in that path (`src/records/records.ts:11`, `src/records/records.ts:276`, `src/store/kernel.ts:120`). Thus **StoreMeta schemaVersion 2 is codec-valid but store-open/read-invalid**, unlike envelope version 2, which is engine-decoder-invalid.

### Envelope and context

The exact outer shape is `{version:1, facts:OutcomeFacts, context:DecisionContext}`. The producer writes those three fields; its context is built from the individual decision's state, not from a later store read (`src/engine/decide.ts:566`, `src/engine/decide.ts:588`). Context fields and their intended types are:

| Key | Intended value; what is retained |
|---|---|
| `eventIndex` | number; current event index |
| `kind` | literal `claim` |
| `interpretations` | current event's array of binding-reference/claim-array interpretations |
| `claimKind` | one of scheduled, received, failed, returned, cancelled, past_due, credit, statement; or null for an owner decision |
| `unitOwner` | `{kind:'single',bindingId,revision}`, `{kind:'several'}`, or `{kind:'none'}`; captured from the pre-refinement unit |
| `observation` | `{id,location:'inbox'|'spam',setAside:boolean,sentAt?:Instant}`; set-aside reason becomes presence boolean |
| `otherEvents` | other event-index/interpretation arrays, restricted to bindings belonging to the candidate bills; empty interpretations/events removed |
| `copyOf` | `{rejected:boolean}` or null |
| `freshness` | `{sequence:number,fresh:boolean}` or null |
| `calendar` | `{closuresAdded:CivilDate[],closuresRemoved:CivilDate[]}` |
| `homeZone` | IANA-zone string |
| `now` | `{device:Instant,anchored:AnchoredInstant}` |
| `state` | required arrays `bindings`, `host`, `cycles`, `attempts`, `allocations`, `overlays`, `pending`; optional array `reportedFailures` |

Type evidence: `src/engine/types.ts:44`, `src/engine/types.ts:53`, `src/engine/types.ts:77`, `src/engine/types.ts:260`; claim-kind domain `src/records/records.ts:102`. Producer filtering and loss/retention: `src/engine/decide.ts:1026`. All bindings of candidate bills are retained; host and bill-scoped state are filtered to those bills. Full original set-aside text and verdict are not in this context: replay receives the verdict separately and reconstructs a generic `'replayed'` set-aside reason (`src/engine/replay.ts:25`).

### Facts: exact counts and domains

Every claim facts object has nine common keys: `trigger:'claim'`, `role`, `trust`, `mail`, `bound`, `revision`, `owner`, `uncertain`, `agrees`. `bound/uncertain/agrees` are booleans; trust is verified_accepted / verified_unaccepted / unverified / mismatch / key_unavailable / dup_header; mail is inbox / spam / trash / set_aside / copy; revision is current / earlier; owner is one / early / several / none (`src/engine/facts.ts:110`). Role-specific additions are exhaustive:

| Role | Required additional keys, domains | Total keys |
|---|---|---:|
| received | relation: new/same_payment/confirms_scheduled/user_payment_same/user_payment_differs/other_accepted/failed_on_or_before/failed_after; source: label/template_fresh/template_stale/other_template/generic; paid:boolean; match: equal/in_range_on/in_range_off/below/above/out_of_range/no_basis; history:boolean; demoted:boolean | 15 |
| scheduled | relation:new/same_payment; source:same source domain; templateBinding:boolean; stampFresh:boolean; money:equal/in_range/below/above/no_basis; current:boolean | 15 |
| statement | templateBinding:boolean; stampFresh:boolean; amount:none/generic/qualifying/qualifying_zero | 12 |
| failed / returned / cancelled | probation:boolean; link:one/several/none/same_email; cycle:open/closed; coverage:covered/uncovered; target:scheduled_or_assumed/accepted; dateKnown:boolean; ended:boolean | 16 |
| past_due | probation:boolean; cycle:open/closed; contradicts:boolean; dateKnown:boolean; paymentsHeld:boolean | **14** |
| credit | matchesPayment:boolean | 10 |
| other | none | 9 |

Evidence: `src/engine/facts.ts:120`. Settlement-end facts are instead exactly six keys: `trigger:'settlement_end'`, boolean `setting`, `checkCovers`, `failureClaim`, `stampOk`, `uncertain` (`src/engine/facts.ts:162`). `checkFacts` accepts this variant even though `decideUnit` produces claim facts and replay rebuilds a claim unit (`src/engine/facts.ts:183`, `src/engine/decide.ts:568`, `src/engine/replay.ts:44`).

## Shape-by-entry-point matrix and validation order

| Shape/input | Generic record codec / stored-record reader | `decodeDecisionInputs` | Direct `replay` final observation |
|---|---|---|---|
| Current v1 envelope with valid 13-key context and valid facts | Preserves JSON under `inputs` in a copied object; no envelope semantics | Returns the **same input object**, typed; does not copy/canonicalize | Re-resolves and returns new `{outcome,ruleId,facts}`; does not compare returned facts/outcome to stored facts/outcome |
| `{}` / null / primitive / array as a Decision's `inputs` | Allowed if plain JSON and enclosing Decision fits | Returns null (empty object fails version; nonobjects/arrays fail first check) | No object-shape guard; missing context or context members causes ordinary downstream errors |
| Envelope version 2, or other unsupported/missing version | Retains it as JSON | Returns null before facts/context checks | Does not read `version`; with otherwise usable context it follows ordinary replay |
| Missing/extra outer member | Retains JSON | Exactly three own enumerable keys required, after version/facts/context checks; mismatch returns null | Reads `context`, ignores extra outer data and `facts` |
| Context missing any required member, or 14-key context including `selection:null` or populated `selection` | Retains JSON | Returns null by count/presence check | Has no `selection` reader; extra members survive context spread locally but are not used to select the unit |
| Invalid facts: missing/extra key, wrong type/domain, null/array, unknown trigger/role | Retains JSON | Returns null from `checkFacts`; no context inspected afterward | Ignores stored facts and recomputes facts from resolved context |
| Valid facts contradicting context, including valid settlement_end facts paired with claim context | Retains JSON | Does not check agreement; passes if remaining shallow checks pass | Returns newly calculated claim facts; stored facts do not determine result |
| Seven state arrays empty/populated; reportedFailures absent/array | Retains JSON | Allows either; checks only array containers, not their elements | Canonicalizes arrays and resolves owner against their contents; no matching unit throws explicit replay error |
| State required part not array; reportedFailures present null/nonarray | Retains JSON if representable | Returns null | No envelope validation; downstream code expects arrays |
| Wrong/null unitOwner, observation, calendar, homeZone, now, copyOf, freshness, kind, claimKind, malformed array elements | Retains JSON | Those semantic types are not validated beyond the named container checks | May throw in canonicalization or consumers, or produce a result if the bad value is not read on that branch; no universal malformed-input result |

Generic evidence: `src/records/records.ts:150`, `src/records/schema.ts:174`, `src/records/codec.ts:20`. Decoder evidence and exact order: `src/engine/replay.ts:71`. Replay evidence: `src/engine/replay.ts:25`. This matrix gives source-derived class behavior, not a claim that every malformed object was executed.

The engine decoder order is: nonnull object/nonarray outer → `version===1` → `checkFacts` → nonnull object/nonarray context → exact outer count, exact context count and all 13 names → nonnull object state with seven array parts → optional reportedFailures array → interpretations/otherEvents arrays and `typeof eventIndex==='number'` → original value returned (`src/engine/replay.ts:72`). It does not require plain prototypes, integer/finite eventIndex, exact state keys, valid `kind`, valid identifiers, nested records, claim kinds or nullable-field shapes. `checkFacts` itself checks object/nonarray → variant → exact key count → every enumerable key's domain membership, returning the original object or null (`src/engine/facts.ts:179`). The decoder uses `in` for required context names rather than own-property checks; normal parsed JSON has own members, while a caller-created prototype-bearing object is a different accepted-input boundary (`src/engine/replay.ts:79`).

The generic schema has a different order: require plain object → reject unknown own fields → iterate schema fields, reporting missing required fields (undefined counts as missing) → recursively validate/copy. Optional undefined fields disappear. JSON-valued objects sort keys and discard undefined-valued properties, retain null, recurse through arrays, reject holes/nonfinite numbers/nonplain values/`__proto__`. There is no envelope key restriction inside the JSON schema (`src/records/schema.ts:129`, `src/records/schema.ts:174`). `decode` returns `{ok:false,error:{code,path}}` for SchemaError; `encode` throws; `decodeStored` first parses text, then throws SchemaError for an invalid parsed record. Invalid JSON text throws JSON.parse's error rather than a codec result (`src/records/schema.ts:201`, `src/records/codec.ts:10`).

## Replay selection, identifiers and final consumers

Replay first refuses repeated event indexes or repeated claim kind within one interpretation, then canonicalizes context and separate verdict. It rebuilds observation/environment, including all retained events, and resolves the target event against the retained state. The initial unit match tests only `claimKind===null` versus matching claim kind with nonnull claim. It does **not** compare binding identifiers to the recorded `unitOwner` on a successful single-owner unit (`src/engine/replay.ts:27`).

When recorded unitOwner is single and the initial match is missing or not single, replay searches a candidate whose **resolved view** bindingId/revision equal recorded values, then its matching claim kind. It constructs a placeholder owner and lets `decideUnit` refine that claim. No fallback match leaves the existing non-single unit, if any; only an undefined unit triggers `replay: the stored inputs do not give the decision they were recorded for` (`src/engine/replay.ts:50`). Candidate building first tries exact interpretation binding revision, then that binding's current view; missing/unbound/ruled-out views or missing host bill are excluded. Thus stored interpretation revision and resolved current view can differ by design, without a decoder disagreement error (`src/engine/owner.ts:87`).

`claimKind:null` is a stored selector for an owner unit, not an absent claim-kind default; null selects `u.claim===null`. A populated claim kind selects that kind. `copyOf:null` and `freshness:null` are intentional type values; the producer retains them and replay forwards them. No `selection` null/populated variant exists in the retained type or producer (`src/engine/types.ts:265`, `src/engine/decide.ts:1037`, `src/engine/replay.ts:36`).

`decideUnit` recalculates facts → chooses first matching rule → builds a proposal. Replay discards all but outcome/ruleId/new facts; no store write occurs on the replay path (`src/engine/decide.ts:566`, `src/engine/replay.ts:63`). The final built consumers are the exported function caller and test assertions; `src/engine/index.ts:27` exports both replay entry points, and searches find decoder callers only in fixture tests. Application APIs are declarations, not an implementation taking these bytes to a UI (`src/app/types.ts:1`). Consequently screen behavior for decoder nulls/replay errors is **excluded from the implemented boundary**, not inferred.

Generic store reads decode each whole record before exposing it to the callback (`get` undefined when absent; list returns decoded rows). They do not call the engine decoder (`src/store/kernel.ts:137`). A callback's thrown decode/replay error propagates through the queued operation; the queue stores a caught tail only to permit subsequent operations (`src/store/kernel.ts:110`). Thus reading a valid generic Decision with `{}` can succeed even though engine decode of its inputs returns null. No built restore/reconcile/retire layer consumes null to repair or remove that Decision; the source ends at these exported boundaries (`src/engine/index.ts:27`, `src/app/types.ts:1`).

## State changes and repeated serialization

1. Forward `decide` canonicalizes supplied arrays, builds each proposal with a snapshot of candidate-bill state, appends it to the returned proposals, then applies that proposal's changes to local engine state before the next proposal (`src/engine/decide.ts:166`). The per-decision envelope is returned state; no persistence happens here. Context filtering discards unrelated bills/events and set-aside reason text as described above (`src/engine/decide.ts:1026`).
2. An authorized store callback `put('Decision', record)` validates key/kind/read-before-write, overlays managed fields where applicable, validates/copies/serializes the record and replaces the working map's slot. Later get/list parses and validates it again (`src/store/kernel.ts:285`, `src/store/kernel.ts:347`, `src/store/kernel.ts:267`).
3. At transaction end identity digests are checked; before/after records are decoded for effects, identical text writes dropped, revisions/finalizer run, and all remaining strings plus encoded meta are committed together. Errors before backend.commit leave backend state unchanged (`src/store/kernel.ts:418`, `src/store/kernel.ts:440`, `src/store/kernel.ts:529`). MemoryStorage builds a complete replacement map before swapping maps/meta (`src/store/memory.ts:32`). Readers then observe the retained generic JSON, not a validated DecisionInputs object.
4. Memory find and working-set index overlays JSON.parse the text; changedFields JSON.stringify-compares top-level values, including potentially large inputs; store write/drop decisions compare full serialized text (`src/store/memory.ts:24`, `src/store/kernel.ts:253`, `src/store/effects.ts:49`, `src/store/kernel.ts:443`). Equal JSON-shaped values can be normalized in key order by the codec; instants under typed schemas become canonical UTC, while strings inside `inputs:json` remain strings (`src/records/schema.ts:65`, `src/records/schema.ts:189`).
5. Engine tests explicitly stringify/parse each proposal's inputs, call the engine decoder, and replay; assertions terminate on decoder null rather than calling replay in that branch (`src/engine/__tests__/fixturesA.ts:303`). This is an evidenced repeated serialization path, separate from store serialization.

No byte count, character count, array-length cap, recursion-depth cap or truncation is enforced by the envelope decoder, JSON schema, backend string interface, memory backend or context snapshot builder just read (`src/engine/replay.ts:71`, `src/records/schema.ts:174`, `src/store/kernel.ts:16`, `src/store/memory.ts:32`, `src/engine/decide.ts:1026`). Context grows with candidate-bill records and retained other events; every decision can carry its own such snapshot. Canonical ordering computes stable JSON for tied sort keys (`src/engine/canonical.ts:24`), making it another size-sensitive consumer by work proportional to input representation, not a configured limit. Searches of all registered `src/` for size/limit/length/truncate/serialize/JSON found no transport or implemented SQLite adapter for Decision inputs; the SQL port is a declaration (`src/store/port.ts:92`). Host/native/database transport limits are **unresolved outside this source boundary**, not asserted unlimited.

## Already-producible shapes through history

All historical entries below are **only producible/evidenced in repository code**, not observed in a deployed store. Commit identifiers identify the inspected producer era; no envelope version bump accompanies these changes.

| Producer era/change | Shape and next operation at pinned reader |
|---|---|
| `00919ef` S2 records | Decision.inputs uses generic JSON; current repository's `{}` fixture preserves that legal generic shape. Generic read succeeds; engine decode rejects `{}`. Historical schema: `00919ef:src/records/records.ts:134`; current JSON field: `src/records/records.ts:150`. |
| `d5667a3` first engine | v1, 3 outer fields, **11 context keys** (current set without otherEvents/unitOwner); correction facts lack ended; past_due lacks dateKnown/paymentsHeld; trust lacks mismatch; received relation lacks confirms_scheduled. Historical evidence: `d5667a3:src/engine/types.ts:209`, `d5667a3:src/engine/types.ts:217`, `d5667a3:src/engine/facts.ts:5`, `d5667a3:src/engine/facts.ts:53`, `d5667a3:src/engine/decide.ts:704`. Generic reader retains these; current decoder rejects the context key count, and affected facts also fail current exact counts. Direct replay lacks required otherEvents and cannot run the current spread normally (`src/engine/replay.ts:27`). |
| `41fcb67` | Adds mismatch trust value; earlier trust values remain valid current domains. `41fcb67:src/engine/facts.ts:5`; current `src/engine/facts.ts:111`. |
| `27c5482` | Adds confirms_scheduled relation and required ended correction field. Old correction facts lacking ended remain distinguishable by missing key and are refused by current checkFacts; old allowed relation values remain accepted. `27c5482:src/engine/facts.ts:22`, `27c5482:src/engine/facts.ts:63`; current `src/engine/facts.ts:145`. |
| `728ec58` | Adds **12th context key otherEvents**, extends correction link with same_email. Current decoder refuses 12-key context (unitOwner missing); direct replay later reads `recorded.kind` from missing unitOwner. `728ec58:src/engine/types.ts:229`; current `src/engine/replay.ts:50`. |
| `e69c995` | Adds **13th context key unitOwner**, replay fallback, past_due dateKnown. Past_due facts have 13 keys, missing current paymentsHeld: current checkFacts refuses them. Other roles whose facts fit current domains and 13-key context can pass the current shallow decoder. `e69c995:src/engine/types.ts:238`, `e69c995:src/engine/facts.ts:67`; current `src/engine/facts.ts:157`. |
| `e3e2498` | Adds past_due paymentsHeld, yielding the current **14-key past_due facts**. No envelope version change. `e3e2498:src/engine/facts.ts:67`, `e3e2498:src/engine/facts.ts:157`. |
| `7142561` | Adds optional state reportedFailures with array check, without changing 13 context keys; absent is accepted. Current `src/engine/types.ts:61`, `src/engine/replay.ts:83`; history inspected `7142561:src/engine/replay.ts:74`. |
| `55b9adb` | Adds optional observation.sentAt; missing remains allowed. Current `src/engine/types.ts:271`, `src/engine/replay.ts:34`; history inspected `55b9adb:src/engine/replay.ts:27`. |
| `d9f8ca0` through pinned revision | Replay gains canonicalization and malformed-evidence refusal, while envelope remains v1/13 context keys. Current `src/engine/replay.ts:25`; historical `d9f8ca0:src/engine/replay.ts:25`. |

An earlier 13-key past_due facts object is distinguishable from current facts by missing paymentsHeld; an earlier 11/12-key context is distinguishable by key set/count. Earlier and current values sharing the full current shape do not carry an era identifier beyond version 1, and current decoder does not infer the writer era. Direct replay does not migrate any older shape; it simply consumes the present context and recalculates using current code (`src/engine/replay.ts:25`, `src/engine/replay.ts:71`). StoreMeta's optional cycleFloors was absent in `00919ef:src/records/records.ts:270` and present by `302bf43:src/records/records.ts:280`; absence remains codec-valid (`src/records/records.ts:292`).

## Contradictions, disconfirming cases, tests and surprise

- The decoder comment says context has every part replay reads, but the implementation validates only selected containers and counts; null unitOwner/observation/calendar can pass its shallow checks. This is a boundary difference established by the code, not an executed malformed-input claim (`src/engine/replay.ts:68`, `src/engine/replay.ts:80`).
- Generic strict schemas reject unknown typed members, while nested `Decision.inputs` remains generic JSON and permits unknown envelope/context members. Existing generic `{}` fixtures disconfirm an inference that a stored Decision necessarily holds decodable engine inputs (`src/records/records.ts:150`, `src/testing/storeSuite.ts:154`).
- Current context count is 13, not 14; current past_due facts count is 14. Both are counted from exact source fields, not from a proposed shape (`src/engine/replay.ts:78`, `src/engine/facts.ts:157`).
- Tests cover encode/decode round trips for every record kind and unknown typed members (`src/records/__tests__/codec.test.ts:331`), ordinary generated-input direct and JSON-round-trip replay (`src/engine/__tests__/fixturesA.ts:303`), reordered retained events and 12 proposals (`src/engine/__tests__/reviewCycle18.test.ts:562`, `src/engine/__tests__/reviewCycle18.test.ts:596`), frozen input preservation (`src/engine/__tests__/reviewCycle18.test.ts:605`), and repeated-kind refusal (`src/engine/__tests__/reviewCycle18.test.ts:729`). They do not constitute version-2 or malformed-envelope compatibility tests. No tests were run for this research.
- Surprise: the version stays 1 while both exact context membership and required facts membership changed historically; generic storage and direct replay enforce substantially different contracts from the dedicated decoder. The retained `facts` value gates decoder admission but is not replay's decision authority (`src/engine/replay.ts:74`, `src/engine/replay.ts:63`).

**Coverage line:** Read `src/engine/{types,facts,replay,decide,canonical,owner,rules,relate}.ts`, exported engine index, `src/records/{records,schema,codec,index}.ts`, `src/store/{kernel,memory,port,effects}.ts`, relevant fixture/replay/codec/kernel tests, `src/testing/storeSuite.ts`, application declarations, and contextual C2/C3 contracts. Searched all `src/` by DecisionInputs/decodeDecisionInputs/checkFacts/replay/inputs/version/schemaVersion/selection, then by JSON serialization, size/limit/length/truncate/SQLite consumer patterns. Read pinned-ancestry logs/diffs and source at d5667a3, 41fcb67, 27c5482, 728ec58, e69c995, e3e2498, 7142561, 55b9adb, d9f8ca0, 00919ef and 302bf43 for envelope/facts/meta evolution. `git log -S 'version: 2' -- src` and `git log -S 'selection' -- src` returned no matches. No web or forbidden external code was read.

## Cross-mission discoveries and cold boundaries

Only M06 was assigned. The built storage reader, dedicated decoder, and direct replay are three distinct entry contracts; callers cannot infer one's acceptance from another's (`src/records/records.ts:150`, `src/engine/replay.ts:25`, `src/engine/replay.ts:71`).

The version-2 envelope/selection/14-context-key population is **trail cold in the registered source**, after (1) symbol and literal searches across src, (2) exhaustive producer/type/decoder read, (3) history pickaxe/log/source inspection. That is evidence of no implementation found in this revision/ancestry, not evidence about another revision or deployed bytes. A registered producer/type/decoder revision containing those members would settle its shape; none is presently supplied. This does not prevent answering the pinned-reader handling above. Deployment populations and transport/native size limits require actual store/adapter evidence and cannot be settled from these repositories. No technical repair or preferred solution is proposed.
