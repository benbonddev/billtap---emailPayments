# A billing cycle's statement figures, from email to final consumer: research report

**Read:** `/home/claude/ep-c12` at `9a63d7dda8f396226254044be333b8acb185de43` (detached, clean). Governing copies in `/home/claude/ep-ref/`. Compared where noted: `/home/claude/ep-src` (`baa5d7c9`), `/home/claude/ep-f91` (`f91b06bc`).

**Ran** (in a disposable copy `/tmp/p2c14`; nothing in a registered root changed): `npm ci --ignore-scripts`; `npx jest` = 35 suites, 1432 tests passed; `npm run typecheck` passed; probe tests calling `decide` and `applyChanges`. Claims marked **[run]** were executed; everything else was read.

**Path key** (under the application root): `decide` = `src/engine/decide.ts`; `state` = `src/engine/state.ts`; `combine` = `src/engine/combine.ts`; `relate` = `src/engine/relate.ts`; `owner` = `src/engine/owner.ts`; `rules` = `src/engine/rules.ts`; `types` = `src/engine/types.ts`; `records` = `src/records/records.ts`; `kernel` = `src/store/kernel.ts`; `spec03` etc. = `context/specs/BillTap-Email-Payment-Detection/03-…md`; `notes` = `ep-ref/S3-DESIGN-NOTES.md`; `handoff` = `ep-ref/08_HANDOFF.md`.

**Reach words:** observed (run or directly read), enumerated (all sites found by search), derived (follows from read code, not run), excluded (searched, not there), unresolved.

## Ten things that matter across missions

1. A statement produces no effects, and its only cards are `earlier_open` (`decide:1032-1115`). Its decision result is `applied` (`rules:234-237`).
2. `expected` and `minimumDue` carry no date and no evidence; `decisionId` is nullable and `applyChanges` writes `null` (`records:188-191`, `state:148,151`).
3. `statementDate` is written separately from the figures, so one cycle can hold figures and a date from different emails (M12, M15). **[run]**
4. A positive balance assertion governs `remaining`, while `owed` still reads `expected` (`combine:150,173`).
5. `minimumDue` is written only together with `expected`, is never cleared by a later statement, and is absent from `CombinedCycle`, `EmailCycleFacts` and `EmailCycleView`.
6. Several same-date and positive/no-amount/$0.00 sequences end differently by reading order (M17). **[run]**
7. Among amounts of one meaning, the pick is the first in JSON-text order, so a generic amount can beat a label amount and leave the statement with no settable amount (M03). **[run]**
8. D-016, a later ruling about $0.00 balances and a cycle's statement amount, is not reflected in this code (M13, M21).
9. No persistence writer, finalizer, app layer, reminder planner or card-answer handler for these figures exists in `src/` (M09, M12, M19).
10. `applyChanges` does not guard dates: an older `apply_statement` applied to it overwrites (`state:144-152`). The guard is only in the proposer. **[run]**

---

# Group 1

## M01: From statement email to proposed figures

**Path.**
1. `decide` (`decide:168-211`) refuses malformed events, canonicalizes the whole input (`:172`), builds units, orders them, and applies each proposal's changes to the in-memory state before the next unit (`:181`).
2. Owner: `resolveStatement` takes the first occurrence by due date with `dueDate >= claim.effectiveDate` (`owner:250-256`). If none, no owner; if the email also has a past due, the event resolves by that (`owner:229-230`). `refineUnit` removes the owner when the occurrence is due before the statement's date (`decide:583-585`).
3. Facts: `trust`, `mail`, `bound`, `revision`, `owner`, `uncertain` (bill not capture-complete or occurrence uncertain, `decide:242-246`), `agrees` = `plainTextAgrees` (`:276`), plus `templateBinding`, `stampFresh`, `amount` ∈ none / generic / qualifying / qualifying_zero (`statementFacts`, `decide:378-387`).
4. Rules, first match (`rules:51-151`): trash, copy, set aside, spam → ignore; duplicated header; unbound; earlier sender; `R7.unverified` (trust ≠ `verified_accepted`); `R7.ambiguous`; `R7.no_owner`; `R7.statement`. Only the last reaches `statementChanges`.
5. `statementChanges` (`decide:1032-1115`).

