verdict: complete (M30, M31, M32 answered; nothing cold). I could NOT write out/REPORT.md, out/FOLLOWUP.md or out/RESULT.md: the Write tool refused ("Subagents should return findings as text, not write report files"). The full report, FOLLOWUP and RESULT are in this message, so the caller should persist them if the workflow needs the files. No files were written. The roots' Git state is untouched (`git status --short` empty).

# REPORT: Group 6, event input validation and error surfaces (M30, M31, M32)

Revision read: `/home/claude/billtap---emailpayments-src/src` and `/context` at `f91b06bc17197723cd85dcfa5470a7666c38262e`. Design copies are at `/home/claude/billtap---emailpayments-design` (written `design:` below). Other paths are relative to `/home/claude/billtap---emailpayments-src`.

How reproductions ran: granted commands only, in a disposable copy at `/tmp/c18g6/work` (`npm ci` there). Baseline `npx jest src/engine` was 26 suites and 417 tests, all passing, before any probe. Two copy-only additions were made:
- a logging hook at the start of `candidatesOf` in the copy's `src/engine/owner.ts`;
- probe tests `zprobe.test.ts`, `zharness.test.ts` and `zstack.test.ts` under `src/engine/__tests__/` in the copy.

Text copies are at `/tmp/c18g6/zprobe.test.ts.copy` and `/tmp/c18g6/zharness.test.ts.copy`; raw output is `/tmp/c18g6/repro.json`. `/tmp` may not persist, so every result is stated in full below.

Reach words: observed, enumerated, derived, excluded, unresolved.

Governing fact: **`src` contains no producer of engine input and no application seam.**
- `src/app/` holds only `types.ts`, whose header says the application layer "is S6's" (`src/app/types.ts:3-4`).
- There is no `src/app/ingest.ts` and no `src/index.ts`; `src/` has `app core engine ports records store testing`.
- The only non-test consumers of `decide` and `replay` input are inside `src/engine/` (derived from the listing plus the searches in coverage).

---

## M30 · J · every validation of input to `decide` and `replay`

**Answer.**
- `decide` has no input validator.
- `replay` has one validator, `decodeDecisionInputs`, which `replay` does not call. It signals failure by returning `null`.
- Every other refusal is incidental: `throw` sites in code the engine happens to reach, and native `TypeError`s from missing fields.
- No site in `src` answers `{ kind: 'ignored', reason }`. The contract is in the design copies only (quoted below).

| # | Site | Checks | Failure signal | Reach |
|---|---|---|---|---|
| V1 | Types `DecideInput` (`src/engine/types.ts:92-101`), `EngineEvent` (`:44-50`), `DecisionInputs`/`DecisionContext` (`:253-280`) | compile time only | none at run time | derived |
| V2 | `decide` (`src/engine/decide.ts:100-135`), `decideUnit` (`:506-543`) | nothing about `events`: no unique, integer or non-negative `eventIndex`; no one-claim-per-kind; no non-empty interpretations | none | observed (probe C), derived (read in full) |
| V3 | `envOf` calls `bankingCalendar(input.calendar)` (`decide.ts:53-64`, call `:59`; same in `replay.ts:35`) | closure lists are arrays (`src/core/bankingCalendar.ts:89-93`), entries parse as civil dates (`:92`, `src/core/civilDate.ts:47-52`), no date in both lists (`bankingCalendar.ts:105-108`) | throws `TypeError`/`RangeError` | observed |
| V4 | `requireCivilDate`/`dayNumber`/`addDays` (`civilDate.ts:47-52,86-89`), imported by `owner.ts:5`, `relate.ts:5`, `combine.ts:5` | a date parses and is a real day | throws `RangeError`, only when execution reaches an arithmetic site | observed, path-dependent |
| V5 | `cycleStateOrNew` (`src/engine/state.ts:33-46`) | the touched occurrence exists in the cycles or host read | throws `Error('no occurrence <key> in the host read')` (`:45`) | derived, not reproduced |
| V6 | `firstMatch` (`src/engine/rules.ts:216-219`) | some rule matches the facts | throws `Error('no outcome rule matched...')` (`:218`) | derived, not reproduced |
| V7 | `decodeDecisionInputs` (`src/engine/replay.ts:67-82`) | listed below | returns `null` | observed (probe D) |
| V7a | `checkFacts` (`src/engine/facts.ts:179-197`), called at `replay.ts:70` | `facts` is a plain object, `trigger` and `role` known, exactly the variant's keys, values in domain | returns `null` | derived |
| V8 | `replay` (`replay.ts:24-61`) | the stored inputs yield a unit for the recorded `claimKind`, after the single-owner rebuild (`:43-57`) | throws `Error('replay: the stored inputs do not give the decision they were recorded for')` (`:58`) | observed |
| V9 | Record schemas `Claim` (`src/records/records.ts:100-114`), `Decision` (`:133-156`); `int` is a safe integer (`src/records/schema.ts:49-52`); `Decision.inputs` is `json` (`records.ts:150-152`); `decode` returns `{ok:false}`, `encode`/`decodeStored` throw `SchemaError` (`src/records/codec.ts:14-24`) | `eventIndex` safe integer, `eventKey` string, `inputs` any JSON | `Decoded` or `SchemaError` | derived. These validate persisted records, not the arguments of `decide`/`replay`; no uniqueness rule |
| V10 | Store kernel (`src/store/kernel.ts:199-201`) | no decision ID repeats within one commit | throws `Error('a decision ID is repeated within one commit (DD-47)')` | derived. Downstream of `decide`; IDs are derived by S6, not in `src` |

