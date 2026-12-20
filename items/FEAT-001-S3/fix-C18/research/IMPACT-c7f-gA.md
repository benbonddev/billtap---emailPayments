# Boundary research: external producers and deployed populations

Application revision read: `7fede5571de0c24d696acc5c96f7fd839d2dc526` (`git rev-parse HEAD` matched the dispatch). All application citations below are relative to `/workspace/scratch/628c0886f810/emailpayments-resume-src` at that revision. Isolation: procedural. Source roots were read only. No runtime commands, web access, external repository inspection, or deployed-store access were used. Tests cited here were read, not run.

The assigned missions concern application/deployment sources outside the implemented local boundary. This report establishes the local seams and their concrete behavior, and leaves external producer/deployment facts unresolved. The source inventory contains `src/app/types.ts` but no application implementation; that file declares dependency and API interfaces (`src/app/types.ts:170`, `src/app/types.ts:183`). Its introductory comment assigns behavior to S6 (`src/app/types.ts:1`); this is consistent with the inventory, but the comment alone is not proof of any future implementation. The host is likewise an interface (`src/ports/host.ts:84`). The dispatch registers no mounted external application root or deployed store.

## F01 · B/H: external binding/state producer

**Answer and reach: partial; external producer trail cold.** The exact producer/validator map and its execution phases cannot be established from the permitted roots. The following are enumerated local contracts and derived local transitions, not evidence of the external application layer's preprocessing or uniqueness guarantees.

### Local input contracts and candidate source records

`BindingRevisionView` has the following complete declared field set (`src/engine/types.ts:15`):

| Fields | Required shape and local meaning |
| --- | --- |
| `bindingId`, `billId`, `accountId` | Required string identities. |
| `revision`, `current` | Required number and boolean; `current` distinguishes the live view. |
| `status` | Required `active | broken | paused`. |
| `senderDomain`, `signingDomains` | Required string and readonly string array. |
| `accountSuffix`, `amountLocator`, `directoryEntryId` | Optional strings. |
| `statementLabel` | Optional object with required `label`, `meaning` strings and `confirmed` boolean. |
| `autoBasis` | Optional object with required `templateId`, `digest` strings. |
| `statementSeen`, `probation`, `assumeAutopay`, `rangeIsWholeBill` | Required booleans. |
| `autoLevel`, `demotedCyclesLeft` | Required `ask | auto` and `0 | 1 | 2`. |

The field declarations and optionality are at `src/engine/types.ts:16` through `src/engine/types.ts:35`. The persisted `BillEmailBinding` shares these fields but uses `id` and has additional parser/lifecycle/offer fields; it has no persisted `current` field (`src/records/records.ts:83`). Consequently the stored binding schema is a possible source shape, not an implemented mapping to the engine view. No local code proves how historical revisions or `current` are constructed.

`EngineState` requires `bindings`, `host`, `cycles`, `attempts`, `allocations`, `overlays`, `pending` arrays, and optionally `reportedFailures` (`src/engine/types.ts:53`). Each failure carries required `billId`, `claim`, `observationId` (`src/engine/types.ts:71`). `HostBill` requires identity/name/status, capture completeness, amount, last paid, recurrence, nullable debt, occurrences, and optional card target; `HostOccurrence` requires key/fingerprint, due/owed/remaining values, reconciliation/uncertainty/state/deferral/cancellation flags, payments, blocking and ceiling values, and optional `replaces` (`src/ports/host.ts:6`, `src/ports/host.ts:34`). These are TypeScript interfaces, with no runtime host decoder in the enumerated tree.

Stored cycles use `occurrence` as their store key, pending payments use `operationId`, and bindings/attempts/allocations/overlays default to `id` (`src/records/records.ts:254`, `src/records/records.ts:271`). A store key selects one record; this does not establish unique binding revisions, unique `current` views, unique host IDs/occurrence keys, or duplicate-free arrays handed to the engine. The concrete memory backend sets one value per `(kind,key)` (`src/store/memory.ts:36`). The generic record array validator iterates in supplied order and does not deduplicate (`src/records/schema.ts:91`). The generic object validator enforces known fields and required fields (`src/records/schema.ts:130`).

### Local processing boundaries and uniqueness behavior

