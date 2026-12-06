# Questions for the designer: change set round 1 (C1–C9), coverage map

Preset: change. All nine entries are new this round, so all nine are covered. Each entry is examined in five
directions (relies on, depends on it, competes with, through time, newly possible). Mission ids refer to `MISSIONS.md`.
Researchers never see `CHANGE.md`, so the missions name no entry, no intended behavior and no expected answer.

Reliance claims are listed under "relies on" as **claims under test**. None of them is treated as established.

---

## C1. Lineage move re-keys every allocation of the replaced key

| Direction | Missions | What they test |
|---|---|---|
| relies on | A-M01 | Claim under test: `reallocate` sets only `Allocation.occurrence`. A-M01 asks for every write, check and skip in its application, and every other interpreter of the change. |
| depends on it | A-M05, A-M07, D-M03, F-M03 | Every reader of `Allocation.occurrence` and of the three fields, followed to the combined view, picker, cards and staleness; how a return dated after the statement enters the balance (03 "Balance as of the statement"). |
| competes with | A-M08, A-M06 | Other writers of allocation occurrence and `CycleState` in the same commit; order dependence between `reallocate` and `move_cycle_state` (DD-09 "in one commit"). |
| through time | A-M06, D-M05, G-M01, G-M02 | Chained or conflicting `replaces`, a displaced key reappearing, `CycleState` retained for an unlisted key, replay of stored change lists produced by the earlier rule. |
| newly possible | A-M05, A-M07, A-M02 | Ended, merged or suspended allocations sitting on the successor key: what each reader of the successor now sees. A-M02 bounds which combinations exist, including what `mergedAt` links to. |

## C2. One rule for allocation state and for the allocation that last held a payment

| Direction | Missions | What they test |
|---|---|---|
| relies on | A-M03, B-M03, A-M02 | Claims under test: `reversedAt`/`mergedAt` come from injected time; record instants one store receives never run backwards (S6); text comparison matches chronology; allocation ids are unique. A-M02 tests whether several live or several suspended allocations of one attempt can exist, which the tie by `id` covers. |
| depends on it | A-M04, A-M05, D-M02 | Every site that classifies or ranks allocations (including ones not named in the entry), every caller of `occurrenceOfAttempt`, the ended/withdrawn row and `needsPlacing`, followed to the picker and cards (DD-09 (1); NOTES A29 (3)/A30 (3)). |
| competes with | A-M02, A-M04 | Operations that set the three fields on one allocation in different orders; other deciders of the same fact under other names. |
| through time | A-M02, G-M01, G-M02 | Producible combinations (for example `reversedAt` with `suspendedAt`) already written by current code; replay of stored contexts whose outputs depended on array position. |
| newly possible | A-M05 | What the picker and cards receive for an allocation carrying both `reversedAt` and `suspendedAt`, and for attempts whose allocations arrive in another order. |

## C3. Canonical order of state and input; readers that choose state a preference

| Direction | Missions | What they test |
|---|---|---|
| relies on | B-M03, B-M04, B-M07 | Claims under test: the named ids and keys are unique within their collection and the store keys records by id; `stableStringify` is a canonical serialization; overlays of one payment agree on amount and date (and what S6 owns of `put_overlay`); provisional ids `@N:M` and stored ids compare as text consistently within a call and its replay. |
| depends on it | B-M02, B-M05, B-M06, B-M01, G-M03 | Every order-sensitive read beyond the ones the entry names; every `amountOf`/`anyAmount` call and its `meanings` argument (A28: statement balance versus minimum); unit order and its effect on later units; how state reaches later decisions and stored contexts; digests over ordered data. |
| competes with | B-M08 | Code outside the engine that supplies or relies on array order (seam, store adapters, digests, display). |
| through time | G-M01, G-M02, G-M03 | Replay of stored contexts in non-canonical order (04 "Three replay promises"); digests that change with order. |
| newly possible | B-M06, B-M05 | Of a `failed` and a `returned` claim in one interpretation, which is decided first, and what each then sees; claims carrying several amounts read by preference. |

## C4. Receipt: number naming a live payment tested before the undone-payment test; undone payment tied by amount and date joins the matches

| Direction | Missions | What they test |
|---|---|---|
| relies on | C-M03, C-M02 | Claims under test: `samePaymentAsAttempt` as the tie test; `lifecycle` values and which count as live or withdrawn. |
| depends on it | C-M06, D-M02, D-M03 | Every consumer of `other_accepted` and of the fields naming attempts, followed to the card, for resolutions naming several attempts of mixed lifecycles. |
| competes with | C-M01, C-M07 | The other steps of `resolveReceived` and their order; other sites deciding which attempt an email belongs to. |
| through time | C-M06, G-M01 | Whether and how a different email about an undone payment is stopped from recording it again; replay of decisions resolved under the earlier step order. |
| newly possible | C-M06 | A receipt resolving to a live payment while an undone one of equal amount is near; a resolution naming an undone and a live payment together. |