V7 checks exactly:
- `value` is a non-array object and `version === 1`;
- `checkFacts(facts) !== null`;
- `context` is a non-array object with exactly the 13 keys `eventIndex, kind, interpretations, claimKind, unitOwner, observation, otherEvents, copyOf, freshness, calendar, homeZone, now, state`;
- `state` has arrays `bindings, host, cycles, attempts, allocations, overlays, pending`, plus `reportedFailures` as an array when present;
- `interpretations` and `otherEvents` are arrays, and `typeof eventIndex === 'number'`.

V7 does not check:
- that `eventIndex` is finite or an integer;
- the value of `context.kind`;
- the element shapes of `interpretations` or `otherEvents`;
- `unitOwner`, `observation`, `calendar`, `homeZone`, `now`;
- that `claimKind` occurs in the event;
- that `eventIndex` differs from every `otherEvents` index;
- uniqueness of claim kinds.

**Reproduction (observed, probes C and D).** Each row is one input; everything else is a valid single-receipt email.

| Input | Result |
|---|---|
| control: one received claim, `eventIndex 0` | 1 proposal, key `0:received`, `R9.auto` |
| claim date `'garbage'` or `'2026-02-30'`, amount equal to a user entry's | `decide` throws `RangeError: not a civil date`, from `dayNumber(claim.effectiveDate)` at `src/engine/owner.ts:493` inside `resolveReceived` (`:386`) |
| claim date `'garbage'`, amount matching no entry (7000) | no throw; 1 proposal `R9.ask` (`owner.ts:493` short-circuits on the amount test) |
| `eventIndex` NaN, -1, 1.5, `'x'` | 1 proposal each; keys `NaN:received`, `-1:received`, `1.5:received`, `x:received` |
| interpretation with `claims: []`; `events: []`; event with no interpretations | 0 proposals, no error |
| claim kind `'bogus'` | 0 proposals, no error |
| `amountCents: NaN` | 1 proposal `R9.ask` |
| `amounts` undefined; `events` undefined | `TypeError` (`reading 'find'`; `reading 'flatMap'`) |
| calendar date in both lists; malformed closure date; `closuresAdded` undefined | `RangeError`; `RangeError`; `TypeError` (V3) |
| binding unknown to state | 1 proposal, key `0:owner`, `R4.unbound` |
| `homeZone: 'Nowhere/Land'`; `now.device: 'yesterday'` | 1 proposal each, no error |
| D: stored input unmodified | decode ok; replay `auto`/`R9.auto` |
| D: `otherEvents[0].eventIndex` set equal to main index; a second `received` claim appended; `eventIndex: 1.5`; `context.kind: 'other'`; malformed `otherEvents` element | decode ok; replay `auto`/`R9.auto` |
| D: `claimKind: 'credit'` (not in event); `interpretations: []` | decode ok; replay throws the V8 `Error` |
| D: `state: null`; `version: 2`; extra context key; non-object; `null` | `decodeDecisionInputs` returns `null` |
| D: `calendar` with `'x'`; claim date `'garbage'` | decode ok; replay throws `RangeError` |