| Boundary | Observed behavior | Reach |
| --- | --- | --- |
| Direct `resolveOwner` | Calls `resolveEvent` directly and reduces its result to owner/candidates/none (`src/engine/owner.ts:117`). It does not call `canonicalState` or event validation. | Derived for this entry point. External callers unknown. |
| Binding lookup | For each interpretation, first `.find` exact `(bindingId,revision)`, otherwise first `.find` same binding with `current`; accepts only active/broken and then first `.find` host bill by ID (`src/engine/owner.ts:87`). | Derived; duplicates are not rejected here. |
| `decide` | Rejects malformed events, canonicalizes input, forms units, orders them, produces each proposal, applies its changes to local state, returns proposals (`src/engine/decide.ts:166`). | Derived for this entry point. |
| Event validation | Rejects repeated event indices and repeated claim kinds within one interpretation; the validator does not inspect state-array uniqueness (`src/engine/decide.ts:128`). | Enumerated validator. |
| Canonical input/state | Sorts binding views by binding ID/revision; host bills by ID, occurrences by due date/key, payments by paid date/ID; cycles by occurrence; attempts/allocations/overlays by ID; pending by operation ID (`src/engine/canonical.ts:69`, `src/engine/canonical.ts:95`). | Derived; sorting preserves duplicates. |
| Equal primary keys | `sortByKey` breaks ties with canonical JSON text and returns every member (`src/engine/canonical.ts:28`). | Derived; no uniqueness assertion. |
| `applyChanges` | Copies arrays, processes changes in supplied order, returns canonical state after the loop (`src/engine/state.ts:50`, `src/engine/state.ts:83`, `src/engine/state.ts:225`). It does not canonicalize before applying the changes. | Derived for this entry point. |

The first consumer that decides an occurrence can also depend on first-match behavior: `findOccurrence` walks host bills and their occurrences and returns its first key match (`src/engine/combine.ts:274`); `cycleFacts` takes the first cycle with the key and constructs an attempt map from the array (`src/engine/combine.ts:282`). These facts do not show that duplicate identities occur in any producer or deployed state.

### Nested collection flow

| Collection | Storage/entry and transformations | Local consumer/observable output |
| --- | --- | --- |
| `signingDomains` | Persisted required string array; engine view retains a readonly string array (`src/records/records.ts:85`, `src/engine/types.ts:24`). `canonicalState` sorts outer views and does not replace this nested array (`src/engine/canonical.ts:95`). | `acceptSigner` lowercases to a Set and tests whether any verified signer is accepted; `acceptedSignerOf` finds the first accepted signer in the supplied verdict (`src/engine/relate.ts:16`, `src/engine/relate.ts:23`). It also survives in proposal context via retained binding views (`src/engine/decide.ts:1056`). |
| `replaces` | Optional host occurrence key array (`src/ports/host.ts:31`); `canonicalHost` rebuilds occurrences/payments while retaining other properties (`src/engine/canonical.ts:70`). | `displace` takes the first occurrence whose `replaces` includes the old key, and emits allocation moves plus a cycle-state move (`src/engine/displace.ts:63`, `src/engine/displace.ts:73`). No external application of that plan is present. |
| `paymentsToCheck` | Optional `CycleState.openRedacted` object containing required string array (`src/records/records.ts:200`); outer-cycle sorting retains it (`src/engine/canonical.ts:100`). | `cycleFacts` returns the list unchanged as `toCheck`, defaulting to `[]` (`src/engine/combine.ts:350`). `combinedOf` supplies those facts to `combineFacts` (`src/engine/combine.ts:389`). A public API method for cycle views is declared, not implemented (`src/app/types.ts:189`). |
| `countedEmailPayments` | Required pending-payment string array (`src/records/records.ts:127`); outer-pending sorting retains it (`src/engine/canonical.ts:104`). | Recorded pending rows with a payment ID become `manualPayments[].notLinkableTo` without array normalization (`src/engine/combine.ts:381`). The public view's corresponding field is declared (`src/app/types.ts:101`); its application mapping is unknown. |
| `evidenceIds` | Required attempt/overlay arrays (`src/records/records.ts:112`, `src/records/records.ts:119`). Create changes copy them verbatim; reschedule/attach/status add the observation only if absent (`src/engine/state.ts:85`, `src/engine/state.ts:97`, `src/engine/state.ts:105`, `src/engine/state.ts:115`, `src/engine/state.ts:201`). | They survive in retained attempts/overlays in proposal context (`src/engine/decide.ts:1059`). Store write effects treat added evidence by Set membership (`src/store/effects.ts:64`). This does not establish external evidence ordering. |

### Execution phases and state changes

The local engine path is synchronous: validate events → construct canonical copies → resolve/order units → build proposal → apply ordered changes to copied state → return proposal array (`src/engine/decide.ts:166`). The earlier state becomes a changed local state between units (`src/engine/decide.ts:190`); a proposal records the state it read before that proposal's changes (`src/engine/decide.ts:588`). No store callback, durable write, asynchronous suspension, resource capacity limit, or restart checkpoint is on this path. The state observer is the next unit and ultimately the proposal consumer; the external durable producer's atomicity and legal stopping points remain unknown.