## C5. Receipt tied to failures: every fitting failure considered

| Direction | Missions | What they test |
|---|---|---|
| relies on | C-M02, C-M04 | Claims under test: `PaymentAttempt.endedOn` exists and is set for the lifecycles concerned; a reported failure's claim `effectiveDate` is its end date. |
| depends on it | C-M06 | Consumers of `failed_on_or_before` and `failed_after` and of the named attempts, including resolutions that name only reported failures and no attempt, and the watch-period evidence rule (03 "Watch period"). |
| competes with | C-M04, C-M07 | The same failure appearing in more than one source; other deciders of receipt-versus-failure relation. |
| through time | C-M04, G-M01 | When reported failures are added and removed; replay of decisions that took the first fitting failure. |
| newly possible | C-M06 | Resolutions naming several failed or cancelled attempts. |

## C6. Credit matching several accepted email payments names them all

| Direction | Missions | What they test |
|---|---|---|
| relies on | C-M03, C-M05 | Claim under test: `watchEnds`; how "has an occurrence" is determined. |
| depends on it | C-M06, D-M02, D-M03 | Consumers of a credit resolution naming several attempts, to the card (`refund_matches` and others); how the resolution's cycle is chosen and who reads it. |
| competes with | C-M05, C-M07 | The fallback to the user's entries; other deciders of which payment a credit belongs to. |
| through time | G-M01 | Replay of credits resolved to the first match. |
| newly possible | C-M06, D-M03 | A credit card naming several email payments, and readers receiving it. |

## C7. Cards list the occurrences of every payment they name; several-payment corrections carry candidates

| Direction | Missions | What they test |
|---|---|---|
| relies on | A-M04, A-M05, D-M04, D-M03 | Claims under test: the rule for the allocation that last held an attempt (its current sites); the host read lists each user payment under one occurrence; S6 stamps `cycleRevisions` for every listed occurrence and `hostFingerprints` for those in the host read (DD-23). |
| depends on it | D-M03, D-M01 | Every reader of `occurrences`, `options` and proposal `candidates`: staleness, answer application, display, storage. |
| competes with | D-M02 | Other producers of occurrence lists or candidate sets (the picker) and how each is built. |
| through time | D-M05, G-M02 | `CycleState` of keys the host read no longer lists; stored cards listing one occurrence. |
| newly possible | D-M03, D-M05 | Cards listing several occurrences, including a key absent from the host read; link-several proposals with candidates (03 "Reconcile": nothing changes until answered). |

## C8. An interpretation repeating a claim kind is refused

| Direction | Missions | What they test |
|---|---|---|
| relies on | E-M01, E-M02, B-M03 | The entry claims no reliance. Missions still test what the check stands on: unit key `${eventIndex}:${kind}` and its uses; the contract (the design's C6) for the ignored-email answer and its seam; the order of events and claims used to report "the first" repeat. |
| depends on it | E-M03 | Every caller of `decide` and `replay` and where a thrown error lands. |
| competes with | E-M01 | Existing validations of the same input and how each rejects. |
| through time | G-M01, G-M02 | Stored inputs that already hold a repeated kind, and what replay does with them. |
| newly possible | E-M03, E-M04 | The refusal and who receives it; that claims of one kind in different events and in different interpretations of one event are represented separately. |

## C9. A newer statement replaces a balance assertion

| Direction | Missions | What they test |
|---|---|---|
| relies on | F-M01, F-M02 | Claims under test: `olderThanBalance` writes `expected` only from a statement not older than what the cycle's balance rests on; `statementDateOf`; date comparison format. |
| depends on it | F-M03, A-M07 | Every reader of `balanceAssertion`, `expected` and `owedCents` to the combined view and beyond (07 "The combined view" step 5); how returns after the statement enter the balance. |
| competes with | F-M02 | Every other writer or remover of `balanceAssertion`, `expected` and `owedCents`. |
| through time | F-M04, G-M02, G-M01 | Reprocessing the same statement; same-day, older and newer statements; stored `apply_statement` changes without the new field; replay. |
| newly possible | F-M03, F-M04 | A cycle that held an assertion and no longer does; a $0.00 statement closing. |

---

## Notes

- No product question arises from the change set itself. Each entry's "must keep true" cites an existing requirement
  (DD-09, DD-23, A28, A29/A30, 03, 04, 07, principle 3, the design's contract C6). None leaves a choice open that only the
  owner can make.
- The entries cite slice S6 obligations (injected record instants, the persisted `put_overlay`, per-occurrence card
  stamps). A-M03, B-M07 and D-M03 ask what `context/` and the design copies assign to S6 and what `src/` already does.
  Whether S6 meets them is outside these repositories at this revision.
- "C6" in entry C8 names a design contract, not change entry C6. E-M02 asks the researcher to locate it under that
  identifier.
- Several entries name the same functions in `src/engine/owner.ts`, `relate.ts`, `decide.ts` and `combine.ts`. The
  groups split by concern, not by file, so two researchers may read the same function for different questions.