Reach: observed for the listed inputs. The class "every malformed shape" is not enumerated, and whether a malformed date always throws is unresolved. Other sites compare date strings directly (for example `owner.ts:128`, `o.dueDate >= claim.effectiveDate`) and would not throw.

**Does `src` contain the `{ kind: 'ignored', reason }` seam?** No (excluded for `src` at this revision).
- `ingestEvidence` appears only as a forbidden export in `context/CONTRACTS.md:37,43`.
- `'ignored'` appears only as a `DECISION_RESULTS` value (`src/records/records.ts:21`), in `resultOf` (`src/engine/rules.ts:233-244`), and in test expectations.
- `IngestResult` and `malformed_evidence` occur nowhere in `src` or `context`.
- The design places the seam at `src/app/ingest.ts` (`design:FEAT-001-design-08_HANDOFF.md:628`, layout line `:121`) and assigns the application layer to S6 (`design:FEAT-001-S3-DESIGN-NOTES.md:24,458`).
- Built: absent. Specified: yes.

**The contract (documentation, not proof of behavior).** `design:FEAT-001-design-08_HANDOFF.md`, section "C6. The evidence seam (`src/app/ingest.ts`): module-internal (DD-07, DD-16)", heading line 628, code block 630-644. Lines 640-643 verbatim:
```
// ObservationInput and ClaimInput are Observation and Claim (C2) without ids, eventKey and attemptId.
// The seam computes each eventKey (DD-47) and answers { kind: 'ignored', reason: 'malformed_evidence' }
// when one interpretation repeats a key, and { kind: 'ignored', reason: 'duplicate' } per the text below.
// IngestResult = { kind: 'decided'; decisionIds: string[] } | { kind: 'ignored'; reason } | { kind: 'deferred'; reason }
```
- The seam input (lines 631-639) is `interpretations: { bindings: {...}[]; claims: ClaimInput[] }[]`. Each `ClaimInput` carries its own `eventIndex` (C2 `Claim`, line 195), and the seam computes `eventKey`.
- Text on lines 646-654: claim IDs derive "from the observation ID, its `eventKey` and its interpretation index"; ingest "reads the host, decides, and writes the observation, its claims, their decisions and `ProcessedMessage` in one `guardedCommit`, so a failure leaves nothing"; repeated ingest answers `ignored: 'duplicate'`.

Related statements:
- `design:FEAT-001-design-04_DECISIONS.md:176`: "DD-47 | `eventKey = eventIndex:kind`, computed by the evidence seam; repeated keys in one interpretation are refused; a repeated decision ID in one commit throws | C12-3; 02 lines 237, 239".
- `design:...04_DECISIONS.md:185`: DD-47 (amended), owner resolution once per `eventIndex`, one `eventIndex:owner` decision when there is no single owner.
- `design:...HANDOFF.md:854`: a throw before ingest's commit leaves nothing, and the next run ingests again.
- `context/specs/BillTap-Email-Payment-Detection/02-Detection-and-trust.md`, "Generic extraction" paragraph: "One email yields one payment claim; line-item layouts that yield one claim per line item arrive in Phase 2."

`malformed_evidence` is defined by one condition only, "one interpretation repeats a key". Documentation is silent on what the seam answers for two events with one `eventIndex`, a malformed date or a malformed amount (unresolved).

**Contradictions between documents and code.**
- S3 notes A5 (`design:FEAT-001-S3-DESIGN-NOTES.md:483-485`) says `decodeDecisionInputs` is checked "before replay". In code `replay` does not call it. The only caller that decodes first is the test harness (`src/engine/__tests__/fixturesA.ts:307-310`).
- S3 notes A5 says it checks "every context part". In code it checks presence and array-ness, not element shapes.