Within `applyChanges`, absent attempt/allocation/overlay records become provisional-ID records; attempts receive evidence/status/date changes, allocations can be reversed/suspended/reallocated, cycles receive statement/balance/closure/displacement changes, moved cycle fields transfer from old to new occurrence, and a binding update sets `statementSeen` (`src/engine/state.ts:85`, `src/engine/state.ts:123`, `src/engine/state.ts:138`, `src/engine/state.ts:185`, `src/engine/state.ts:220`). Pending rows and host records are retained, rather than produced by that function's cases (`src/engine/state.ts:226`). Direct `resolveOwner` returns a resolution without a state write (`src/engine/owner.ts:117`).

**Disconfirming checks and surprise.** The existence of persisted record schemas did not yield an application producer. The fixtures do construct inputs (`src/engine/__tests__/fixturesA.ts:268`), but are tests with explicit defaults, including empty pending/calendar arrays; they cannot establish production preprocessing. A notable difference is that direct owner resolution lacks the input normalization performed by `decide`, while `applyChanges` normalizes only its returned state.

**Coverage line:** Enumerated all files beneath `src/` and `context/`; identifier search for `BindingRevisionView`, `EngineState`, `resolveOwner`, `applyChanges`, `current`; behavior search for constructors, `implements EmailPayments`, `implements BillTapEmailHost`, `openEmailStore`; nested-field searches across engine/store/ports/app; read engine types, canonicalization, entry-loop/context sections, state application, owner lookup, signer helpers, combine/displace sections, host/app interfaces, persisted schemas, codec, memory store, and fixture construction. No external application registrations or producer implementation were found; no host source was read.

## F02 · B/A: external serialization identity producer

**Answer and reach: partial; external content identity producer trail cold.** Local code exposes `contentDigest` as a supplied string and compares that string. It does not establish the external application layer's digest input, proposal-to-record mapping, persisted ID renaming, or retry orchestration.

### Exact local shapes and serialization boundary

`DecisionProposal` requires subject, nullable bill/occurrence, outcome, rule ID, result, reasons, owner, candidates, changes, effects, cards, inputs; accepted signer, owner locator and template digest are optional (`src/engine/types.ts:282`). Its `inputs` has required `version: 1`, `facts`, `context` (`src/engine/types.ts:253`). The context's required fields are event index/kind/interpretations, nullable claim kind, unit owner, observation, other events, nullable copy/freshness, calendar, home zone, now and state; only observation `sentAt` and state's `reportedFailures` are optional within these declared shapes (`src/engine/types.ts:260`, `src/engine/types.ts:67`).

A persisted `Decision` additionally requires `id`, `revision`, `rulesVersion`, `current`, `contentDigest`, `decidedAt`; it stores `inputs` as generic JSON, has an optional owner and several optional stamps/assertions, and does not store the proposal's changes/effects/cards as fields (`src/records/records.ts:134`). This difference requires an external mapper; no mapper was located. `CommitIdentity` is exactly `{ decisionId: string, contentDigest: string }` (`src/store/port.ts:13`). Neither shape defines how digest content is chosen.

The concrete record serializer is `JSON.stringify(schemaOf(kind).check(record, '$'))` (`src/records/codec.ts:15`). Record object schemas enforce known fields and visit fields in schema order; optional absent/undefined fields are omitted (`src/records/schema.ts:130`). Generic JSON (`Decision.inputs`) recursively sorts object keys, omits undefined object properties, preserves array order/duplicates, and rejects holes or non-JSON values (`src/records/schema.ts:174`). This is the exact local record encoding rule. It is not evidence that `contentDigest` hashes that encoding.

### Proposal → context → replay path

