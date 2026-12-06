# REPORT: research missions 1 to 3 (group gC)

Revision read: `/home/claude/billtap---emailpayments-src` at `f91b06bc17197723cd85dcfa5470a7666c38262e`. I read `src/`, `context/` and `items/` of that checkout. The design copies at `/home/claude/billtap---emailpayments-design` are byte-identical (`cmp`) to `items/FEAT-001/design/04_DECISIONS.md`, `08_HANDOFF.md` and `items/FEAT-001-S3/build/S3-DESIGN-NOTES.md`. Git state was not touched. One scratch jest probe ran in a disposable copy under `/tmp`; the copy is deleted. Paths below are relative to `/home/claude/billtap---emailpayments-src`. `DESIGN.md` means `items/FEAT-001/design/DESIGN.md`.

## Frame for all three missions
**There is no application-layer code.** `src/app/` holds only `src/app/types.ts`, declarations only ("the application layer that behaves this way is S6's", `types.ts:3-4`). None of the S6 files named at `DESIGN.md:1037-1038` exist: `src/index.ts`, `src/app/ingest.ts`, `src/testing/testbed.ts`. `ls src/app src/testing` shows `types.ts` and `storeSuite.ts`. `git log --all -- src/app` shows only the S2 commits that made `types.ts`. S6 (`items/FEAT-001-S6.md:5`) and S4 (`items/FEAT-001-S4.md:5`) are `state: queued`, with no code. So "who writes X" has a code answer of "no production code". The rest is what design prose says later slices will do. I keep the two apart: **built** = code at this commit, **specified** = prose.

## Mission 1: `EngineState.reportedFailures`
**Answer.** No code produces or removes entries. Only test fixtures construct them. The only statement of a supplier and its filter is an S3 obligation on S6. Reach: *enumerated* for `src/`, `items/`, `context/` and `decisions/` (grep). *Derived* for "no S6 code".

**Every occurrence in `src/`:**
- `src/engine/types.ts:61-67` is the field `reportedFailures?: readonly ReportedFailure[]`. Its comment says: failures, returns and cancellations "already read for the candidate bills, verified, that tied to no known payment (earlier decisions' claims; S6 supplies them while within 35 days of their effective date)"; "Absent means none".
- `types.ts:71-75` is `ReportedFailure { billId; claim: ClaimView; observationId }`.
- `decide.ts:66-71` (`stateOf`) copies the field through when defined.
- `decide.ts:269-275` is reader 1: a scheduled claim's "still current" (`current: !cancelled`).
- `decide.ts:1001` stores `reportedFailures: inBills(...)` in `DecisionContext.state`, so it is persisted in `Decision.inputs` and used by replay.
- `owner.ts:307-313` is `reportedFailuresOf`, used once, at `owner.ts:468-478`: the receipt tie-to-failure step 3b.
- `replay.ts:79` accepts the field only if it is an array; elements are not validated.
- Tests construct entries only at `engine/__tests__/reviewCycle7.test.ts:50, 127` and `reviewCycle9.test.ts:93`, all with `observationId: 'obs-0'`. The fixture's decided observation is `'obs-1'` (`fixturesA.ts:20`).
- Nothing outside `src/engine/` mentions it. No record kind or store index holds it (`records.ts:218` `RECORD_KINDS`).

**State changes.** None in code. `applyChanges` returns `{ ...state, attempts, allocations, overlays, cycles, bindings }` (`state.ts:224`). The spread preserves the field, and no `Change` kind adds to or removes from it (`types.ts:108-189`). So inside one `decide` call, a failure decided by an earlier proposal is not appended. Later proposals see the same email's failures only through the email's own claims.