**Coverage (M30).**
- Read: `src/engine/replay.ts`, `index.ts`, `types.ts`.
- Read, in part: `decide.ts` (1-335, 480-560, 940-1007), `facts.ts:160-197`, `rules.ts:205-246`, `state.ts:1-50`, `owner.ts` (60-330, 480-550, 686-694), `core/civilDate.ts:36-110`, `core/bankingCalendar.ts:84-140`, `records/records.ts` (90-160, 225-300), `records/codec.ts`, `records/schema.ts:36-60`, `store/kernel.ts:196-215`, `ports/feat002.ts`, `app/types.ts`.
- Searches: `throw|RangeError|TypeError|assert`, `catch|try {|isCivilDate|Array.isArray|typeof`, `ingest|IngestResult|malformed|ignored|malformed_evidence`, and `from '../core`, over `src` and `context`, plus the design copies for the ingest and malformed terms.
- Design: HANDOFF lines 184-200, 255-310, 426-440, 622-656, 850-856, 925-950, 1020-1045; DECISIONS lines 82-101, 170-205; S3 notes lines 12-75, 255-265, 434-490, 538-545.
- Not read: `combine.ts`, `displace.ts`, `relate.ts` in full (only imports and `Map`/`Set` sites), `store/memory.ts`, `core/time.ts`, `zoneCalendar.ts`, `scripts/`.
- Not read, outside `CONTEXT.md`: `items/`, `history/`, `decisions/`, `views/`.

---

## M31 · A · structures keyed by `eventIndex` or a unit key, and what repeated keys do

**Where the keys come from.**
- Producer in `src`: none for production. The engine only consumes `EngineEvent.eventIndex: number` (`src/engine/types.ts:45`).
- Test builders: `ev(eventIndex, ...)` (`src/engine/__tests__/fixturesA.ts:191-193`, caller chooses) and `eventOf` (`fixturesB.ts:240-242`, hard-coded 0). `replay` takes it from `context.eventIndex` (`replay.ts:38,40`).
- Unit key `${eventIndex}:${kind}` is built at `decide.ts:83` (single owner). `${eventIndex}:owner` is built at `:83` (several cycles of one bill) and `:88` (several or no owner). `replay.ts:53` rebuilds it. It becomes `DecisionProposal.subject.eventKey` at `decide.ts:516` (type `types.ts:243-245`).
- HANDOFF line 195 is the `Claim` row of the C2 table. Context, lines 184-187: "### C2. Records (`src/records/`): the 04 data model, persisted" and "Every record has `id: string` allocated by the store (C3) or derived from its decision (DD-12) ... Field meanings are 04's; types below." Line 195, relevant fragments verbatim: "`Claim` | E | observationId; eventIndex `number` (the event's position in the email as the parser lists events, the same in every interpretation); eventKey `string` (computed by the evidence seam, DD-47: `${eventIndex}:${kind}` for a claim of the event's single owner, `${eventIndex}:owner` for an event with no single owner); interpretation `{bindingId, revision}` (DD-24); kind ...". Line 200 gives `Decision.subject` as `{kind: 'claim', eventKey, observationId}`.
- DD-24 (`design:...04_DECISIONS.md:99`): `eventKey` is "the event's index in the email", "identical across interpretations", and "one email event yields one decision whatever the number of interpretations".
- Can the producer emit duplicates? Unresolved from `src`: the parser is FEAT-002, the seam is S6, and neither is in `src`. Documentation reads `eventIndex` as a list position. In the seam's model claims sharing an `eventIndex` in one interpretation are one event. Nothing in `src` enforces uniqueness.

**Structures keyed by `eventIndex` or a unit key.**