1. `decide` canonicalizes its input before reading state and events, then makes proposals in its unit order (`src/engine/decide.ts:166`). `decideUnit` records inputs with version 1, the computed facts and `contextOf` (`src/engine/decide.ts:588`).
2. `contextOf` retains interpretations and the given unit owner, records observation location/set-aside/optional sent time, filters other events to the candidate bills' binding IDs, retains raw calendar closures/home zone/now, and filters state collections to candidate bills (`src/engine/decide.ts:1026`). It returns references/filtered arrays; it does not perform record encoding or persist a Decision.
3. Calendar construction normalizes closures with date validation, Set deduplication and sorting (`src/core/bankingCalendar.ts:89`). `envOf` separately retains the input closure object as `calendarClosures` (`src/engine/decide.ts:60`); `contextOf` returns that object (`src/engine/decide.ts:1052`). Thus equal normalized calendar behavior does not imply equal context arrays or equal serialized input bytes. The observed normalization is separate from unknown external content identity generation.
4. `decodeDecisionInputs` checks version/facts and exact top-level/context field counts, required state arrays and basic event-array/index shapes, then casts the value (`src/engine/replay.ts:71`). It does not deeply validate engine state record uniqueness or nested arrays.
5. `replay` validates rebuilt events, canonicalizes context/verdict, constructs the calendar/environment, reconstructs a unit, throws if no corresponding unit exists, and returns only outcome/rule ID/facts (`src/engine/replay.ts:25`, `src/engine/replay.ts:62`). It does not read a store or compare `contentDigest`.

**State changes:** supplied input → canonical copied input → retained proposal `inputs`; stored JSON → decoded plain record; decoded decision inputs → canonical replay context → returned outcome/rule/facts. These are observable returned/serialized values. There is no local call from proposal generation to a store transaction, and replay does not mutate durable state (`src/engine/decide.ts:203`, `src/engine/replay.ts:64`, `src/records/codec.ts:15`).

The provisional ID implementation returns `@proposal:local`, resolves local references using the proposal index and recognizes those IDs back into refs (`src/engine/state.ts:10`). The comment assigns persisted renaming to S6. A test helper simulates renaming by JSON text replacement (`src/engine/__tests__/reviewCycle18.test.ts:29`); it is not a production ID mapper. The store independently supplies counter IDs `${installationId}:${kind}:${next}` (`src/store/kernel.ts:360`); no located code connects that allocator or decision-derived names to the engine's provisional IDs.

### Final local identity comparison and its observable results

The store transaction queues work (`src/store/kernel.ts:182`). Before expectation checks or executing the write callback, it rejects repeated decision IDs, reads each existing Decision by ID, returns `email_changed` with `['identity']` on unequal digest strings, returns `already_applied` if all supplied identities already exist with equal strings, and throws if only some exist (`src/store/kernel.ts:199`). After the callback, it requires every supplied identity to be present with that exact digest (`src/store/kernel.ts:418`). It finally commits accumulated writes and meta together through its backend and returns committed revisions (`src/store/kernel.ts:529`). The memory backend builds replacement maps before applying them (`src/store/memory.ts:32`).

Therefore, **derived conditional answer** for equal-semantic/different-byte contexts: if an external caller supplies the same decision ID and equal digest strings, the store answers `already_applied`; if the strings differ it answers `email_changed` with identity regardless of semantic equivalence. The local store does not compare context bytes or meanings. Which string the external producer supplies for the two contexts is unresolved, so no unconditional external retry result follows.

**Tests and disconfirming cases.** The store suite explicitly supplies arbitrary `g1`/`g-other` strings and verifies callback suppression and unchanged stored state for both identity paths (`src/testing/storeSuite.ts:602`, `src/testing/storeSuite.ts:642`). Fixture replay checks both direct inputs and a JSON/decode round trip (`src/engine/__tests__/fixturesA.ts:303`). Neither computes production `contentDigest`. The surprising boundary is that exact identity-string comparison and plain-JSON storage are both implemented, while their production connection is absent from the permitted tree.

**Coverage line:** Identifier searches for `contentDigest`, `DecisionProposal`, `Decision.inputs`, `provisionalId`, `newId`; behavior searches for `encode`, `JSON.stringify`, `stableStringify`, `transact`, Decision writes, retries/replay; read proposal/context construction, engine type contracts, canonicalization, calendar normalization, replay decoder/consumer, record schema/codec, store transaction identity/commit path and ID allocation, store identity suite and test renaming/replay helpers. No external application writer or serialization identity producer found; no historical design used as behavioral proof.

## F03 · G: deployment population

**Answer and reach: excluded from available observation; deployment facts unresolved.** This mission is conditional on deployed stores being available. The dispatch exposes no deployed database/store capability or populated store artifact. No deployed records were observed. This is not a claim that a deployment or relevant data population is empty.

The enumerated local backend is process-memory maps (`src/store/memory.ts:10`); test-named storage is retained in a test module Map (`src/testing/storeSuite.ts:30`). The backend interface permits another implementation (`src/store/kernel.ts:24`), and the SQL driver is only a port interface (`src/store/port.ts:95`). These facts cannot settle a production population.

For the requested fields, the code-accepted shapes are:

