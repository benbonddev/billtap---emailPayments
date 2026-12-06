# plan2-research-questions-fix, group g5 (fix-C18): report

```
verdict: complete
(all 4 missions answered; open points listed per mission and in FOLLOWUP)
```

## Revisions and method
- `src` and `context` are at `f91b06bc17197723cd85dcfa5470a7666c38262e`. `git status` was empty at the end, so the roots are untouched.
- Design copies were read under the CONTEXT grant. Abbreviations: `HANDOFF` = `FEAT-001-design-08_HANDOFF.md`, `DECISIONS` = `FEAT-001-design-04_DECISIONS.md`, `S3NOTES` = `FEAT-001-S3-DESIGN-NOTES.md`. Specs are `02`, `03`, `05` and so on, under `context/specs/BillTap-Email-Payment-Detection/`.
- I did not open the workspace's own `decisions/DECISIONS.md` or `items/`. No root in CONTEXT names them.
- Commands ran in the disposable copy `/tmp/ws18` (`npm ci`, `npx jest`):
  - The `src/engine` suite passes: 26 suites, 417 tests.
  - The sweep is `/tmp/ws18/src/engine/__tests__/sweep18.test.ts` and its rows are `/tmp/ws18/sweep.json`.
- Confidence tiers: high = read or reproduced; medium = derived from agreeing documents; low = inferred where the documents are silent.
- **Standing caveat:** `src/app/ingest.ts` (the seam, C6) does not exist at this revision. `src/app/` holds only `types.ts`. `ingestEvidence`, `malformed_evidence` and any ID-derivation function appear nowhere in `src/`. Everything about the seam is specified, not built. The engine in `src/engine/` is built and was run.

## Mission 1: C6 text, claims per interpretation, what an "event" is

**Where "C6" comes from.** `src/engine/types.ts:38` says "the seam's input (C6)". `context/CONTRACTS.md:3-4` points to the design's "Contracts" section. That is `HANDOFF` "C6. The evidence seam (`src/app/ingest.ts`): module-internal (DD-07, DD-16)", lines 628-654. Verbatim:

```ts
export function ingestEvidence(
  deps: AppDeps,
  input: {
    observation: ObservationInput;
    identifiers: { suffixes: { value: string; meaning: string }[]; confirmationNumbers: string[]; scheduleIds: string[] };
    interpretations: { bindings: { bindingId: string; revision: number }[]; claims: ClaimInput[] }[];   // DD-24
    now: AnchoredInstant;
  },
): Promise<IngestResult>;
// ObservationInput and ClaimInput are Observation and Claim (C2) without ids, eventKey and attemptId.
// The seam computes each eventKey (DD-47) and answers { kind: 'ignored', reason: 'malformed_evidence' }
// when one interpretation repeats a key, and { kind: 'ignored', reason: 'duplicate' } per the text below.
// IngestResult = { kind: 'decided'; decisionIds: string[] } | { kind: 'ignored'; reason } | { kind: 'deferred'; reason }
```

The prose that follows (`HANDOFF` 646-654):
- The seam is not exported from `src/index.ts`. Its callers are FEAT-002's pipeline and `src/testing/`.
- It commits once.
- The observation ID is derived from the message key.
- Each claim's ID is derived "from the observation ID, its `eventKey` and its interpretation index".
- A repeated ingest answers `ignored: 'duplicate'`, unless the stored verdict was temporary (`key_unavailable`) and the new one differs. Then the new claims supersede the stored ones.

**What the contract says about claims** (high for the text; the seam is unbuilt):