**Conditions, in evaluation order** (`S` = stored state at this unit, which includes earlier units' changes):

| Step | Test | Reads |
|---|---|---|
| `sets` (`:1035-1036`) | amount qualifying or qualifying_zero, and `agrees`, and not `uncertain`, and (not template binding or stamp fresh) | facts |
| date (`:1043-1044`) | `statementDate` = effective date if `dateMeaning` is `statement` or `sent` (`relate:198-200`) | claim |
| `olderStatement` (`:1047-1048`) | S.statementDate defined and (incoming undefined or earlier) | S |
| `staleBalance` (`:1052`) | `olderThanBalance(S)` | S |
| expected (`:1053-1055`) | `sets` and chosen amount defined and not stale; basis `minimum_due` iff bill `cardTarget` is `minimum_due` and the chosen amount's meaning is `minimum_due`, else `statement` | claim, bill |
| minimum (`:1056`) | inside the expected branch, and the `minimum_due` amount qualifies | claim |
| `apply_statement` pushed (`:1057`) | unless `olderStatement`. It can be alone and can carry nothing but the occurrence | |
| `sameFigure` (`:1064-1065`) | date defined and (statement closure with `closedAsOf` = date ? new amount is 0 : assertion date = date and amount equal) | S |
| `replace` (`:1066`) | date and assertion defined, assertion older | S |
| positive (`:1067-1073`) | amount > 0 and not `sameFigure`: `clear_closure` if `closedBy` is `nothing_due`; `set_balance_assertion amount` if date and (lifting or `replace`) | S |
| binding (`:1074`) | `update_binding statementSeen` if not seen. Emitted even when nothing else is | |
| zero (`:1075-1077`) | amount = 0 and not `sameFigure` → `zeroStatementChanges(S, …, 'nothing_due', replace)` | S |
| past-due $0.00 (`:1078-1113`) | template locator, the binding's digest, fresh, certain, agrees → loop over earlier occurrences | S |

`zeroStatementChanges` (`decide:1016-1030`): no date → `set_closure` (no `asOf`) + `end_hold` if a hold exists. With a date: build a trial state = S + `clear_closure` + $0 balance at that date (`:1023`). Trial remaining 0 → (`set_balance_assertion 0` only if `replace`) + `set_closure asOf` + `end_hold`. Otherwise → (`clear_closure` only if S has a statement closure with an older `closedAsOf`) + `set_balance_assertion 0`; nothing closes and no hold ends.

Earlier-cycle loop: for occurrences other than the own one, not canceled, `dueDate < (statementDate ?? own due date)`: settled cycle → a $0 assertion only if dated, not a `statement_balance` card, no closure or redaction, has counted payments, and `balanceRestsOn` is older (`:1092-1099`); else skip if `olderThanBalance`; `earlier_open` card if `statement_balance` card or undated; else `zeroStatementChanges(…,'settled_per_statement')`.

**By case (own cycle):**

| Figure | Above $0.00 | $0.00 | No usable amount |
|---|---|---|---|
| expected | written if `sets` and not stale | written as 0 under the same test | not written |
| minimum due | with expected, if the minimum qualifies | same | not written (a qualifying minimum can itself be the chosen amount, see M03) |
| statement date | written unless older than stored or (undated and one stored) | same | same |
| balance | only when lifting `nothing_due` or replacing an older assertion | by the trial test, unless `sameFigure` | untouched |
| closure | `nothing_due` cleared; `skipped` and `settled_per_statement` kept | `nothing_due` set, or a statement closure lifted | untouched |

Note `amount` is `undefined` when not `sets` or stale, so balance and closure are untouched then.

**Reach:** observed for the branches; `agrees`, `uncertain` and `plainTextAgrees` upstream of the claim are inputs (the parser is not in `src/`). **Surprise:** `olderStatement` suppresses only `apply_statement`; later steps still run and are gated by `staleBalance` through `amount`. **Coverage:** `decide:168-215, 378-387, 579-599, 1012-1115`; `owner:225-257`; `rules:51-151`.

## M02: Helpers and comparisons

| Helper (site) | Returns | Callers → figure governed |
|---|---|---|
| `sets` (inline, `decide:1035`) | M01 | `:1053` expected, minimum; through `amount`, balance and closure |
| `statementDateOf` (`relate:198`) | date or undefined | `decide:535, 1043, 1122` |
| `olderStatement` (`decide:1048`) | stored defined && (in undefined \|\| in < stored) | `apply_statement` as a whole (date and figures) |
| `balanceAsOf` (`decide:453-460`) | later of assertion date and `closedAsOf` of a statement closure | `:471`, `:521` (return date known?) |
| `balanceRestsOn` (`:468-474`) | later of `statementDate` and `balanceAsOf` | `:481`, `:1094` (settled earlier cycle) |
| `olderThanBalance` (`:480-483`) | restsOn defined && (in undefined \|\| in < restsOn) | `:544` past due contradicts; `:1052` own figures; `:1103` earlier cycles |
| `sameFigure` (`:1064`) | M01 | balance and closure writes |
| `replace` (`:1066`) | assertion older than in | balance |
| `lift` (`:1068`) | `closedBy == nothing_due` (any or no date) | closure, balance |
| `lift` in zero (`:1028`) | statement closure && `closedAsOf` < date | closure |
| trial remaining == 0 (`:1023-1024`) | boolean | closure or $0 balance |
| `statementClosure` (`:445`) | `closedBy` is `settled_per_statement` or `nothing_due` | `:453, :488, :498, :767, :1028, :1064` |
| `undatedStatementClosure` (`:496-499`) | statement closure with no `closedAsOf` | `:524` correction date known |
| `unclose` `older` (`:766`) | assertion absent or older than `closedAsOf` | keep newer balance on reopen |
| `due < effectiveDate` (`:585`) | boolean | whether the cycle owns the statement |

**Date truth table** (I = incoming, X = stored):

| X (relevant stored date) | I earlier | I equal | I later | I absent |
|---|---|---|---|---|
| `olderStatement` (X = statementDate) present | true | false | false | true |
| `olderThanBalance` (X = restsOn) present | true | false | false | true |
| either, X absent | false | false | false | false |
| `replace` (X = assertion date) present | false | false | true | false |
| `replace`, X absent | false | false | false | false |
| `sameFigure` X = I | false | amount-equal | false | false |

A stored `null` date cannot exist: the codec answers `wrong_type` (**[run]**); the helpers test `!== undefined` only, so a `null` forced in memory would compare as a value (derived).

**Stored balance** absent / $0.00 / above: none of the date helpers reads the balance amount. Only `sameFigure` compares amounts. **Stored expected** absent / $0.00 / positive, and its source (statement, user `settledAmount`, assumed): read by **no** statement comparison. The only effect of a user amount is that a written `expected` deletes it (`state:149`), and that it enters the trial and settled tests through `cycleFacts` (`combine:353-360`).

**Reach:** enumerated by searching `statementDate|closedAsOf|balanceAssertion` in `src` outside tests. **Surprise:** equality counts as "not older" everywhere, so same-date inputs always apply. **Coverage:** `decide`, `relate`, `state`.

## M03: Usable amounts and readable dates

**Usable:** `currency === 'usd'` and `amountCents !== undefined` (`relate:177`). Zero and negative are usable.

**Chosen total** (`relate:208-214`): `cardTarget` `minimum_due`: `minimum_due`, else `statement_balance`/`due`. `statement_balance`: `statement_balance`, else `due` (a minimum alone never). No target: `statement_balance`, `due`, `minimum_due`. **Minimum:** `amountOf(['minimum_due'])` (`decide:1038`).

**Several of one meaning:** first in canonical order, which sorts by meaning and then by the whole object's stable JSON (`canonical.ts:40-66`, `relate:180-190`). `amountCents` is the first key, compared **as text**. **[run]** generic 100.00 + label 120.00 (both `due`) → the generic is chosen → amount `generic` → nothing set; label 90.00 + label 120.00 → 120.00; 120.00 + 100.00 → 100.00.

**Qualifies** (`decide:373-376`): `source: 'locator'`, or `source: 'template'` whose digest equals the binding's `autoBasis.digest`. Total and minimum use the same function. But the minimum is written only inside the total's branch, so it also needs `sets`, not stale, and a qualifying total.

**Gates common to both:** trust `verified_accepted` = verdict `verified` and an accepted signing domain (`decide:217-226`, `relate:16-20`); not a duplicated header; location `inbox` (spam, trash, copy, set aside are ignored, `rules:53-60`); bound, current sender revision (`rules:64-69`); one bill and cycle; `plainTextAgrees`; not uncertain; fresh stamp if template binding (`decide:1036`). **Probation:** no statement rule reads it (`rules:148-151`; `R5` is for corrections, `:76-79`).

**[run]** unsupported currency → only the date is written; negative total −5.00 accepted (`expected=-5`, `owed=-5`, remaining 0, settled); `minimum_due` card with minimum 0 and balance 500 → `expected=0`, `minimum=0`, closed `nothing_due`; `statement_balance` card with only a $0 minimum → nothing; no target with only a minimum of 25 → `expected=25` basis `statement`, `minimum=25`.

**Date:** the claim has one `effectiveDate` (civil `YYYY-MM-DD`) and a `dateMeaning` ∈ payment/scheduled/statement/due/sent (`records:108`). Statement date = `effectiveDate` only for `statement` or `sent` (`relate:198-200`). `due`, `payment`, `scheduled` → no statement date, but `effectiveDate` still selects the owner cycle (`owner:253`). Comparisons are string comparisons of civil dates; no time zone is involved at comparison. What `effectiveDate` holds when the email prints no date or an unreadable one is decided by the parser, which is **not in `src/`**: under `dateMeaning: 'sent'` it can be the email's sent date (the comment at `relate:192-196` says so). Whether a received date can reach it is unresolved. The observation's `sentAt` instant is separate and orders only payment notices (`types:97`).

**Text vs code:** notes l.322 "A minimum due is kept as `minimumDue` whenever present"; code writes it only with a qualifying expected amount. Notes l.333 says the past-due statement date is the effective date "whatever its `dateMeaning`"; code uses `statementDateOf` (A20, notes l.609).

**Reach:** observed for engine; parser unresolved. **Surprise:** the text-order pick. **Coverage:** `relate:177-214`, `decide:218-246, 373-387, 1035-1056`, `rules`, `canonical.ts`.

## M04: A $0.00 own statement

`sets` and not stale are required first; otherwise `amount` is undefined and only the date (unless older), and `statementSeen`, can change.

| Result | Condition (dated unless said) |
|---|---|
| nothing financial | not `sets`, or stale, or `sameFigure` |
| closed `nothing_due`, `asOf` date (+ $0 balance if an older assertion exists; + end hold) | trial remaining 0 |
| $0 balance written, open (older statement closure cleared) | trial remaining > 0 |
| closed `nothing_due`, no `asOf` | undated (and nothing dated stored, else stale) |
| question | never for the own cycle; `earlier_open` only for earlier cycles |

**Trial state** (`decide:1023`): `applyChanges(S, [clear_closure, set_balance_assertion 0 @date])`. S is the pre-unit state. It does **not** include this statement's own `apply_statement` (no `expected = 0`, no new minimum, no new date, no deleted user amount). Its test reads `remainingCents` only; with a balance present the formula does not read `expected` (`combine:150-161`), so that omission does not change the arm. `combined.settled`, used for earlier cycles (`:1092`), reads S, after no own-cycle change.

**Stored figures [run]**, fixed and varying bills alike: a written $0 sets `expected=0` (basis `statement`) and deletes `settledAmount`, both when a balance is written and when the cycle closes; `minimumDue` is retained unless this statement supplies a qualifying one. (a) statement-sourced `expected` is replaced by 0; (b) a user amount is deleted. When neither balance nor closure is written but `apply_statement` carries `expected` (the `sameFigure` case), `expected` is still rewritten and `settledAmount` still deleted. Over no payment, a payment before the date, or after it → closed. With a 09-24 payment failed 10-02 and a 09-28 zero → no closure: `expected=0`, balance 0@09-28, remaining = the failed amount, owed 0. An older-dated zero over a stored newer statement → nothing. An older zero over a user amount with no stored statement date → applies. An undated zero over a stored dated statement → nothing; over none or a user amount → closed, undated.

**Reach:** observed. **Disconfirming check:** looked for any trial state that includes the statement's own figures; none. **Surprise:** `owed` 0 beside `remaining` > 0. **Coverage:** `decide:1016-1077`, `combine:97-182`.

## M05: Which statement speaks for a cycle

| Site | Test | Equal date | Missing date |
|---|---|---|---|
| unit order (`decide:101-110`) | kind rank, then **eventIndex**, then effective date, kind, JSON | index decides | n/a (effective date always present) |
| `olderStatement` (`:1048`) | stored statementDate | applies (last wins) | incoming undated loses to stored dated |
| `staleBalance` / `olderThanBalance` | restsOn | applies | same |
| `replace` (`:1066`) | assertion date | does not replace | does not replace |
| `sameFigure` | date + amount | same amount suppresses | false |
| positive over `nothing_due` (`:1068`) | none beyond staleness | lifts | lifts (only if nothing dated stored) |
| zero lift (`:1028`) | `closedAsOf` < date | no lift | n/a |
| past due contradicts (`:544-559`) | older than restsOn → no; else amount > payments after date | not older | read against all payments; asks (`rules:120`) |
| past due writes (`:1122-1124`) | needs a statement date; no comparison of its own (gated by facts) | overwrites | no balance |
| earlier cycles (`:1094, :1103`) | restsOn | applies | card |
| `windowOpens` (`relate:80-96`) | stored statementDate, else provisional | n/a | provisional |
| `unclose` (`:766`) | assertion older than `closedAsOf` | keeps assertion | n/a |
| `apply_statement` in `applyChanges` (`state:144`) | none | last wins | keeps old date, overwrites figures |
| `move_cycle_state` (`state:186-200`) | none | source overwrites per field | per field |
| holds | only `end_hold` on closure; no date test |  |  |
| cards | no statement date comparison; kernel only lets a finalizer mark open cards stale (`kernel:318-331`) | | |

**Disagreements:**
- Two statements in one email or batch: unit order is by event index, not date; the figure guards are by date. Different dates converge on `expected`, but the history differs (below, M20). **[run]**
- Undated statement after an amountless dated one: stale (dated evidence exists) although no dated figure exists. Undated before it: applies. **[run]** (M17 set 3 has the dated analogue.)
- Positive statement vs past due of the same date: neither is "older"; the past due writes the balance, the statement's `sameFigure` compares amounts only. Order within one email is statement first (`claimOrder.ts:4-6`); across emails, arrival order (derived, not run).
- `applyChanges` versus the proposer: the former has no guard.

No record order, received time or ranking is used to choose between statements (excluded: searched `sentAt`, `observedAt` in `decide`/`combine`).

**Reach:** enumerated. **Coverage:** `decide`, `relate`, `state`, `claimOrder.ts`, `canonical.ts`, `kernel`.

---

# Group 2

## M06: Records and the change

`CycleState` (`records:184-202`), schema version 1 (`records:11`):

| Field | Type | Meaning / absent |
|---|---|---|
| `occurrence`, `billId` | string | identity |
| `dueDate` | civil date | from host read |
| `statementDate?` | civil date | date of the statement that opened the window; absent = none recorded |
| `expected?` | `{amountCents, basis: statement\|minimum_due\|whole_bill\|assumed_from_range, decisionId: string\|null}` | absent = no statement amount |
| `minimumDue?` | `{amountCents, decisionId\|null}` | |
| `settledAmount?` | `{amountCents, basis: user\|assumed_from_range, decisionId\|null, replacedCents}` | overrides `expected` when read |
| `closedBy?` | `nothing_due\|settled_per_statement\|skipped` | absent = open by closure |
| `closedAsOf?` | civil date | statement date of a statement closure |
| `balanceAssertion?` | `{amountCents, statementDate (required), decisionId\|null}` | |
| `closedRedacted` | bool (required) | |
| `openRedacted?` | `{paymentsToCheck: string[]}` | |
| `holdEndsAt?`, `backupReminderAt?`, `displacedAt?` | instant | |
| `cycleRevision`, `planRevision`, `planDigest` | int, int, string | store-managed |

`apply_statement` (`types:175-181`): `{kind, occurrence, statementDate?, expected?: {amountCents, basis: statement|minimum_due}, minimumDueCents?}`. No `decisionId`, evidence or date per figure.

**Expected sources:** `statement` and `minimum_due` (engine, `decide:1054`). `whole_bill` and `assumed_from_range` are in the schema enum; the engine reaches them only as a *view* of `settledAmount` (`combine:353-357`) and writes `settledAmount` only as `assumed_from_range` (`decide:851`). None carries a date; the only reference is `decisionId`.

**Null:** allowed only for `decisionId`. Elsewhere `null` → `wrong_type` (**[run]** for `statementDate`, `expected`). Optional field absent or `undefined` is accepted and dropped (`records/schema.ts:83-90,130-140`). Cents must be safe integers; negative allowed.

**Handlers and unknown members:**

| Handler | Role | Unknown member (top or nested) |
|---|---|---|
| `decode`/`encode`/`decodeStored` (`records/codec.ts:10-24`) | validator, decoder | **rejects** `unknown_field` (`schema.ts:135`) **[run]** |
| kernel `put`/read (`kernel`) | uses codec | rejects |
| `applyChanges` (`state:25-228`) | copier/producer (spread) | **preserves** unknown top-level and members of a retained figure; a replaced figure loses them **[run]** |
| `move_cycle_state` (`state:28-31,189-199`) | copies only `MOVED_FIELDS` | unknown top-level stays on source; nested travels with its object |
| `canonicalCycles` (`canonical.ts:22-26`) | canonicalizer | preserves |
| `stableStringify` (`src/core/digest.ts`) | comparer | includes; drops `undefined`, keeps `null` |
| `cycleStateOrNew` (`state:34-48`) | constructor: identity, `closedRedacted:false`, revisions 0 | n/a |
| `changedFields` (`src/store/effects.ts:50-80`) | compares by `JSON.stringify` per top-level field | counted as changed |
| `decodeDecisionInputs` (`replay.ts:68-87`) | checks envelope and that state arrays exist | **ignores** (no record validation) |
| `cycleFacts` (`combine:282-386`) | reader/projector | ignores |

Producers of `apply_statement`: `statementChanges` only. Interpreter: `applyChanges` only.

**Reach:** enumerated. **Coverage:** `records`, `types`, `records/schema.ts`, `codec.ts`, `state`, `canonical.ts`, `replay.ts`, `effects.ts`.

## M07: Applying a statement

`state:144-152`, the only application:

| Change field | Effect |
|---|---|
| `statementDate` present | overwrites; absent → retains |
| `expected` present | writes `{amount, basis, decisionId: null}` and **deletes `settledAmount`** (user's included); absent → retains both |
| `minimumDueCents` present | writes `{amountCents, decisionId: null}`; absent → retains (nothing ever clears it) |

No cycle state → `cycleStateOrNew` then the same (`state:34-48`); no matching host occurrence handling is derived from `updateCycle`. Balance, closure, holds are untouched (**[run]**). `{}` → no change. Earlier, equal, later or absent date: no comparison; an older date overwrites (**[run]**).

Other changes in the same list: emitted order is `apply_statement`, `clear_closure`, `set_balance_assertion`, `update_binding`, `set_closure`/…, `end_hold`, then earlier-cycle changes (`decide:1057-1111`). They touch `closedBy`, `closedAsOf`, `balanceAssertion`, not the three statement fields. No other change kind writes `expected`, `minimumDue` or `statementDate` except `move_cycle_state`; `set_settled_amount` writes the overriding field (`state:139-142`).

**Coverage:** `state:25-228`; searched for `apply_statement` elsewhere: `types`, `decide`, `state` only.

## M08: Moving a cycle's state

Only operation: `move_cycle_state` (`types:202`, `state:186-200`). Producer: `displace` (`src/engine/displace.ts:51-117`). Trigger: a cycle whose bill is live, due from today within the watch window, whose occurrence is gone from the host read, not already displaced (`:58-62`), with a successor listing it in `replaces` (`:63`), and holding email state (`:45-49`: live allocation, statement date, minimum, expected, settled amount, assertion, closure, hold, backup) or any allocation. Changes: `reallocate` every allocation + the move (`:72-80`). No successor: payments get pickers, `suspend_allocation`, `end_hold`, `set_displaced`; no payments: `end_hold`+`set_displaced`; figures stay on the dead key (`:81-113`). No merge or split operation exists (excluded).

**Before → after:** every *defined* source field among `statementDate, expected, minimumDue, settledAmount, closedBy, closedAsOf, balanceAssertion, closedRedacted, openRedacted, holdEndsAt, backupReminderAt` overwrites the destination's. A destination field the source lacks is **kept**, so results mix: e.g. a destination's user amount 70 and hold survive beside a moved expected 100 (and the user amount then wins on read); a source closure without `closedAsOf` would sit beside the destination's `closedAsOf` (derived). `closedRedacted` is required, so the source's value (usually `false`) always overwrites. Absent destination → created, revision 0. Source: those fields deleted, `closedRedacted:false`, `displacedAt` set; identity and revisions stay. `decisionId`s travel inside the objects. **[run]** for empty and populated destinations.

A later own statement compares with whatever the destination now holds (M02); it has no memory of which fields were moved.

**Reach:** observed. **Coverage:** `displace.ts`, `state`; `displace.test.ts:82-267` pins moves.

## M09: The writer outside the engine

**Required (text):** notes l.377-378: S6 maps each `Change` to record writes, and the engine's `applyChanges` applies the same list in memory between an email's claims; l.458-459: S6 "maps `Change`s to records with `applyChanges`". spec03:39: one email's claims "commit together with the email's processed mark". handoff l.270-278: all-or-nothing transaction, store raises revisions, finalizer runs. `context/CONTRACTS.md:152-159`: S3/S6 write a cycle's `CycleState` before or with anything belonging to it; every new `Decision` in a commit is listed in its identities.

**In `src/`:** the engine and the store kernel. **No module that turns proposals into writes, no finalizer, no app implementation** (`src/app/types.ts:187-196` declares `EmailPaymentsCore` only) (excluded by search). So the only interpreter of `Change` is `applyChanges`; the shapes are declared once (`types`). A second implementation is possible wherever S6 writes records by hand; `applyChanges` leaves `decisionId: null` and fabricates no decision, so a writer must supply those itself.

**Kernel atomicity** (`kernel`): one FIFO queue; identities then expectations checked; read-before-write; managed fields taken from committed records; finalizer; identical writes dropped (`:440-453`); revisions raised once (`:476-505`); commit all or nothing. Stopping points: before commit (nothing written) and after (all). An identity already stored answers `already_applied` (`store/port.ts:22`); what identity S6 would give a statement is not in `src/`.

**A change that alters nothing:** an identical `CycleState` write is dropped and raises nothing. A newly written `Decision` with result `applied`/`held`/`resolved_by_user` raises the bill and occurrence revisions even if the cycle is unchanged (`src/store/effects.ts:47,136`). A re-run of an already-stored statement through `decide` still emits `apply_statement` (same values) (**[run]**). Effects: none. Card stamps: finalizer's job, not built.

**Reach:** observed for kernel; S6 behavior unresolved. **Coverage:** `kernel`, `port.ts`, `effects.ts`, `CONTRACTS.md:95-164`, handoff l.270-292, notes l.377-461.

## M10: Existing records

| Shape | Producer | Status |
|---|---|---|
| `CycleState` test fixtures: `testing/storeSuite.ts` (csO11 ~l.111, expected/minimumDue/closure puts l.780-1320), `records/__tests__/codec.test.ts` ~l.81, `engine/__tests__/fixturesA.ts` builders | tests | observed |
| `engine/__tests__/syntheticS71.json` (loaded at `reviewCycle18.test.ts:985`): decide inputs with cycles carrying `closedBy`, `closedAsOf`, `expected` | hand/test-made | observed |
| Stored JSON in `MemoryStorage` | kernel, during tests | producible only |
| `DecisionInputs.context.state` / `selectionState` holding full cycles; `apply_statement` inside `DecisionProposal.changes` (not inside `DecisionInputs`) | engine | producible |
| migrations, seeds, snapshots of real data | none | excluded (searched) |

Versions: `SCHEMA_VERSION = 1` (`records:11`); kernel refuses a newer store (`kernel:127-129`), has no older-version migration. `DecisionInputs.version` 2 (`types:257`), `replayProposal` throws otherwise (`replay.ts:33`); at `f91b06bc` it was 1 (`ep-f91/src/engine/types.ts:254`). `CycleState` schema and `apply_statement` are the same at `f91b06bc`, `baa5d7c9` and now; `f91b06bc`'s `statementChanges` differed (no `sameFigure`/`replace`/zero trial; unconditional closure for a qualifying zero).

**DF-01:** `context/MODULE.md:58` says the owner confirmed this new repository has saved no payment-decision records outside tests (2026-12-07), and makes no assertion about the earlier BillTap implementation. Repositories do not show what devices hold.

**Reader of a cycle with figures and a statement date only:** codec accepts it. `apply_statement`-style readers treat every figure as dated by `statementDate` for `olderThanBalance` (restsOn = statementDate). `expected` governs remaining; no field says which email or date supplied it.

**Coverage:** searched `*.json`, `testing/`, `__tests__/`, `records/`.

## M11: Replay, canonical form, comparison

- `contextOf` (`decide:1148-1176`) stores the **full** canonical pre-unit state (`state`), and `selectionState` when its stable JSON differs, plus interpretations, related other events, observation, freshness, calendar, zone, now. Cycles are whole records.
- `canonicalContext` (`canonical.ts`) sorts collections; `canonicalCycles` sorts by occurrence and keeps records by spread (`:22-26`).
- Changes are not part of `DecisionInputs`. `replay` returns `{outcome, ruleId, facts}` only (`replay.ts:26-29`); `replayProposal` returns a whole proposal, changes included (`:32-59`).
- Serialization: the record schema for `inputs` is plain JSON; `undefined` is dropped by `stableStringify` and JSON, `null` kept; absent and `undefined` compare equal, `null` differs (**[run]**).
- `decodeDecisionInputs` (`replay.ts:77-87`) validates envelope keys, version, facts and that state arrays exist; nested cycle records are **not** schema-checked.
- Version: only `DecisionInputs.version` covers the envelope; `CONTRACTS.md:108-109` calls tightening `inputs` a ruled change. `CycleState` is covered by `SCHEMA_VERSION`.
- Pins: `engine/__tests__` replay tests at lines ~570, ~604, ~1366 of the reviewCycle files; `permute.ts:110-130` (`expectOrderFree`: proposals and replays identical under input permutations); `records/__tests__/codec.test.ts` (exact record shapes); `decideStatements.test.ts` exact change objects (e.g. S-36 `:133-149`). These permutations reorder arrays of one input, not the order of separate emails.

**Reach:** observed. **Coverage:** `decide:1147-1176`, `replay.ts`, `canonical.ts`.

---

# Group 3

## M12: Readers of expected, minimum due and statement date

**`expected`** (all readers, enumerated):

| Reader | Computes | Handling | Final consumer |
|---|---|---|---|
| `cycleFacts` `combine:353-360` | view expected: `settledAmount` first (user → `whole_bill`), else `expected` | absent → none; 0 and positive passed | `combineFacts`; documented `cycleViews` (`app/types.ts:189`, not built) |
| `combineFacts` `:162-165, :173` | remaining = max(0, expected − counted); owed = expected ?? host owed | ignored for remaining when balance or closure; still sets `owed` under a balance | reminders/views (not built) |
| `matchAmount` `relate:249-250` | "statement-backed" flag | presence only, 0 included | receipt/scheduled classification, `holdMoney` |
| `variableSettlement` `decide:844` | varies and no expected/settled/assertion | presence only | `set_settled_amount` |
| `displace.ts:47` | holds email state | presence | move or mark |
| `state` `:149`, `MOVED_FIELDS` | delete user amount; move | | |
| `contextOf`, canonical, kernel effects | carried / diffed | | replay, revisions |

A figure older than `statementDate` is read exactly like a current one: no reader compares them.

**`minimumDue`:** one decision reader, `askCard` (`decide:954-958`): match `below`, `cardTarget` set, minimum defined and paid ≥ minimum → card `card_below_balance` (actions `paid_minimum`, `record_partial`, `whole_bill`), else `partial`. No date check, no comparison with expected; a minimum above expected only means `below` payments under it get `partial`; a $0 minimum makes any below-amount payment `card_below_balance` (derived). Other uses: `displace.ts:47`, `MOVED_FIELDS`, effects diff. It is **not** in `EmailCycleFacts`, `CombinedCycle`, `EmailCycleView` or the host port, so no exported interface shows it. Retained from an older statement when a newer one has none (**[run]** M17 6a).

**`statementDate`:** M15.

**Combinations:** expected beside a $0 or positive balance: balance wins remaining; `owed` = expected. Beside a closure: owed 0, settled. Expected and minimum from different statements: possible (**[run]**), no reader notices. Figure from an older email than `statementDate`: possible, e.g. P@09-20 then an amountless N@09-28 → `expected` 100 with `statementDate` 09-28.

**Readers assuming one email:** none checks it in code. The documented display "Nothing due this cycle · Xfinity statement, Oct 1" (01-Experience.md:123) and "from the statement of" attribution need a figure's own date; the only stored dates are `statementDate`, `closedAsOf`, `balanceAssertion.statementDate`, and `link` would come from `decisionId` (not built).

**Reach:** enumerated by grep over `src` excluding tests; consumers beyond `app/types.ts` and `ports` not built. **Coverage:** `combine`, `relate`, `decide`, `displace.ts`, `app/types.ts`, `ports/host.ts`.

## M13: Remaining, settled, totals

`combineFacts` (`combine:97-182`), in order:
1. BillTap rows and email rows. Counted email = `accepted` and not held by BillTap (`:128-129`).
2. **Closed** (`closedRedacted` → `details_removed`, else any `closedBy`, `:364-365`): owed 0, remaining 0, settled true, basis `closed`, totals = counted (0 if redacted). Beats balance and expected; dated or undated alike.
3. **Balance present** (any amount): remaining = max(0, balance + add-backs (payment on or before asOf that failed after it) − counted payments dated after asOf); basis `balance` (`:150-161`).
4. **Expected** (settled amount first): max(0, expected − all counted); basis `expected`.
5. Else host side − counted email; basis `billtap`.

Always: `owed` = facts.expected ?? host owed (`:173`); `settled` = remaining 0 and no flagged payments; `notYetScheduled` = max(0, remaining − scheduled); totals = sum counted.

| | no payments | partial p | covering | one failed after asOf (amount f, paid ≤ asOf) |
|---|---|---|---|---|
| balance $0 | 0 settled | 0 if p ≤ asOf; 0 if after | 0 | f (less later payments) |
| balance B>0 | B | B, or B−p if after asOf | B or max(0,B−p) | B+f |
| no balance, expected E | E | E−p | 0 | E (failed one not counted) |
| expected $0, no balance | 0 settled | 0 | 0 | 0 |
| neither | host | host − email | per host | host side |

Whether the bill varies does not enter `combineFacts`. `expected` $0 with a positive or $0 balance has no effect on remaining.

`EmailCycleFacts` carries `expected`, `balanceAsOf`, `closed`; `EmailCycleView` adds cards and links (`app/types.ts:90-100`; producer not built). `combineCycle` boxes the result (`combine:269-271`).

**Consumers of settled ↔ unsettled inside `src`:** `isOpen` (`relate:73-77`) → `assignReceipt`, home cycle, early/`confirmChecks`, picker logic in `owner`; `windowOpens` of the *next* occurrence (`relate:86-93`: previous settled with counted payments pushes the opening to the day after the last one) → watch ends; `isClosed` (`decide:501-505`) → reopen vs alert rules; `coverage` (`:518`); earlier-cycle loop (`:1092`); trial test (`:1024`). Outside `src`: reminders (handoff l.678 via `combineCycle`), not built.

**D-016** (ruling text, `ep-ref/D-016.md`): under an exactly $0.00 balance, what is owed is the smaller of the balance figure and the cycle's own amount less standing payments, and the cycle's amount is the newest positive own-statement amount (same date: larger). **Code does neither.** **[run]** expected 100, two $100 payments, $0 statement 09-28, one returned 10-02 → reopen, balance 0@09-28, `expected=0`, remaining 100, owed 0.

**Reach:** observed/derived table. **Coverage:** `combine`, `relate`, `decide`.

## M14: Every site deciding a cycle's amount

| Site | Precedence / source | Note |
|---|---|---|
| `combineFacts` | closed > balance > expected(settled first) > host | M13 |
| `matchAmount` `relate:239-261` | if expected/settled/assertion present, or bill fixed/unset: compare with **combined remaining** (equal/below/above); else `statementSeen` → no_basis; else usual range (`usualRange:264-270`: host `rangeCents`, else ±15% of `lastPaid`) | closure alone is not "statement-backed"; a closed varying cycle with no figures goes to the range (derived) |
| `holdMoney` `relate:273-290`, used `decide:369` | same, range regardless of setting | scheduled claims/holds |
| `receivedFacts` `decide:353` | `matchAmount` with the confirmed payment removed | |
| `askCard` `:954` | cycle `minimumDue` when `cardTarget` set | minimum vs partial |
| `variableSettlement` `:842-852` | `in_range_on`, only with no figures; `replacedCents` = host owed | |
| `statementAmount` `relate:208` | which printed amount becomes expected (card target) | at decision time only |
| `zeroStatementChanges` trial `:1023` | remaining under a $0 balance | ignores expected |
| earlier-cycle loop `:1092` | `combined.settled` | |
| past due contradicts `:552-558` | past-due amount > payments after its date | does not read expected |
| `correctionFacts.coverage` `:517-518` | settled after applying the correction | |
| owner assignment (`owner:616-629`, `isOpen`) | settled/closed, not amounts | |
| displacement pickers (`displace.ts:83`) | host `state === 'open'`, not combined state | |
| pairing (`combine:189-200`), same payment (`relate:162-175`) | payment amounts only | |
| reminder text | not built | |

**Where amounts differ:** balance vs expected (owed = expected, match uses remaining); host owed vs expected; minimum vs expected. **Recomputation:** earlier decisions and payments are not reclassified when a stored amount changes; `remaining`/`settled` are recomputed on each read; `settledAmount` persists until a written `expected` deletes it.

**Reach:** enumerated (`matchAmount|holdMoney|usualRange|combinedOf|lastPaid`). **Coverage:** `relate`, `decide`, `owner`, `combine`, `displace.ts`.

## M15: The statement date

Uses:
- `windowOpens` (`relate:80-83`): stored date if present, else provisional (and after the previous cycle's last payment). Callers: `owner:286,324,333,482,621,627` (which cycle a receipt/payment belongs to; early or not), `watchEnds`/`correctionWatchEnd` of the previous cycle (`relate:109-143`: end = next window opening, bounded to mark+14…+35; `owner:699,789,805`). A statement date can lengthen or shorten that watch. Absent → provisional. `correctionWatchEnd` takes the later of stored and provisional.
- `balanceRestsOn` (M02).
- `displace.ts:46`; move.
- No use in holds; no payment is counted before/after `statementDate` itself (counting uses `balanceAssertion.statementDate`, `combine:152-159`; past due uses the incoming claim's date, `decide:552`).
- Display/attribution: **none in `src`**; `EmailCycleFacts`/`View` carry `balanceAsOf.asOf`, not `statementDate` (`app/types.ts:95`), and no date for `expected`. Documented: 01-Experience.md:123; spec07:455 "View email" via `link`.

`null` cannot be stored. A stored date later than the email that supplied `expected` is possible (M12) and does not affect any reader except windows and staleness: it makes later-arriving statements dated between the two count as older (their amount is ignored). **[run]** in M17 set 3: N@09-28 first, then P@09-20 → nothing from P.

**Reach:** enumerated. **Coverage:** `relate`, `owner`, `decide`, `combine`, `app/types.ts`.

---

# Group 4

## M16: Writers of amount, minimum, date, balance, closure

| Operation (entry) | expected | minimum | date | settledAmount | balance | closure |
|---|---|---|---|---|---|---|
| own statement (`statementChanges`) | write | write with expected | write unless older | **deleted** when expected written | see M01 | set/clear |
| $0 past due on a statement, for earlier cycles | — | — | — | — | $0 | `settled_per_statement`, lift |
| past-due notice (`pastDueChanges`, `decide:1117-1135`) | — | — | — | — | = past-due amount, if dated | reopen clears **any** `closedBy`; ends hold |
| receipt Auto / confirmation (`variableSettlement`) | — | — | — | set `assumed_from_range` when no figure | — | — |
| scheduled claim | holds only | | | | | |
| failure/return/cancel (`unclose` `decide:761-771`, outcome `reopen`) | — | — | — | — | $0 @`closedAsOf` if statement closure and no newer assertion | cleared (any kind) |
| displacement (`move_cycle_state`) | moved | moved | moved | moved | moved | moved |
| store cycle removal (`kernel:427-474`) | removed with record; only revision floor kept | | | | | |

**Not built in `src`** (declared or documented only): card answers (`i_paid`, `whole_bill`, `skip`, `paid_minimum`…), which would be the source of `settledAmount basis 'user'` and `closedBy 'skipped'`; Undo; Delete email data (`closedRedacted`, `openRedacted`); unbinding/sender change; bill edits/deletion; reset. No producer found for `set_settled_amount basis 'user'`, `'skipped'`, `closedRedacted: true`, or writing `openRedacted` (excluded by grep). Text: spec03:150 (Skip closes as skipped), spec03:167-169 (Undo records decision `rejected`; concerns payments), spec03:267 (fixed-amount edit applies to cycles with no statement and no settled amount), 04 l.99 (Delete email data keeps a closed cycle marked `details_removed`), handoff l.986-1057 (S6 `act`).

**User vs statement [run]** (user amount simulated as `set_settled_amount basis user`): user then a newer, applicable statement (positive or zero) → user amount deleted. Statement then user → user wins on read; both stored. A reread of an already-applied statement that writes `expected` also **deletes** the user amount. A stale or amountless statement leaves it. Nothing recovers an overwritten earlier statement value: single slot per figure.

After any removal, the next statement compares with whatever dates remain (`statementDate`, assertion, `closedAsOf`); clearing a closure drops `closedAsOf` unless `unclose` turns it into a $0 assertion.

**Coverage:** grep for every assignment of the fields; `state`, `decide`, `kernel`, `app/types.ts`, spec03/04, handoff S6.

## M17: Sequences (run)

**Method:** script builds one bill (fixed; host owed $90), one open cycle due 10-15, one bound label-sourced, verified, fresh statement claim per email (`due`, `dateMeaning: statement`). For every permutation: for each email `decide()` → `applyChanges` on each proposal → next email; record changes; then feed each email a second time, and also each-twice-immediately; record `expected, minimumDue, statementDate, settledAmount, balance, closure, remaining, settled, basis, owed`. Scripts `/tmp/p2c14/src/zz/{h.ts,m17.test.ts}`; full output `/tmp/p2c14/m17.txt`. d1 = 09-20, d2 = 09-28. P, Q positive; N no amount; Z $0.00. **Questions asked: none** (statement sets); effects none. Processing each email twice *immediately* never changed a state. Changes emitted per order are in the output file; shape: first email `stmt, seen[, close]`; an ignored older one `[]`.

| Set | Orders end | Detail |
|---|---|---|
| 1 two dates, two positives (either direction) | **same** | newer amount and date; older second emits nothing |
| 2a same date, 100 vs 120 | **differ** (expected, remaining, owed) | last read wins; rereading the other flips it |
| 2b same date, equal | same | |
| 3 positive older, N newer (also N = generic $50) | **differ** | P,N: exp 100, date d2, rem 100 · N,P: no expected, date d2, rem 90 (host) |
| 3 positive newer; 3 same date | same | exp 100 |
| 4 positive d1, zero d2 | same | exp 0, closed `nothing_due`@d2 |
| 4 positive d2, zero d1 | **differ** (balance, basis; rem equal) | P,Z: exp 100, no balance, Z emits nothing · Z,P: exp 100 + balance 100@d2 |
| 4 same date | **differ** | P,Z: exp 0 closed, settled · Z,P: exp 100, balance 100@d1, open. Reread flips: P reopens (`clear_closure`+balance), Z closes again |
| 5 dated P + undated positive | same | dated wins |
| 5 dated P + undated zero; dated Q + undated zero | **differ** | dated first: undated emits nothing · undated first: closes undated, then the dated one lifts, balance = amount@date |
| 5 dated zero + undated positive | same | closed |
| 5 two undated | **differ** | last wins; no date; rereads flip |
| 6 minimum only in older | **differ** | older first: exp 120, min 25 retained · newer first: min absent |
| 6 minimum only in newer; higher in older | same | newer's |
| 6 same date, different minimums | **differ** | last wins for both |
| extra: newer statement with only a minimum 25 (no target) | same | replaces expected 100 with 25 (basis `statement`) |
| extra: $0 with minimum 25 | same | exp 0, min 25, closed |

**7 user amount 70** (three positions):
- {P@d1, Z@d2}: two end states; all closed/settled; the difference is whether `settledAmount` 70 survives (user last).
- {Z@d1, P@d2}: four: Z→user→P: balance 100@d2, rem 100, owed 100. Z→P→user: balance 100, settled 70, rem 100, **owed 70**. user→P→Z: exp 100, rem 100. P→user→Z and P→Z→user: rem 70.
- {P, Q}: two (120 or 70), by whether the user came after the newer.

**8 three statements** (dates 09-18/23/28):

| Dates (P,N,Z) | End states |
|---|---|
| Z newest (two assignments) | 1: closed |
| P18 N28 Z23 | 3: exp 100 rem 100 · closed `nothing_due`@23 · no expected, rem 90 |
| P23 N28 Z18 | 4: exp 100 · rem 90 host · balance 100@23 · closed@18, settled (order Z,N,P) |
| P28 N18 Z23; P28 N23 Z18 | 2: expected vs balance 100@28 |
| all same date | 2: closed/settled (P>N>Z, P>Z>N, N>P>Z) vs balance 100, open (N>Z>P, Z>P>N, Z>N>P); rereads flip |

**9 with a payment** (stored accepted, $100 "covering" or $40 "partial", dated 09-18 or 09-24; return email dated 10-02 permuted in all positions). Dates: "older/newer" refers to the positive statement's date relative to the other.

| Set | Orders | End states (remaining covering / partial) |
|---|---|---|
| P older, Z newer | 1 | closed |
| + return | 1 | exp 0, date 09-28, balance 0@09-28, rem 100 / 40, **owed 0** |
| P newer, Z older | 2 | P,Z: exp 100, rem 0 / 60 · Z,P: balance 100@28, rem 100 / 100 |
| + return | 2 | exp 100 rem 100 · balance 100@28 rem **200 / 140**, owed 100 |
| P,Z same date (20) | 2 | closed · balance 100@20: paid 09-18 rem 100; paid 09-24 rem 0 settled / 60 |
| + return, paid 09-18 | 3 | (P before Z) balance 0, rem 100 / 40, owed 0 · Z,P,R: balance 100, rem 200 / 140 · Z,R,P and R,Z,P: balance 0, exp 100, rem 100 / 40 |
| + return, paid 09-24 | 2 | closed, settled, rem 0 (all orders with P before Z) · balance 100, rem 100 |
| P older, N newer, paid 09-24 | 2 | P,N: rem 0 / 60 · N,P: no expected, rem 0 / 50 (host) |
| + return | 2 | exp 100 rem 100 · rem 90 (host) |
| P newer, N older | 1 | rem 0 / 60; + return rem 100 |
| P,N same date | 1 | rem 0 / 60; + return rem 100 |

Rereading the return after it was applied emits `R6.already_ended` (evidence only).

**Reach:** observed for these inputs only (one bill shape; no `cardTarget` except where stated). **Coverage:** all nine sets, every order.

## M18: Closures and their removal

| Closure | Fields | Producer | Dated? |
|---|---|---|---|
| nothing due (own statement) | `closedBy: nothing_due`, `closedAsOf?` | `decide:1019,1076` | when the statement is |
| settled per statement (later statement) | `settled_per_statement`, `closedAsOf` | `decide:1111` | always (undated asks instead) |
| skipped (user) | `skipped` | none in `src` | no date by design |
| details removed | `closedRedacted: true` | none in `src` | |

The kind is the only marker of who made it; `statementClosure` = the two statement kinds.

**Removal/replacement:** `clear_closure` (i) positive own statement over `nothing_due` only (`decide:1068-1069`); (ii) newer $0 that no longer covers, over an older statement closure (`:1028-1029`); (iii) past-due reopen, any `closedBy` (`:1124`); (iv) correction reopen via `unclose` (`:761-771`); (v) `statementClosureAsBalance` for coverage testing only, not persisted (`:486-489`); (vi) `set_closure` overwrites kind and date (`state:159-164`); (vii) move.

**Positive statement after a closure [run]:**

| Closure | earlier date | equal | later | undated |
|---|---|---|---|---|
| `nothing_due`@09-20 | ignored (stale) | lifted, balance = amount, open | same | stale |
| `nothing_due` undated | lifted, balance | lifted, balance | lifted | expected written, lifted, no balance (derived) |
| `settled_per_statement`@09-20 | ignored | expected written, **stays closed** | same | ignored |
| `settled_per_statement` undated | expected written, stays closed | | | |
| `skipped`, or redacted | expected written, stays closed | | | |

**Later payments:** a closed cycle is not `isOpen`, so receipts are assigned elsewhere when another open cycle exists (`owner:616-629`).

**A later failure [run]** (payment 09-24; return 09-26 or 10-02):

| Cycle | 09-26 | 10-02 |
|---|---|---|
| `skipped` | correct, stays closed | same |
| `nothing_due`@09-28 | correct, stays closed | reopen, balance 0@09-28, rem 100, owed 90 |
| balance 0@09-28, not closed | correct | reopen, rem 100 |
| `nothing_due` undated | reconcile card `date_unknown`, no change | same |
| redacted | correct, stays closed | same |

Closed vs $0 balance, by reader: `combineFacts` gives closed = owed 0/basis `closed` regardless of later failures until removed; $0 balance gives owed = expected ?? host and add-backs. `isClosed` treats a settled balance cycle as closed for rules (`decide:501-505`). `unclose` acts only on `closedBy`. `matchAmount` sees the assertion as statement-backed, a closure not.

**Coverage:** all change kinds touching `closedBy`; `decideStatements`, `reviewCycle18.test.ts` S-76.

## M19: Effects of a cycle change

A statement decision: `subject {kind:'claim', eventKey, observationId}` (`decide:606`), billId, occurrence, outcome `statement`, rule `R7.statement`, result `applied`, `templateDigest` when template, facts and context; `effects: []`; `cards: []` except `earlier_open` for earlier cycles (`decide:1105-1109`). This is the same whether only the figures change or balance and closure too.

| Trigger | Depends on | In `src` |
|---|---|---|
| hold release | `end_hold`: only from `zeroStatementChanges` when closing (`decide:1022,1025`) and only if a hold exists; past due and corrections have their own | field cleared (`state:175-181`); rescheduling not built |
| reminders | `planRevision` via finalizer | not built |
| card create | earlier-cycle test | `CardSpec` only |
| card refresh/retire/stale | finalizer; kernel permits only open→stale (`kernel:318-331`) | not built; **an open card on the cycle is left unchanged by the engine** |
| revisions | any non-bookkeeping `CycleState` field change → bill and occurrence; `applied` decision → occurrence; `statementSeen` → bill only (`effects.ts:110-140`, `CONTRACTS.md:143-147`) | built |
| activity / read log, monitoring | none for statements (monitoring kinds `payment_failed/reopened/corrected` only come from past due/corrections; `amount_changed` has no producer, `records:44`) | |
| undo | no statement undo operation; spec03:149 says Undo applies to a settled-per-statement closure | not built |

Settled ↔ unsettled with no payment event (e.g. lift of `nothing_due`, new $0 balance, expected raised): no effect, no card. `apply_statement` alone: only revisions. Consumers assuming a statement decision carries a certain change: none found; tests do assert particular lists.

**Coverage:** `decide:599-740, 1032-1135`, `effects.ts`, `kernel`.

## M20: Several facts in one pass

**Order:** input canonicalized (arrays of records and claims sorted; input order of `events` irrelevant, `canonical.ts:124-130`), units by kind rank (statement 0, past_due 1, failed/returned 2, cancelled 3, received 4, scheduled 5, credit 6; `claimOrder.ts:4-6`), then `eventIndex`, then effective date, kind, JSON (`decide:101-110`). The main loop takes the next kind per event (`:184-197`); late-appearing units run last (`:199-205`).

**State:** *selection* (owner) is resolved once per event against the state at that event's first evaluated unit (`:187-190`); *evaluation* reads the live state with all earlier units applied (`:175-182`). So earlier figures are visible to later units. `apply_statement`, then balance/closure are one unit.

**[run]** two statement events in one `decide` call: order is by `eventIndex`, not date. Different dates: swapping indexes gives the same final figures for 100@d1/120@d2; for 0@d1 + 100@d2, one indexing yields basis `balance` (100@d2) and the other basis `expected` (same remaining). Same date: index decides the amount (120 vs 100) and, with a zero, closed vs open with balance 100. Statement + receipt in one email: statement first, receipt auto reads the new expected. Statement + failure: statement first (rank), then the failure reads the written figures (derived).

**Bulk vs single:** a single `decide` with events indexed in arrival order behaves like sequential arrivals in that order for statements (derived from the loop); across kinds a batch is reordered by rank (all statements before all receipts), unlike single arrivals. Which `eventIndex` a bulk scan assigns is a caller's choice; no caller is in `src`. Statements for two cycles write separate records; the earlier-cycle loop of one can touch the other, and the `olderThanBalance` guard reads whatever earlier units wrote (derived).

**Coverage:** `decide:168-211`, `canonical.ts`, `claimOrder.ts`.

## M21: Governing text and pinned behavior

**Specs** (top authority for behavior):
- spec03:21 "Arrival order never decides what happened to the money."
- spec03:39 decision order; a statement sets expected before the scheduled claim is read.
- spec03:54,63 unverified/ambiguous ignored; verified statement opens window; label/locator amount sets expected; explicit $0.00 from such a locator closes as nothing due; $0.00 past due may settle earlier cycles. Stale stamp: window only (:75).
- spec03:108 expected = verified statement amount; a settled amount replaces it; "only a later verified statement or a user correction can" change it.
- spec03:109,112 partial and card minimum ("comparison uses the statement's minimum-due amount"); :140 window opens at statement date; :149-150 later statement settles; Skip.
- spec03:160-161 past due; "A newer statement replaces the assertion"; unreadable dates → Ask.
- spec03:167-169 Undo; :267 fixed-amount edit.
- 02:196 $0.00 masks a failed/past-due phrase; 02:201, 237-239 field meaning; card expected is the tracked one.
- 01-Experience.md:52, 98-99, 123.
- 04 l.99 Delete email data; l.191-200 the CycleState list, which has **no** `expected`, `minimumDue`, `statementDate`, `closedAsOf`, and lists only `settled_per_statement` for `closedBy` (the built record has more; handoff l.209 similar).
- 05: CYC-02/03/18/21/29/30/37/41, EXT-18/19, ROLE-08, SEQ-13/22, MN-01/04/40.
- spec07:196-211 view `expected`, `balanceAsOf`, `closed`; :308 card target; :374-383 combine steps (4 expected, 5 balance; "A statement balance" then payments).

**Rulings / design:** D-014 (proposed rule): a dated $0.00 closes only if nothing is owed as of its date, else records a $0 balance (implemented, `decide:1016-1030`). D-016 (proposed rule, completes D-014): bounds what a $0 balance owes by the cycle's amount; the cycle's statement amount is the newest positive one, same date the larger; a late $0 changes no newer balance (**not implemented** at this revision). Notes: l.320-324 expected and minimum; l.331-333; l.445 statement date; A16, A20, A25 (1), A26 (4), A27, A28 (1,3), A30 (1).

**Silent:** same-date statements with different amounts (only D-016); corrected statements as such; undated statement beside undated; a minimum absent from a newer statement; whether a statement with no amount should advance the date that older figures are attributed to (searched "same day", "corrected statement", "minimum" in 01-05).

**Differences:** spec03:63 closes on explicit $0.00 unconditionally vs D-014; 03:21 vs the order-dependent results of M17; notes l.322 vs code on the minimum; D-016 vs code.

**Tests** (`src/engine/__tests__/`; all passed):

| Test | Sequence → asserted |
|---|---|
| `decideStatements.test.ts` S-12 (l.16-86) | qualifying statement closes/opens; generic only opens window; stale stamp |
| S-14, S-15, S-28, S-32 (l.88-325) | ownership; past due before/after a payment: ignore vs reopen with balance and `payment_reopened` |
| S-36 (l.327-362) | card target picks expected; minimum 35.00 kept |
| `decideOutcomes.test.ts` S-13, S-20 | statement outcomes |
| `combined.test.ts` S-40 (l.45-75), S-42 (l.134-175) | balance arithmetic; same statement again unchanged; newer replaces ($15) |
| S-51 (l.421-446), S-66 (l.906-1007) | expected arm; settled amount wins; closures; redacted |
| `matching.test.ts` S-61 (l.172-287) | amount matching against statement-backed/range |
| `displace.test.ts` S-62/63/64 (l.82-267) | moves carry expected |
| `reviewCycle11.test.ts:21-40` | older $0 never closes; older lower amount leaves newer owed |
| `reviewCycle12.test.ts:76-87` | undated statement never closes or replaces a dated amount |
| `reviewCycle13.test.ts:48-92` | older $0 past due/own zero vs newer past due, both orders equal; lone date or minimum moves |
| `reviewCycle14.test.ts:42-55` | newer positive lifts older nothing-due, either order |
| `reviewCycle14.test.ts:100-116` | minimum-only statement never makes paying the minimum pay a `statement_balance` card |
| `reviewCycle18.test.ts:2052-2150` S-75 | replacement balances in both orders; E repeat of reopened zero; F positive same-date lifts nothing-due; G older/amountless preserves; H metadata updates |
| `:2151-2250` S-76 earlier-cycle zero; `:2255-2335` own-cycle zero | both orders; `:2307` pins that a **sent-date** return **is** order dependent |
| `:3450-3485` S-79 | pins known differences |
| Other: `decideCombined`, `decideCorrections`, `reviewCycle1-7, 10, 15-17` | statement/closure/reopen cases |

**Not pinned** (by search of the titles and figures above; not an exhaustive reading of all 1432 tests): same-date differing positive amounts; positive then same-date zero in both orders; positive vs amountless in the older-first order.

**Coverage:** spec 00-07 by grep, D-014, D-016, notes, test files listed.

---

## Partial or unresolved points

- **M03 date fallbacks:** the parser that sets `effectiveDate`/`dateMeaning` is not in `src/`. Settled by the parser contract or implementation (FEAT-002/S-later).
- **M09, M12, M19:** S6 writer, finalizer, app layer, reminders and UI are not built; only their documented obligations are reported.
- **M11/M21 test pins:** test lists are by search and targeted reading, not every test.
- **M10:** device contents cannot be known from repositories.