**Specified, not built.**
- `items/FEAT-001-S3/build/S3-DESIGN-NOTES.md:628-630` (A21): "failures read earlier that tied to no payment (`EngineState.reportedFailures`, new and optional; S6 supplies them)".
- `items/FEAT-001-S3/build/S3-CLOSE-DRAFT.md:166-168`, a draft, under S6 obligations: supply "the claims of verified failed, returned and cancellation decisions on the candidate bills that tied to no payment, while within 35 days of their effective date".
- `S3-REPORT.md:58-60`: "S6 supplies and maps them".
- The frozen FEAT-001 design (`DESIGN.md` including S6 at 1034-1104, C6 at 676-702, C7 at 704-822; `04_DECISIONS.md`; `08_HANDOFF.md`) never mentions `reportedFailures`. The S6 request `items/FEAT-001-S6.md` does not either.
- The stated filters are therefore: candidate bills; kind failed, returned or cancellation; "verified"; "tied to no payment"; 35 days from effective date. They bind a supplier that does not exist.

**Filters the engine applies when reading** (observed):

| Filter | Site | Behavior |
| --- | --- | --- |
| bill | `decide.ts:269`, `owner.ts:311`, `decide.ts:1001` | only the candidate bill's entries count |
| claim kind | `owner.ts:309-310`, `decide.ts:271` | non-failure kinds ignored |
| age | none | whether an entry ties is decided at `owner.ts:468-474`: same confirmation number, OR same amount with no conflicting number and (`watchedAt(...)` or receipt 1-5 days after the failure). The confirmation-number branch has no date bound (probe below). |
| verified | none | `ReportedFailure` carries no verdict. The engine does not check trust on the deciding email's own failure claims either. |
| `observationId` | none | never read by any engine function. The `.observationId` hits at `state.ts:101,106,118` read a `Change`'s field. |
| tied-to-no-payment | none | supplier's job |

`resolveCorrection` (`owner.ts:612-701`) and `resolveCredit` do not read the field. Only `owner.ts:311`, `decide.ts:269` and `decide.ts:1001` do.

**Can a failure claim of the observation being decided be included?** Nothing forbids it and nothing compares `observationId` to `input.observation.id`.
- The engine already counts the deciding email's own failure claims, with no trust check. `owner.ts:310` concatenates `cand.claims` and `cand.emailClaims` (any event of the email whose interpretation binds the same bill, `owner.ts:96-101`). `decide.ts:270` does the same.
- **Probe 1** (observed, one shape): an email with event 0 = received (conf C1, $100) and event 1 = returned (conf C1), decided with and without `reportedFailures` holding the same returned claim with `observationId: 'obs-1'`. Both runs give `[ignore R6.same_email, ignore R9.kept_as_evidence]`, identical on outcome, rule, change kinds and card kinds.
- Derived for the class: both readers test existence (`some`, `find`) over a union, so a duplicate cannot change a result. The `c !== claim` reference checks (`decide.ts:271`, `owner.ts:692`) only apply inside the email's own lists. At `decide.ts:271` the decided claim is a scheduled claim, never a failure kind. A failure claim's own resolution never reads the field. Not examined: any future reader.
- Replay stores and replays whatever was supplied (`decide.ts:1001`, `replay.ts:55-60`).
- No existing test supplies an entry with the decided observation's id.

**Probe 2** (scratch test; received claim conf C1, $100, Oct 10, bill with open Oct and Nov cycles):

| `reportedFailures` supplied | Result |
| --- | --- |
| none | `R9.auto` (create_attempt, allocate, `payment_row` card) |
| returned, same bill, conf C1, $100, Oct 14 2026 | `R9.kept_as_evidence`, no records |
| returned, same bill, conf C1, $100, dated 2025-01-14 (about 21 months earlier) | `R9.ask`, card `receipt_after_return` |
| same, but receipt has no conf and failure has no conf, dated 2025-01-14 | `R9.auto` (amount tie is date bounded) |
| entry for another bill | `R9.auto` (ignored) |
| entry whose claim kind is `scheduled` | `R9.auto` (ignored) |