| Question | What the text gives | Source |
|---|---|---|
| How many claims per interpretation? | No maximum or minimum. `claims: ClaimInput[]` is unbounded. | `HANDOFF:636` |
| Which kinds? | Eight: scheduled, received, failed, returned, cancelled, past_due, credit, statement. | `HANDOFF:195`; `src/records/records.ts:102` |
| Two of one kind? | The only restriction is on the key. The seam answers `malformed_evidence` "when one interpretation repeats a key", and the key is `${eventIndex}:${kind}` (DD-47). So the same kind with the same `eventIndex` is refused. The same kind with different `eventIndex` is not refused by the text. That second half is derived from the key definition, not stated. | `HANDOFF:641-642`; `DECISIONS:176` |
| Order? | None stated for the array. Decision order is a separate rule: "statement, past-due, failed or returned, cancellation, received, scheduled, credit", each decided against the state the earlier ones leave (`03:39`). It is built as `KIND_RANK` (`src/engine/owner.ts:68`). `failed` and `returned` share rank 2, so the rule does not order them. | `03:39`; `owner.ts:68` |
| Multi-claim shapes the design names | DD-28: a past-due claim and a statement claim "of one event". CYC-27: a statement plus a scheduled claim ("Two claims"). | `HANDOFF:435-437`; `02:239`; `05:272` |

**What an "event" is.** There are three usages. The code agrees with them and the wording differs.
1. In the record, `Claim.eventIndex` is "the event's position in the email as the parser lists events, the same in every interpretation" (`HANDOFF:195`; `records.ts:101`).
   - `eventKey` is `${eventIndex}:${kind}` for a single owner's claim.
   - `eventKey` is `${eventIndex}:owner` for an event with no single owner.
2. In C6's input, an event is **not a container**. There is no event level; it exists only as the `eventIndex` field on each claim.
   - The engine's `EngineEvent` (`src/engine/types.ts:44-50`) is event-first, with one `binding` per interpretation.
   - C6's interpretation has `bindings`, plural, because one reading is shared by several candidate bindings (DD-24, `DECISIONS:99`).
   - Something in S6 must regroup by `eventIndex` and expand `bindings` to one binding per interpretation. No text assigns that step.
3. In the spec prose, an event is what the wording describes: "Each amount and date belongs to the event its wording describes" (`02:237`).
   - The "$75.00 received / Dec 18 scheduled" example does not say whether those are two `eventIndex` values or two kinds under one.
   - DD-28 and CYC-27 show claims of different kinds sharing one `eventIndex`.

**How the built engine uses it** (high):
- `decide` makes one unit per claim of a single owner, keyed `${eventIndex}:${kind}`. It makes one unit keyed `${eventIndex}:owner` when there is no single owner or there are several open cycles (`decide.ts:75-89`).
- Owner resolution runs once per `eventIndex` (`owner.ts:131`).
- I instrumented `decide` across the whole engine suite (329 interpretations). No test passes two claims of one kind in one interpretation.
  - The largest sets are two claims, all of distinct kinds: `past_due+statement` ×10, `returned+scheduled` ×2, `received+statement` ×2, `received+returned` ×2, `scheduled+statement` ×1, `cancelled+scheduled` ×1, `cancelled+returned` ×1.
  - Multi-event inputs exist (`reviewCycle1.test.ts:179-180,194`; `decideCorrections.test.ts:386`; `reviewCycle7.test.ts:39`), none with one kind in two events.

**Tensions in the documents** (stated, not resolved):
- A. `HANDOFF:641` says "the seam computes each eventKey". The `:owner` form depends on whether the event has a single owner, and the engine decides that (`decide.ts:83,88`). `HANDOFF:646-653` has the seam decide before it writes claims, so the seam could compute the key after `decide`. The text does not say it does.
- B. DD-22 (`DECISIONS:97`) writes the decision subject as `{kind:'claim', claimId}`. C2 (`HANDOFF:200`), DD-47 and the code (`records.ts:139-143`; `engine/types.ts:244`) use `{kind:'claim', eventKey, observationId}`.
  - `HANDOFF:258` still lists a "by claimId" index.
  - `claimId` appears nowhere in `src/`.

**Reach:** the C6 text is quoted whole (enumerated). Anything a conforming seam would do is derived.

**Coverage:** `HANDOFF` C2, C3, C4, C6, S6 and the C10/C11 rows; `DECISIONS` DD-12, 22, 24, 28, 40, 47; `S3NOTES` sections 1 and 4; `02`, `03`; `engine/{types,decide,owner,replay}.ts`; `records.ts`; greps for `eventIndex|eventKey`, `ingestEvidence`, `malformed_evidence`; instrumented test run.

**Surprises:** C6 has no event container but the engine does. C6's `bindings` is plural but the engine's `binding` is singular.