| # | Structure | Key | Where | Effect of a repeat |
|---|---|---|---|---|
| K1 | `resolved: Map<number, Unit[]>` | `eventIndex` | `decide.ts:109`; read `:113`, set `:116`, flattened `:127` | second event with the index never gets an entry (Case B) |
| K2 | `decided: Set<string>` | unit key | `decide.ts:110`; tested `:118,127`; added `:120,129` | tested before the loop adds (Case A) |
| K3 | `Unit.eventKey` to `subject.eventKey` | unit key | `decide.ts:33,83,88,516` | two proposals can share a subject |
| K4 | `provisional.sort(compareUnits)` | `(KIND_RANK, eventIndex)` | `decide.ts:91-97,107` | ties keep input order (stable) |
| K5 | `Candidate.emailClaims` | `eventIndex` (exclusion) | `src/engine/owner.ts:96-100` | a same-index event is not "another event" |
| K6 | `DecisionContext.otherEvents` | `eventIndex` (exclusion) | `decide.ts:984-988` (filter `:985`), `types.ts:272` | a same-index event is dropped from stored context |
| K7 | `DecisionContext.eventIndex`, `claimKind` | event and kind | `decide.ts:972,975`; `types.ts:261,266` | `claimKind` is a kind, not a claim position |
| K8 | `replay` event list and unit lookup | `eventIndex`, then `kind` | `replay.ts:38,40,43` | takes the first unit of that kind |
| K9 | `Claim.eventIndex`/`eventKey`, `Decision.subject.eventKey` | stored fields | `src/records/records.ts:101,139-143` | no uniqueness rule; store keys by `id` (`:262-276`) |
| K10 | decision-ID repeat check | decision ID, derived by S6 (docs: `design:...HANDOFF.md:299-306`) | `src/store/kernel.ts:200-201` | throws on a repeat in one commit |
| K11 | provisional record IDs `@proposal:local` | proposal position | `src/engine/state.ts:11-20`; `decide.ts:123,131` | not affected by a repeated key |
| K12 | claim identity by object reference | the `ClaimView` object | `decide.ts:271,498`; `owner.ts:692`; `primaryClaim` `owner.ts:112-114` | equal-looking claims are different claims |

**Case A: one interpretation holds two claims of one kind (single owner).**

Path:
- `candidatesOf` keeps all claims (`owner.ts:101`).
- Ownership is judged by `primaryClaim` only (`owner.ts:155-163`).
- `unitsOf` maps every claim to a unit, so two claims of one kind give two units with one `eventKey` (`decide.ts:79-83`).
- `now` is filtered before the loop that adds keys to `decided` (`decide.ts:118` vs `:119-120`), so both units pass and both are decided in sequence, each against the state the earlier left (`:121-123`).
- The second unit goes through `refineUnit` (`decide.ts:490-503`) and is resolved on its own.
- `contextOf` stores the whole interpretation (`:974`) and only the kind (`:975`).

Observed (probe A; one bill, October open owing 10000, a settled September, verified email; "x2" means two claims of that kind in one interpretation, `eventIndex 0`):

| Input | Proposals (all `subject.eventKey` `0:<kind>`) |
|---|---|
| `received` 10000 `C-1` + `received` 10000 `C-2` (also 10000 + 7000) | #0 `auto` `R9.auto`: `create_attempt`, `allocate`, effect `payment_confirmed`, card `payment_row`. #1 `ask` `R9.ask`: no changes, card `another_payment_email` [same_payment, separate_payment]. Two proposals, one subject. |
| `scheduled` x2 (10000 on 10-05; 9000 on 10-06) | #0 `pending` `R8.pending`: `create_attempt` 10000, `allocate`, `set_hold`. #1 `notice` `R8.notice`: `create_attempt` 9000, `allocate`. Two attempts. |
| `statement` x2 (10000; 12000) | both `R7.statement`, each `apply_statement` (`expected` 10000, then 12000) plus `update_binding` |
| `failed` x2 / `returned` x2 over existing accepted `att-1` | #0 `reopen` `R6.failed.reopen`: `set_attempt_status`, `reverse_allocation`, effect `payment_reopened`. #1 `alert` `R6.open.alert`: no changes, effect `payment_failed`. |
| `cancelled` x2 | two `alert` `R6.open.alert`, no changes |
| statement + `past_due` x2 | three proposals: `0:statement`; `0:past_due` `reopen` (`set_balance_assertion` 2000, card `past_due_after_payments`); `0:past_due` `alert` (`set_balance_assertion` 3000) |
| `credit` x2 | two `ignore` `R4.credit.ignore` |
| control: one received | 1 proposal |
| control: received + scheduled | 2 proposals, keys `0:received` and `0:scheduled` |

Replay of each proposal (direct and after a JSON round trip; both decode):
- `replay` picks the unit by kind (`replay.ts:43`), so for a repeated kind it re-decides the first such claim against the state the second decision saw.
- The first proposal of every row replays to its own outcome and rule.
- The second proposal replays differently for:
  - received x2: `ask R9.ask` becomes `auto R9.same_payment` (both 10000/10000 and 10000/7000);
  - scheduled x2: `notice R8.notice` becomes `ignore R8.same_payment`;
  - failed x2 and returned x2: `alert R6.open.alert` becomes `ignore R6.already_ended`.