**What "tied to no payment" looks like in the engine's own data.** `resolveCorrection` returns `link: 'none'` at `owner.ts:700`. `decide.ts:420` reads `res.link ?? 'none'`. `CorrectionFacts.link` (`facts.ts:58`) is stored in `Decision.inputs.facts`. `'same_email'` (`owner.ts:696`), `'one'` and `'several'` are the tied cases. A claim with no cycle has no owner and goes to `R6.no_owner` (`rules.ts:81`). A decision's claims are stored in `Decision.inputs.context.interpretations`. The verdict is on `Observation.verdict`. Whether these suffice to rebuild the list is the S6 designer's question.

**Contradictions.** The type comment and the close draft say "verified" and "within 35 days". The engine applies neither. That is a gap between comment and reader, not a defect observed.

**Coverage.** Greps for `reportedFailures`, `ReportedFailure`, `.observationId`, `emailClaims`, `reportedFailuresOf` and `!== claim` over `src/`, `scripts/`, `items/`, `context/` and `decisions/`. Reads of `engine/types.ts`, `state.ts`, `replay.ts:55-82`, `owner.ts:60-110, 290-330, 384-530, 600-739` and `decide.ts:30-110, 255-285, 565-960, 975-1007`. `DESIGN.md:412-487, 676-822, 1034-1104`. S3 notes A21-A31. `S3-CLOSE-DRAFT.md:40-75, 155-185`. Two scratch jest tests.

**Surprises.**
- The supplier obligation lives only in S3's notes and close draft, not in the frozen design S6 is built from.
- The confirmation-number tie has no date bound.
- Own-email failures are counted with no trust check.

## Mission 2: writers of `withdrawn`/`withdrawnBy`, `mergedAt`, source `assumed`/`recorded`/`manual`; handlers for `undo`, `remove`, `same_payment`, `separate_payment`, `record`, `reject`
**Answer.** Built: **no non-test code writes any of these values, and no handler exists for any of the six actions.** Reach: *enumerated* for `src/`. *Excluded* for the engine, whose `Change` union cannot express them. *Unresolved* for what future handlers write, where the documents are silent.

**Built occurrences (non-test).**
- `lifecycle 'withdrawn'` and `withdrawnBy`:
  - schema at `records.ts:115`;
  - `app/types.ts:102`;
  - readers at `combine.ts:39, 305-307` (`att.withdrawnBy ?? 'undo'`) and `owner.ts:389, 424-431, 619`.
- `Allocation.mergedAt`: schema at `records.ts:125`. Readers at `combine.ts:296, 303, 317`, `relate.ts:96` and `displace.ts:37`.
- source `assumed`:
  - schema at `records.ts:114` and types at `app/types.ts:73, 116` and `combine.ts:19`;
  - readers at `decide.ts:428`, `relate.ts:132` and `owner.ts:422`.
- source `recorded`: declaration only (`records.ts:114`, `app/types.ts:73, 116`, `combine.ts:19`).
- source `manual`: declaration plus readers at `combine.ts:217` and `314-319`.

**Why the engine cannot write them.**
- `create_attempt.source` is only `'scheduled' | 'reported'` (`types.ts:122`).
- `set_attempt_status.lifecycle` is only `'failed' | 'cancelled'` (`types.ts:145-152`). `linkedPaymentId` is the only link field.
- No `Change` kind sets `mergedAt`, `withdrawnBy` or a withdrawn lifecycle, and `applyChanges` (`state.ts:67-224`) has no such branch.
- The design's own `Change` list (`DESIGN.md:451-454`) names none either.
- `case 'autopay_assumed': return out;` (`decide.ts:625`) produces no changes. S4 owns it (`S3-DESIGN-NOTES.md:17-24`).
- `src/store/*` does not reference any of these names. `testing/storeSuite.ts:1277` sets `mergedAt` through a test helper.
- Test and fixture writers (not production):
  - `mergedAt`: `combined.test.ts` (228, 243, 287, 299, 478, 491, 709, 849, 990), `decideCombined.test.ts:30`, `reviewCycle3.test.ts:112`.
  - `withdrawn`: `combined.test.ts:550-558, 577, 658, 836`, `decideCorrections.test.ts:166`, `reviewCycle3.test.ts:82`, `fixturesA.ts:207, 222`.
  - Tests model a withdrawn attempt with its allocation `reversedAt` set (e.g. `combined.test.ts:845`, `al-4`). The `combine.ts:303-307` code also accepts a live allocation.