## Mission 2: `Decision.id`, `Claim.id`, `@proposal:local`

**`Decision.id`** (high on the prose; no code computes it):
- `HANDOFF:299-306` (DD-12): `sha256Hex(stableStringify({salt: identitySalt, subject, position}))`.
  - `subject` is `{kind:'claim', eventKey, observationId}` or a cycle prompt (`occurrence`, `prompt`, plus `attemptId` for a picker).
  - `position` is "its index in that subject's supersede chain".
- `identitySalt` is built at `src/store/kernel.ts:51-53` as `sha256Hex(stableStringify({installationId, storeNonce, storeEpoch}))`. It is recomputed when `storeEpoch` is raised (`kernel.ts:370-371`).
  - DD-12 (`DECISIONS:87`) says "installation ID and `storeEpoch`".
  - C2 `StoreMeta` (`HANDOFF:214`) and DD-40 add `storeNonce`. The code follows C2 and DD-40.
- `stableStringify` is built (`src/core/digest.ts:170-211`). It sorts keys, and it throws on undefined, holes and non-finite numbers.
- `contentDigest = sha256Hex(stableStringify({subject, outcome, ruleId, owner, changes}))` with timestamps, acting surface and run metadata removed. Effect ID = `sha256Hex(decisionId + ':' + effectKind)`. `operationId` = `op:` + decision ID.
- The store treats IDs as opaque. It checks identity only (`kernel.ts:195-206, 418-423`):
  - a decision ID repeated within one commit throws;
  - the same ID with another digest answers `email_changed: ['identity']`;
  - all present with equal digests answers `already_applied`.
- **Unspecified**, after checking `HANDOFF`, `DECISIONS`, `S3NOTES` and the code:
  - whether `position` is 0-based or 1-based;
  - how `position` relates to the stored `Decision.revision` (`records.ts:147`) and `supersedes`;
  - the exact shape of `subject` in the preimage, for example whether an absent `attemptId` appears;
  - how `Card.id` is derived.

**`Claim.id`** (medium: one sentence, no recipe):
- The only statement is C6, `HANDOFF:646-649`: derived "from the observation ID, its `eventKey` and its interpretation index". There is no hash, salt or field order. It does not say whether "interpretation index" is the array position or the `{bindingId, revision}` pair.
- The observation ID is `sha256Hex(stableStringify({salt: identitySalt, accountId, providerMessageId, location}))`.
- C2's blanket line (`HANDOFF:186`) says "allocated by the store (C3) or derived from its decision (DD-12)". That does not fit `Claim`, which no decision creates. `records.ts:3-5` repeats the blanket wording.
- Open coupling: a `${eventIndex}:owner` key (tension A) would be shared by all claims of a no-single-owner event. The documents do not say how the claim IDs then stay distinct. Unresolved.

**The `@proposal:local` mapping:**
- Engine side (built, high):
  - Inside one `decide` call a new record takes `@${proposal}:${local}` (`src/engine/state.ts:8-11`). `proposal` is the index into `decide`'s returned array and `local` is the record's number inside that proposal.
  - `refTo` parses `^@(\d+):(\d+)$` to `{proposal, local}` (`state.ts:14-17`). `refId` defaults a missing `proposal` to the current one (`state.ts:19-21`).
  - Only `create_attempt`, `allocate` and `put_overlay` carry `local` (`engine/types.ts:110-111,154-155,201-202`). They share one index space per proposal: attempt 0, allocation 1 (`decide.ts:746,750`); `put_overlay` uses `startLocal` (`decide.ts:329`). Nothing enforces uniqueness across kinds. It is a construction convention.
  - Reference forms are `{local}` and `{proposal, local}` (`types.ts:106`).
- S6 side (designed, unbuilt):
  - "S6 gives them `${decisionId}:${n}`" (`S3NOTES:384`; `S3NOTES:24`; `state.ts:9-10`; `HANDOFF:223-224, 305`).
  - By implication only, a cross-proposal reference `{proposal: i, local: n}` is `${decisionId of proposals[i]}:${n}`. No document says so in those words.
  - These are not engine-produced and sit outside the mapping: `create_pending_manual_payment`, `supersede_decision`, `close_card`, `mark_processed`, `put_fingerprint`.