- It matched for statement, cancelled, past_due and credit. For statement x2 both proposals share one rule, so a match does not show which claim was re-decided.
- The repository's replay check (`fixturesA.ts:301-318`) fails on such input. Probe `zharness` (`run()` on received x2) failed with `proposal 1: expected ask R9.ask, received auto R9.same_payment` at `fixturesA.ts:306`.

Other owner shapes (probe E): a repeated kind under several owners, several open cycles of one bill, or no owner gives one `0:owner` decision (`decide.ts:79-88`), and the repeated claim has no decision of its own. For several cycles, `unitsOf` keeps only the first claim by rank (`decide.ts:82`), so even distinct kinds (received + scheduled, observed) give one decision, the received one.

Reach: observed for the listed inputs with one bill and binding; derived from `unitsOf` for the shape classes.

**Case B: two events carry one `eventIndex`.**

Path:
- `provisional` holds units of both events (`decide.ts:105-107`).
- The first unit in sorted order populates `resolved[eventIndex]` from that unit's own event (`:113-117`). Later units of either event reuse that entry and are decided only if not already decided (`:118`).
- The other event's units are never built, and `left` (`:127`) flattens only `resolved`.
- The winner is the event whose first unit sorts first under KIND_RANK, then `eventIndex`, ties by input order (`:91-97`). It is not necessarily the first array entry.
- The loser gets no proposal, change, card or effect, and is invisible to the winner: `owner.ts:97` excludes it from `emailClaims` and `decide.ts:985` drops it from `otherEvents`.
- No error.

Observed (probe B, both `eventIndex 0` unless stated):

| Input, event order in the array | Proposals |
|---|---|
| received `C-1` / received `C-2` | 1: `0:received` `auto`; second receipt has no decision |
| received / scheduled | 1: `0:received` `auto`; scheduled dropped |
| scheduled / received | 1: `0:received` `auto`; the second array entry won on rank |
| statement / received | 1: `0:statement`; received dropped |
| received `C-7` / failed `C-1` over `att-1` | 1: `0:failed` `reopen`; received dropped |
| scheduled `S-1` / cancelled `S-1` naming it | 1: `0:cancelled` `alert` `R6.open.alert`; scheduled dropped |
| control, indices 0 and 1: received / scheduled | 2: `0:received` `auto`, `1:scheduled` `R8.same_payment` |
| control, 0 and 1: received / received | 2: `0:received` `auto`, `1:received` `R9.ask` |
| control, scheduled 0 / cancelled 1 naming it | 2: `1:cancelled` `ignore` `R6.same_email`, `0:scheduled` `notice` `R8.notice` |

- The last control against the same-index cancelled row shows the winner's own outcome changes (`ignore R6.same_email` vs `alert R6.open.alert`) once the other event is hidden.
- Stored context of every Case B decision has `otherEvents: []`, so replay sees one event. Replay of each returned proposal matched.
- A hand-built stored input whose `otherEvents` repeats the main index decodes and replays to the same outcome (probe D).

Final consumers: decisions and changes are the end of `src`; apply flow, store writes, cards and reads are S6 and not in `src`. Documentation says a repeated decision ID in one commit throws (`design:...04_DECISIONS.md:176`; code `src/store/kernel.ts:201`). Case A's two proposals with one subject would collide there if S6 derives IDs from `(subject, position)` as documented (`design:...HANDOFF.md:299-306`). That derivation is not in `src` (derived from documentation, not observed).

**Coverage (M31).**
- Read: `decide.ts` (1-135, 140-335, 480-560, 940-1007), `owner.ts` (60-330, 480-550, 686-694), `replay.ts`, `types.ts`, `state.ts:1-50`, `records/records.ts`, `store/kernel.ts:196-215`, `fixturesA.ts` (whole), `fixturesB.ts:205-261`.
- Searches: `eventIndex|eventKey|event_key|EventKey` over `src` and `context`; `Map<|new Set|Record<string|throw|new Error` over `src/engine`.
- Reproductions: `npx jest src/engine/__tests__/zprobe.test.ts` (tests A to E), `zharness.test.ts`, `zstack.test.ts`.
- Not covered:
  - a repeated kind or index combined with two bindings of one bill, earlier-revision interpretations or several bills (only the several-owner shape in probe E);
  - claim-kind mixes under a repeated `eventIndex` beyond the nine in probe B;
  - `combine.ts` and `displace.ts` internals (their maps key by attempt or payment ID: `combine.ts:98,187-208,293`, `displace.ts:74`).