**State changes.** None in code.

**Which cards offer which actions** (built, engine side):
- `payment_row` offers `undo` and `remove` (`decide.ts:754`).
- `another_payment_email` offers `same_payment` and `separate_payment` (`decide.ts:785, 793`).
- `receipt_differs` offers `update_entry`, `separate_payment` and `reject` (`decide.ts:790`).
- `ask`, `early_payment` and `receipt_after_return` offer `record` and `reject` (`decide.ts:796, 802, 817-823`).
- Pickers offer `pick` and `reject` (`decide.ts:681, 776`, `displace.ts:86`).
- `which_payment_failed` offers `didnt_go_through` and `reject` (`decide.ts:609, 688`).
- `passive_receipt` is in `CARD_KINDS` (`records.ts:25-31`); no engine path emits it.

**Specified handler behavior** (prose only):

| Action | Documents say | Documents leave unsaid |
| --- | --- | --- |
| `undo` | Reverses a recorded payment within 7 days (`context/specs/BillTap-Email-Payment-Detection/05-Testing-and-scenarios.md:270`). It "records the decision as `rejected`" and a copy inherits the rejection (`03-Decisions-and-scheduling.md:167-169`). It demotes the binding for an Auto payment but not a tapped Record (`03:168`). The design sets lifecycle `withdrawn` with `withdrawnBy`; it counts for nothing and the read log keeps it (`DESIGN.md:244`). The card stamps only the attempt's `revision` (`DESIGN.md:393`). DD-30(3) withdraws the linked email payment and removes the confirming overlay, so the user's entry stands as entered (`04_DECISIONS.md:105`; `DESIGN.md:534-539`). A token minted before `markShown` still applies (`DESIGN.md:906`). | Whether allocations are reversed (tests assume `reversedAt`). What `result: 'rejected'` attaches to. How `EmailFingerprint.rejected` is set (engine reads it as input `copyOf.rejected`, `decide.ts:549`). The demotion write. |
| `remove` | Same card. After 7 days the user removes it from history, "logged as a user correction" (`03:167`). `withdrawnBy: 'remove'`. DD-30(3) treats it like Undo. The settle table lists "withdrawn by Undo or remove" (`DESIGN.md:558`). | Any record difference from `undo` besides `withdrawnBy`. The correction-log write. |
| `same_payment` | "Same payment, or a second one?" (`03:34`, `01-Experience.md:126`). The S3 close draft obligates S6: a `same_payment` answer on an `another_payment_email` card naming several payments (attempts or entries) asks which one (`S3-CLOSE-DRAFT.md:172-173`). | The records written. An `attach_evidence` Change exists (`types.ts:137`), but no document connects it to this answer. |
| `separate_payment` | "It's a separate payment", or a second one (`07-BillTap-App-Integration.md:224`; `01:125-126`). | The records written, including whether it creates an attempt, with which `source`, and which cycle takes the allocation. |
| `record` | Marks the bill paid, captures subject pattern and amount label, turns Auto on for the binding (`01:36`). A tapped Record shows Undo from the tap (`03:167`). Each recorded cycle counts the demotion down (`03:168`). Catch-up calls it per ticked row (`07:255`). On `receipt_after_return` it records "a new payment" (`01:164`). | The `source` written (`'recorded'` has no stated writer in any document read), the lifecycle, the allocation. |
| `reject` | "Not this" records the evidence as rejected and the reminder continues (`01:37`). `Decision.result` includes `rejected` and `resolved_by_user` (`records.ts:21`). | Writes per card kind, pickers included. The engine takes no user-answer input (`DecideInput`, `types.ts:92-102`). `Decision.userAssertion` (`records.ts:151`) is read and written nowhere in `src/`. |