| Requested shape | Code-accepted/producible evidence | Next supported local consumer |
| --- | --- | --- |
| `DirectoryVersion` closures | Required civil-date arrays; array validator retains ordering/duplicates (`src/records/records.ts:171`, `src/records/schema.ts:91`). No deployed literals observed. | Generic store decode; a separately supplied calendar argument is normalized by `bankingCalendar` (`src/records/codec.ts:20`, `src/core/bankingCalendar.ts:100`). The application directory-to-calendar mapping is unresolved. |
| `BillEmailBinding.signingDomains` | Required string array (`src/records/records.ts:83`). | Generic decode; external mapping to view unknown; signer acceptance uses Set membership once supplied (`src/engine/relate.ts:16`). |
| `CycleState.openRedacted` | Optional object, required `paymentsToCheck` string array if present (`src/records/records.ts:200`). | `cycleFacts.toCheck`, absence defaults to `[]` (`src/engine/combine.ts:350`). |
| `PendingManualPayment.countedEmailPayments` | Required string array (`src/records/records.ts:127`). | Recorded rows with a result payment ID produce `manualPayments.notLinkableTo` (`src/engine/combine.ts:381`). |
| `Observation.verdict.reasonCodes` | Required string array (`src/records/records.ts:52`, `src/records/records.ts:95`). | Dup-header decision uses `includes('duplicated_header')` only when failed (`src/engine/relate.ts:30`); canonical verdict changes verified-signer order, not reason codes (`src/engine/canonical.ts:91`). |
| Attempt/overlay `evidenceIds` | Required string arrays; create changes copy input, later evidence updates suppress only new repeated insertion (`src/records/records.ts:112`, `src/records/records.ts:119`, `src/engine/state.ts:85`, `src/engine/state.ts:105`). | Retained in decision context and used for added-evidence write effects (`src/engine/decide.ts:1059`, `src/store/effects.ts:64`). |
| `Decision.inputs` | Any schema-accepted JSON; engine-generated inputs have version 1 (`src/records/records.ts:151`, `src/engine/decide.ts:588`). | Generic JSON decode, then optional engine `decodeDecisionInputs`/`replay` API (`src/records/codec.ts:20`, `src/engine/replay.ts:71`, `src/engine/replay.ts:25`). No production orchestration of these APIs found. |

These are code-accepted shapes, with some concrete engine production paths, not observed deployments or claims that every shape is valid product history. The schema/codec can preserve ordered and duplicated arrays because `arr` performs a sequential copy with per-element validation (`src/records/schema.ts:91`); no inferred population size or era follows. No deployed restore/retry/reverse/reconcile/retire sequence was available to trace. Writer-era analysis would not establish current holdings without an actual store/version record, and the mission's deployment precondition was unmet.

**Contradictions/disconfirming checks and surprise.** Test records and in-memory named-storage reopen mechanisms could look like persistent population evidence, but they are fixtures/factories (`src/testing/storeSuite.ts:30`, `src/testing/storeSuite.ts:150`). They were excluded from deployment observations. No contradiction with an observed deployment can be established. The distinction between generic stored JSON and the narrower replay decoder is material: a schema-decodable Decision need not be an engine-replayable Decision (`src/records/records.ts:151`, `src/engine/replay.ts:71`).

**Coverage line:** File inventory under permitted `src/` and `context/`; file-name search for `.db`, `.sqlite*`, `.json`, adapter/application/migration names; searches for `SqlDriver`, backend constructors, `openEmailStore`, and requested nested fields; read memory backend, backend/SQL interfaces, test storage factory, record arrays/JSON schemas, codec and next engine consumers. No deployed store was supplied or opened, no deployment query ran, and no population/history claim is made.

## Cross-mission discoveries and unresolved work

The implemented observation boundary is a returned engine proposal plus an independently usable store transaction contract. There is no observed bridge from binding/host/store source records into `EngineState`, from a proposal into persisted Decision/related writes, or from those stored values into the declared public API (`src/engine/decide.ts:203`, `src/store/port.ts:84`, `src/app/types.ts:183`). These are the external facts F01/F02 request; the local code cannot substitute for that bridge.

After three distinct search strategies—identifier cross-references, behavior/constructor/write searches, and the finite source-file inventory plus contract seams—F01 and F02 are trail cold at the external layer. F03's conditional deployed-store precondition is unmet. The resolving observations are respectively: (1) an authorized mounted implementation of the external state producer, with its runtime validators/registrations; (2) an authorized mounted implementation of the Decision writer/identity and ID mapper plus retry entry points; (3) authorized deployed-store records and writer-version metadata. The follow-up file preserves these as neutral missions. No solution or preferred change is proposed.