- Derived dependency: two proposals of one email with the same `eventKey` (Mission 4) would get equal decision IDs, so equal `${decisionId}:${local}` IDs. The C3 rule then throws (`HANDOFF:261-262`; `kernel.ts:196-197`). I did not run this end to end because S6 does not exist.

**Reach:** the Decision recipe is enumerated from the three passages that state it. The Claim recipe is derived from one sentence. The mapping is observed on the engine side and unbuilt on the S6 side.

**Disconfirming searches:** I found no ID computation anywhere in `src/` (the only `sha256Hex` use is the salt). I found no `@proposal` or `localIndex` text beyond the passages above.

**Surprises:** the ID recipe exists only in prose. DD-22's `claimId` subject is stale against C2 and the code.

## Mission 3: EXT-12, SEQ-15, line-item same-kind claims

**The rows** (`05`):
- `05:156` EXT-12: "Unit A $75.00", "Unit B $75.00" and a "Total $150.00" row. On an Auto-eligible template with a line-item layout the result is "two $75.00 claims, and the total row is skipped". On a user-captured or generic layout it is Ask.
- `05:356` SEQ-15: "One email covers two bills with separate line items." The result is "Two claims, each allocated to its own bill; the payment's total is never allocated twice."
- `05:121` BND-07: "the suffix or line item decides, else Ask."

**Status** (high):
- `05:109`: "Deferred to Phase 2 with their mechanisms: EXT-03, EXT-07, EXT-08, EXT-09, EXT-12, BND-07 and SEQ-15."
- `02:239`: "One email yields one payment claim; line-item layouts that yield one claim per line item arrive in Phase 2."
- `00-Overview.md:135`: Phase 2 includes line-item bundles.
- `context/SCOPE.md:7-9`: the owner's boundary is module-owned Phase 1 behavior.
- `context/SCOPE.md:16-18`: product Phase 2 and Phase 3 are "not newly activated".
- These ids and the line-item concept appear nowhere in `src/`, the three design copies, or `context/` outside the specs. `HANDOFF` Scope and Non-goals (`:42-80`) are silent on them.
- Whether this item (fix-C18) covers them cannot be decided from these roots, because the item's scope is not in CONTEXT. What the roots show is that the specs defer them and no built or designed artifact references them.

**Interpretation, event or events** (derived; the specs say "two claims" with no structure):
- One interpretation, one event, two same-kind claims: C6 refuses this. If it reached `decide`, the effects are in Mission 4.
- One interpretation, two events (`eventIndex` 0 and 1): C6's key rule allows it and the engine keeps distinct keys `0:received` and `1:received`. This fits the C2 meaning of `eventIndex` and `02:237`.
- Two interpretations of one event: this is the DD-24 twin-binding shape, not a per-line-item shape. All 1,440 such cases in the sweep gave exactly one `0:owner` decision (Ask for received). That matches BND-07's "else Ask" and says nothing about EXT-12's Auto case.
- No document says which shape the pipeline will produce. `06-Contracts-and-ownership.md:36` (`extractClaims`: "the event it belongs to") leaves it open.
  - Unresolved: low confidence that "several events" is the intended shape.
  - High confidence that it is the only same-kind shape C6's key rule leaves open.
- "The total row is skipped" is extraction behaviour. That belongs to FEAT-002 under the HANDOFF Non-goals, and none of it is in `src/`.

**Contradiction:** `02:239` ("one payment claim") against EXT-12 ("two claims") is consistent only through the Phase 2 deferral.

**Gap:** the catalogue data file (`05:105-107`) is not in the roots. The `05:109` deferral list is the only status statement found.

**Reach:** repository references enumerated (none). Structure derived. Scope for this item unresolved.

**Coverage:** greps over `context/specs`, `context/`, `src/` and the design directory for `line.item|bundle|EXT-12|SEQ-15|BND-07|Phase 2`; the instrumented run.

**Surprise:** two catalogue rows that need same-kind claims in one email are both deferred, and the engine has no input path or test for either shape.

## Mission 4: permutation sweep

The earlier sweep's own definition was not supplied, so this one is my own, stated in full.