- `manual` is specified by DD-46: `i_paid` on a cycle BillTap shows settled while the combined view owes writes an email-side `PaymentAttempt` with source `manual`, "no evidence", no BillTap payment, never linked (`DESIGN.md:244, 781-793`; `04_DECISIONS.md:175, 184`).
- `mergedAt` is specified by DD-27: `reevaluate` sets `linkedPaymentId`, sets the email allocation's `mergedAt`, and writes a confirming overlay in one commit (`DESIGN.md:528-533`; `04_DECISIONS.md:102`). DD-30(4) says that when the user's entry disappears, "A's merge ends" (`DESIGN.md:538`); the text does not say which write ends it. Until the commit, `emailHeldByBilltap` (`combine.ts:187`) already counts the pair once.
- `act` order (`DESIGN.md:373-378`): step 4 is "decide and commit". The engine has no entry point that takes an action, so the action-to-write mapping exists nowhere in code or in the design text read. The S3 close draft assigns "map each `Change` to record writes" and "commit DD-27 links" to S6 (`S3-CLOSE-DRAFT.md:161-166`).

**Contradictions checked.**
- `context/specs` never uses the word `withdrawn`. The lifecycle value comes from the design, so the specs say Undo and remove.
- DD-30(3) says Undo "removes the confirming overlay". No `Change` kind deletes an overlay; `put_overlay` creates or replaces (`state.ts:200`).
- No writer of `mergedAt` exists outside tests in `src/store/` or `src/ports/`.

**Coverage.** Greps over `src/` for `withdrawn|withdrawnBy|mergedAt`, `'assumed'|'recorded'|'manual'`, and `same_payment|separate_payment|'undo'|'remove'|'reject'|'record'`. `ls`/`git log` on `src/app`. Whole reads of `records.ts`, `app/types.ts`, `engine/types.ts` and `state.ts`. `combine.ts:260-389`. Card sites in `decide.ts`. `owner.ts:384-434, 600-739`. `DESIGN.md` C2, C3a, C4, C4a, C6, C7 and S6. DD-09, 13, 22, 25, 26, 27, 30, 34, 35, 39, 43, 45, 46 and 47. Specs 01, 03, 05 and 07.

**Surprises.**
- `Decision.userAssertion` is unused.
- `recorded` has no stated writer.
- The design's `Change` list has no kind for withdrawal, merge, or overlay deletion, though DD-27, DD-30 and DD-45 require each in prose.
- A withdrawn attempt can appear on a card. `owner.ts:424-431` resolves a receipt matching a withdrawn attempt to `other_accepted` with `attemptIds: [withdrawn.id]`, and `decide.ts:793` puts those ids in an `another_payment_email` card's `attempts`.

## Mission 3: consumers of `DecisionProposal` outside `src/engine/`
**Answer.** **There are no consumers in code outside `src/engine/`.** Reach: *enumerated*. I searched for engine imports over `src/`, `scripts/`, `package.json`, `jest.config.js` and `tsconfig*.json`. The only hits outside `src/engine/` are strings inside `scripts/__tests__/check.test.ts:62-140`, a lint test that writes fake `src/engine/x.ts` files. `records/`, `store/`, `core/`, `ports/`, `app/types.ts` and `testing/storeSuite.ts` import nothing from the engine; the dependency runs one way. `engine/index.ts:1-26` re-exports `DecisionProposal`, `CardSpec` and `Change`, and nothing consumes the re-export. Inside `src/engine/`, the consumers are `decide.ts`, `replay.ts:12-60`, `displace.ts:7, 30` (`DisplacementProposal = Omit<DecisionProposal, 'inputs'>`) and the tests. No engine function reads `CardSpec.attempts`: it is only written, in `decide.ts` and `displace.ts`.