---

## M32 · G · callers, and stored inputs holding the two shapes

**Callers.** No non-test caller exists in `src`, `scripts` or `context` (enumerated by grep for `decide(`, `replay(`, `decodeDecisionInputs(`, `decideUnit(` plus import searches).

| Caller | Calls | On a throw |
|---|---|---|
| `src/engine/__tests__/fixturesA.ts:293` (`run`) | `decide(i)`, then queues the input (`:294`) | no `catch`; exception leaves the test; the input is not queued, so it gets no replay check |
| `fixturesA.ts:305` (`expectReplays`, run in `afterEach` `:316-319`) | `replay(i.observation.verdict, p.inputs)` | a throw or mismatching `expect` (`:306,311`) fails the test from the hook |
| `fixturesA.ts:307-310` | `decodeDecisionInputs(JSON.parse(JSON.stringify(p.inputs)))`, `expect(...).not.toBeNull()`, then `replay` | `null` fails the `expect` at `:308` |
| `src/engine/__tests__/matching.test.ts:89,141`; `decideCombined.test.ts:54,151` | `only(decide(...))` | none; propagates to Jest |
| 21 test files importing `run` from `./fixturesA`: `decideCorrections`, `decideOutcomes`, `decideOwners`, `decideStatements`, `reviewCycle1` to `reviewCycle17` | `run(i)` | as `run` |
| `src/engine/index.ts:101,108` | re-exports | n/a |
| `src/engine/__tests__/reviewCycle5.test.ts:91` | `expect(() => run(i)).not.toThrow()` | the only throw assertion; no test asserts that `decide`, `replay` or `decodeDecisionInputs` throws or returns `null` |

Outside the repositories (documentation only):
- Ingest "reads the host, decides" (`design:...HANDOFF.md:649`), and a throw before its commit leaves nothing so the next run ingests again (`:854`).
- Re-decision of eligible claims in `reevaluate` and the replay test are S6's (`design:...04_DECISIONS.md:101`; S3 notes `:24,438`).
- Those callers are not in `src`, so what they do on a throw is unresolved as built.

**Stored inputs, fixtures and tests holding either shape.**

Observed in the repositories: none (enumerated by execution).
- With the logging hook at the start of `candidatesOf` (reached by `decide`, `replay`, `resolveOwner`), `npx jest src/engine` (417 tests passing) logged 1150 calls across 264 distinct test names in 23 test files.
- Each call checked every event for a repeated claim kind within one interpretation, and the email for a repeated `eventIndex`. Flagged: 0. Forty-four calls had more than one event, all with distinct indexes.
- Tests without events (`displace.test.ts`, `combined.test.ts`, `outcomeTable.test.ts`) never reach `candidatesOf`.
- `src/records/__tests__/codec.test.ts:71,125,138` and `src/testing/storeSuite.ts:153-154,1410` each hold one claim (`eventKey '0:received'`) and `inputs: {}`. No fixture holds a `DecisionInputs` value, and `src` and `context` contain no non-code fixture files.
- `decodeDecisionInputs({})` returns `null` (`version !== 1`, `replay.ts:70`).
- Nothing persisted exists in the repositories; what user devices hold is a deployment fact outside them.

Producible:

| Shape | Producible by `src`? | Stored form | `replay` today |
|---|---|---|---|
| one interpretation, two claims of one kind (single owner) | yes: `decide` returns it (Case A, all eight kinds). The documented seam would refuse it (design only; seam not in `src`) | `inputs.context.interpretations` carries both claims; JSON round trip decodes | observed: first-claim proposals replay equal. The second-claim proposal replays to a different rule for received, scheduled, failed and returned; equal for statement, cancelled, past_due, credit |
| same, under several owners, several cycles or no owner | yes, as one `:owner` decision (probe E) | same | not separately replayed; unresolved |
| two events with one `eventIndex` | yes as an input (Case B). `decide` cannot write a stored input holding both (`decide.ts:985` drops the loser) | only by hand; `decodeDecisionInputs` accepts it | observed (probe D): replays to the stored outcome |
| stored input from a Case B email | yes | holds only the winning event | replays to the stored outcome |