**Harness.** A disposable Jest test calls `decide` directly with the `fixturesA.ts` builders. There are 4,680 input families, each run under every permutation of the varied element: 2 orders for pairs, 6 for triples, 24 for quadruples. The verdict is `verified`. Bill A is monthly with a settled September and an open October of 10,000 cents, with a November occurrence in half the runs. The date is 2026-10-09, 2026-10-29 or 2026-11-28.

**Axes:**
- Kinds: all 8. The earlier sweep covered received and failed. I added statement, past_due, credit, cancelled, returned and scheduled.
- n = 2, 3 and 4 same-kind claims in one interpretation, in every order.
- Five claim variants: distinct amounts; distinct dates; distinct confirmation numbers (schedule IDs for cancelled and scheduled); identical content (distinct objects); distinct on all three.
- Three stored states: none; two accepted email payments tied to C-101 and C-102 and allocated to October; two scheduled payments SCH-1 and SCH-2 allocated to October.
- Other topologies:
  - two interpretations of one event (two bills or two bindings of one bill, one claim each or 2 against 1);
  - a second interpretation set aside (paused; ruled out by suffix; the same binding listed twice);
  - the same kind in two events, with the events array permuted.
- Compared across orders:
  - decision keys, outcome, rule ID, result, bill, occurrence, owner, candidates, reasons, changes, effects and cards. "Order-dependent" means the ordered list differs between orders. "Multiset-dependent" means even the unordered set differs.
  - `replay(verdict, proposal.inputs)` outcome and rule ID against what was decided.
- Two probes: a `failed`+`returned` pair (distinct kinds, equal rank), and the same claim object passed twice.

**Same-kind claims in one interpretation, n = 2.** There are 90 cases per kind (3 states × 2 cycle layouts × 5 variants × 3 dates). `decide` never threw.

| Kind | dup key | order-dependent | multiset-dependent | decision count varies | replay mismatch |
|---|---|---|---|---|---|
| received | 90 | 60 | 42 | 0 | 42 |
| failed | 90 | 60→42 | 30 | 0 | 30 |
| statement | 90 | 54 | 36 | 18 | 36 |
| past_due | 90 | 54 | 24 | 0 | 24 |
| credit | 90 | 18 | 0 | 0 | 6 |
| cancelled | 90 | 42 | 24 | 0 | 30 |
| returned | 90 | 30 | 24 | 0 | 24 |
| scheduled | 90 | 60 | 6 | 0 | 42 |

(Correction to the failed row: order-dependent is 42, not "60→42".)

- "Dup key" means two proposals with the same `eventKey` (for example two `0:received`) in at least one order.
- n = 3 and n = 4 show the same pattern. They have more replay mismatches for received (54), past_due (36), credit (12) and scheduled (54). They have more multiset dependence for past_due (42), returned (30) and scheduled (18). Scheduled also varies its decision count in 6 cases.
- Excluding the trivially order-independent "identical" variant, order-dependence at n = 2 is received 60/72, failed 42/72, statement 54/72, past_due 54/72, credit 18/72, cancelled 42/72, returned 30/72, scheduled 60/72.

**What the engine does** (high; read and run):
- Each claim becomes its own unit keyed `${eventIndex}:${kind}` (`decide.ts:75-84`). All are decided, in array order for ties (the sort at `decide.ts:81` is by rank only; `decide.ts:93-97` compares rank and `eventIndex`). Each is decided against the state the earlier one left.
- The event owner comes from `primaryClaim`, the first claim in rank order (`owner.ts:112-114,156`), which for same-kind claims is the first in array order. Later claims are re-resolved on their own (`decide.ts:490-504`).
- Observed (probe; October open at 10,000; two `received` claims dated 2026-10-03):
  - Order (10,000, 5,000): `0:received` Auto (create_attempt + allocate of 10,000), then `0:received` Ask (card `another_payment_email`).
  - Order (5,000, 10,000): Ask (card `partial`), then Auto of 10,000.
  - Two identical claims (distinct objects): Auto, then `R9.same_payment` with `attach_evidence` only.