**Consumers named by documents** (none built):
- S6 `ingestEvidence` reads the host, decides, and writes the observation, claims, decisions and `ProcessedMessage` in one `guardedCommit` (`DESIGN.md:676-702`).
- S6 maps each `Change` to record writes, renames provisional ids to `${decisionId}:${local}`, stores `inputs` as given, builds Notice display (Notice carries no card), and presents an Alert as an attention item (`S3-CLOSE-DRAFT.md:161-165`).
- `put_card` is the proposal's `cards` list (`S3-DESIGN-NOTES.md:385-386`; `DESIGN.md:451-454`).
- `act`, `reevaluate`, `resume` and `runDeadlines` re-decide and commit, with card stamps compared by kind (`DESIGN.md:373-396, 460-475`).
- The `displace` caller commits proposals and moves (`DESIGN.md:512-527`).
- S4 `decideCycles` (`DESIGN.md:508-511`) has no code.

**What persists of a `CardSpec`.** The stored `Card` record has `kind`, `decisionId`, `decisionRevision`, `billIds`, `occurrences`, `cycleRevisions`, `hostFingerprints`, `attemptRevision?`, `bindingRevision?`, `actions`, `state` and `wording` (`records.ts:153-158`; `DESIGN.md:249`). It has **no field for `CardSpec.attempts`, `payments` or `options`** (`types.ts:236-240`). The public `Card` (`app/types.ts:43-55`) has none either. No document read says where those lists live after commit or how `act` recovers them. `attemptRevision` is documented only as "picker and payment-row cards".

**What `CardSpec.attempts` holds, per producer** (built, engine side). `attempts` is optional (`types.ts:236`; comment at `:235`). `RecordRef` is `{ id }` or `{ local, proposal? }` (`types.ts:104-107`).

| Card kind | Site | `attempts` | Empty / several? |
| --- | --- | --- | --- |
| `payment_row` | `decide.ts:754-755` | `[{ local: 0 }]` | exactly one, a local ref |
| `displaced_payment` | `displace.ts:85-88` | `[{ id: attemptId }]` plus `options` | one stored id, one card per attempt |
| `which_payment_failed`, single owner | `decide.ts:607-615` | `res.attemptIds`, used when non-empty or when `res.paymentIds` is defined; else every accepted email payment on the cycle (`acceptedOn`); plus `payments` | empty when `paymentIds` is defined with `attemptIds` `[]` (`owner.ts:685`), or when no accepted payment is on the cycle; several for `link: 'several'` or the fallback |
| `failure_unverified`, single owner | `decide.ts:617-622` | `res.attemptIds.map(refTo)` plus `payments` | empty for `link` `'none'`, `'same_email'` or a tie to a user entry (`owner.ts:677, 696, 700`); one for `'one'`; several for `'several'` |
| `which_payment_failed` / `failure_unverified`, no single owner | `decide.ts:686-690` | key absent, `options` set | undefined |
| `two_bills` | `decide.ts:679-682` | key absent, `options` | undefined |
| `refund_matches` | `decide.ts:770` | `res.attemptIds.map(refTo)` | one for an accepted attempt (`owner.ts:713`); empty for a user entry or no payment (`owner.ts:731, 738`), with `payments` set for entries |
| `two_cycles` | `decide.ts:774-779` | only when `res.places === true` | one, or key absent |
| `another_payment_email` | `decide.ts:785-787, 793` | `res.attemptIds.map(refTo)` | one (`owner.ts:416, 451`); several (`owner.ts:456` `same.map`, `owner.ts:359` accepted on the cycle); empty for `user_payment_same` and ties to entries (`owner.ts:501, 508-513`, `payments` set); a **withdrawn** attempt's id (`owner.ts:431`) |
| `receipt_after_return` | `decide.ts:796` | `res.attemptIds.map(refTo)` | one for a failed attempt; empty for a failure tied through `reportedFailures` (`owner.ts:477`) or a user entry (`owner.ts:508`) |
| `receipt_differs`, `early_payment`, `ask`, `partial`, `card_below_balance`, `earlier_open`, `past_due_after_payments` | `decide.ts:790, 802, 810-823, 921, 944` | key absent | undefined |
| `reopened_after_delete`, `autopay_unconfirmed`, `re_ask`, `catch_up_row`, `offer_*`, `passive_receipt`, `payment_refused` | not produced by any code in `src/` | n/a | n/a |