Reach:
- Observed for the listed inputs and the 1150-call enumeration.
- Derived that `decide` cannot write a stored input holding two same-index events: `decide.ts:984-988` is the only writer of `otherEvents`, and the only other uses are `replay.ts:38,74,80` and `types.ts:272`.
- Unresolved for any value written by code outside `src`.

**Coverage (M32).**
- Searched `src`, `scripts`, `context` and the design copies for `decide(`, `replay(`, `decodeDecisionInputs`, `decideUnit(`, `toThrow|try {|catch`, `inputs:`, `kind: 'Claim'`, `'Claim'`.
- Read: `fixturesA.ts` (whole), `fixturesB.ts:205-261`, `reviewCycle5.test.ts:60-95`, `storeSuite.ts:140-160,1405-1445`, `codec.test.ts:65-75,120-145`.
- Executed the whole `src/engine` suite with the hook.
- Not run with the hook: `scripts/__tests__`, `src/store/__tests__`, `src/core/__tests__`, `src/records/__tests__` (they pass no engine events).
- Not read: `items/`, `history/` and the other workspace directories outside the named roots, so the scenario files that `src` tests cite (`items/FEAT-001-S3/scenarios/*.md`) are unexamined. Git history was not read.

---

## Cross-mission discoveries
1. Neither a repeated claim kind nor a repeated `eventIndex` is refused anywhere in `src`, but they behave very differently.
   - A repeated kind gives two decisions with one subject. The second is decided against the state the first left, and replay can only re-decide "the first claim of that kind".
   - A repeated `eventIndex` silently decides one event and drops the other. The winner is chosen by 03's kind order, not input order, and its own outcome changes.
2. `replay` selects its unit by `(eventIndex, claimKind)` (`replay.ts:43`), while `decide` can produce several units with that pair. `DecisionContext` (`types.ts:259-280`) has no field for which claim of a kind was decided.
3. `decodeDecisionInputs` is not on `replay`'s path, and it accepts shapes that `replay` then throws on or computes from.
4. The documented refusal covers one condition ("one interpretation repeats a key"), which is exactly Case A. The engine would behave as in Case A for it if the seam did not refuse.
5. Date validity is checked only where arithmetic happens. The same bad date throws in one input and passes in another.

## Open (unresolved) items, none cold
- Whether any producer (FEAT-002 parser, S6 seam) can emit two events with one `eventIndex`. This is settled by reading that code when it exists.
- What S6 does when `decide` or `replay` throws. This is settled by the S6 code.
- Whether a malformed date throws on every engine path. This is settled by enumerating the engine's date-read sites (not done).
- Replay of a repeated kind under the several-owner, several-cycle and no-owner shapes. This is settled by replaying the probe E proposals (not done).

## Surprises
- `decide.ts:118` computes the `now` filter once, so the `decided` set does not stop a repeated key inside one event. The guard works only across outer iterations.
- In Case B the winner is chosen by kind order, so a later array entry can win (probe B3, B5, B9).
- `decodeDecisionInputs` accepts `eventIndex: 1.5` and `context.kind: 'other'`.

---

## FOLLOWUP (neutral missions found outside this group)
1. For each place `src/engine` reads a claim date string (compare, parse, add days), state whether a malformed `effectiveDate` throws, is compared as a string, or is ignored, and which inputs reach each site.
2. Replay the `decide` proposals for a repeated claim kind under several owners, several open cycles of one bill and no owner, and report outcome and rule against the stored ones.
3. Establish what each of the 17 `reviewCycleN` and `decide*` test files import from `scenarios/` under `items/FEAT-001-S3/` (outside the named roots), and whether any scenario input states two events with one index or two same-kind claims in one interpretation.

## RESULT
verdict: complete
Answered: M30, M31, M32. Partial or cold: none.
Files written: none (Write refused for report files).