- Statement, two statements dated 2026-09-20 and 2026-10-20: one order gives two decisions (`0:statement` `R7.statement`, `0:statement` `R7.no_owner`). The other gives one `0:owner` `R7.no_owner`. So the number of decisions depends on order (18 of 90 per kind).
- Replay: `replay` rebuilds the unit from `(eventIndex, claimKind)` and takes the first match (`src/engine/replay.ts:43`; `claimKind` stored at `decide.ts:975`). With two same-kind claims the second decision replays as the first claim's. Example: the second `0:received` was decided `R9.ask` and replay returns `R9.auto`.
- **Object identity.** `decide.ts:498` skips re-resolution when `unit.claim === primaryClaim(...)`, which compares by object identity.
  - The same object passed twice gives Auto then `R9.ask`.
  - Two equal-valued distinct objects give Auto then `R9.same_payment`.
  - Stored claims decoded from JSON are distinct objects, so these are different inputs to the engine.
- Downstream (derived, not run): duplicate subjects would give equal decision IDs and trip the C3 "repeated within one commit" throw. The contract's prevention is the seam's `malformed_evidence`, which is unbuilt.

**Other shapes:**

| Shape | cases | keys and counts | order-dependent | replay mismatch |
|---|---|---|---|---|
| Two interpretations of one event (two bills or two bindings of one bill; 1+1 and 2+1) | 1,440 | exactly one decision, `0:owner`, every case | none | none |
| Second interpretation set aside (paused; suffix-ruled-out), owner's interpretation carries two same-kind claims | 240 | two decisions, same key | interpretation order has no effect (claim order held fixed) | 66 |
| Same binding listed in two interpretations | 120 | one `0:owner` (counts as two candidates) | none | none |
| Same kind in two events (`eventIndex` 0 and 1), same bill or two bills, events array permuted | 720 | two decisions, distinct keys `0:K` and `1:K` | none (decided by rank then `eventIndex`) | none |
| `failed`+`returned` in one interpretation (probe) | 6 | `0:failed`, `0:returned` | yes in 4 of 6 (two-accepted-payments state: `failed.reopen` then `open.alert` in one order; `returned` `failed.correct` then `failed` `failed.reopen` in the other) | not checked |

- The two shapes C6 leaves permitted (across interpretations, across events) were order-independent and replayed correctly in everything I ran.
- The shape that is order-dependent, repeats decision keys and does not replay is the one C6 says the seam refuses.
- Equal-rank distinct kinds (`failed`, `returned`) are not covered by that refusal and are order-dependent in the two-payment state.

**Not run (gaps):**
- mixed kinds beyond `failed`+`returned`, for example the DD-28 pair plus a repeated statement;
- unverified, unsigned, spam, copy or set-aside mail; template or generic amount sources; stale stamp; `uncertain` or `captureComplete: false` bills;
- overlays, pending manual payments, `reportedFailures`, linked payments, displacement;
- claims with no amount, several amounts, non-USD, or other suffix identifiers;
- two interpretations naming different revisions of one binding;
- anything through S6.

**Reach:** enumerated over the grid above (4,680 families, all orders). Observed only for those inputs, so it says nothing about other states.

## Cross-mission discoveries
1. C6 groups claims by interpretation with a per-claim `eventIndex`. The engine groups by event first. The regrouping, and the expansion of `bindings[]` to one binding per interpretation, is unwritten (S6).
2. The only defence against the order-dependent shape is the seam's `malformed_evidence`, which is outside `src/` and unbuilt. The engine has no check, throw or dedupe for repeated keys.
3. A decision's subject carries `eventKey` but not which of several same-kind claims it decided. `replay` and the ID recipe both key on that.
4. No code computes any ID from a subject. All ID recipes are prose.
5. Both spec rows that need same-kind claims in one email are on the Phase 2 deferral list. No engine test passes two claims of one kind in one interpretation.

## Partial or trail-cold missions
None is trail cold. Open points and what would settle each:
- Mission 1 tension A (who computes `:owner` keys, and when): the S6 text or the built seam.
- Mission 2 (Claim ID recipe, `position` base): an S6 implementation, or a ruling in the workspace `decisions/DECISIONS.md` (not opened; outside the roots).
- Mission 3 (scope of EXT-12 and SEQ-15 for this item): the item's own scope record, not in these roots.
- Mission 4: the unrun shapes listed above.