All four states occur in engine output: absent, empty, one, several. Ids can be a stored id, a local ref, a cross-proposal ref, or a withdrawn attempt's id. `payments` is set where `attempts` would be empty because the payment is the user's entry.

**What each consumer does with empty or multi-id `attempts`.** Built consumers outside `src/engine/`: none, so there is no behavior to report. Documents: the only stated behavior about several ids is the S6 obligation that a `same_payment` answer naming several payments asks which one (`S3-CLOSE-DRAFT.md:172-173`; A30 and A31 in `S3-DESIGN-NOTES.md:733-760`). `didnt_go_through` carries an optional `payment?: PaymentId | EmailPaymentRef` (`app/types.ts:36`; `07:271`). Nothing says what any consumer does with an **empty** `attempts`.

**Contradictions checked.** C4 (`DESIGN.md:412-486`) shows `DecisionProposal` without `subject`, `billId`, `occurrence` or `candidates`. The code has them (`types.ts:282-`; S3 notes item 15). No engine type is used by `store/` or `storeSuite.ts`.

**Coverage.** Engine-import greps. Greps for `DecisionProposal|decide(`, `CardSpec|.cards` and `attempts` outside `src/engine/`. Every card literal in `decide.ts` and `displace.ts`. Every `attemptIds` site in `owner.ts`. `records.ts` Card schema. `DESIGN.md` C3a, C4, C6, C7 and S6. S3 notes items 15-18 and A30-A31. S3 close draft obligations.

**Surprises.**
- The persisted `Card` and the public `Card` have no home for `attempts`, `payments` or `options`.
- `attempts` is empty on cards whose action targets "the payment" (`receipt_after_return`, `refund_matches`, `another_payment_email`), because the target is a user entry or a reported failure.
- A card's `attempts` can name a withdrawn attempt.

## Cross-mission discoveries
1. The engine's outputs (`Change`, `CardSpec`, `reportedFailures`) are specified as S6's inputs and obligations. Only S3 notes and the close draft state them. The frozen S6 design text never mentions `reportedFailures`, `reschedule_attempt`, `CardSpec.payments`, `observation.sentAt` or `noticeSentAt`.
2. A receipt tied through `reportedFailures` always yields `attemptIds: []` (`owner.ts:477`). The resulting `receipt_after_return` card (mission 3) has an empty `attempts` exactly when the failure came from the list (mission 1).
3. A withdrawn attempt is read with different meanings: counted in `withdrawnPayments` (`combine.ts:305`), hidden from known-payment matching (`owner.ts:389, 619`), and matched in step 0 (`owner.ts:424-431`), yielding an Ask that names it.
4. `DecisionContext.state` persists `reportedFailures` plus every attempt, allocation and overlay of the candidate bills in each decision's `inputs` (`decide.ts:991-1002`). Whatever S6 writes for missions 1 and 2 is stored in later decisions' replay inputs too.

## Partial or `trail cold` missions
None is `trail cold`. Reach limits:
- Mission 1: whether stored `Decision`, `Claim` and `Observation` records suffice to rebuild the list is a design question. No code exists to observe.
- Mission 2: the writes of `same_payment`, `separate_payment`, `record` and `reject`, and the allocation fate on `undo` and `remove`, are not stated in any document read. Only S6 design or code can settle them.
- Mission 3: no consumer code exists. The observation that would settle it is the S6 `act` implementation or its design notes.
