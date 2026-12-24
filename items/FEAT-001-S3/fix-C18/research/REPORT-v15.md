# How one email's receipts and returns for one bill are related, ordered and shown: research report (MISSIONS-v15)

## Reading this report

**Revision read.** `/home/claude/ep-cur` at `f982b898c2077fac6a09f3163da507efb5014435` (detached, clean). M05 also compares `/home/claude/ep-src` (`baa5d7c9a2d4`). Design and spec files were read for what is specified only.

**Paths.** Unless a path is given, a file name is under `src/engine/` (tests under `src/engine/__tests__/`).

**Claim markers.** *observed* = ran it on a disposable copy under `/tmp`. *enumerated* = every site or branch listed from a search or a full read. *derived* = follows from the code read, not run. *excluded* = searched for and absent. *unresolved* = not settled.

**Three kinds of claim.**
- *Built:* the engine functions described here.
- *Specified only:* extraction of claims from mail, card answering, the public card and monitoring reads.
- *Available:* none of this to any BillTap user (`context/CONTRACTS.md:7`, "nothing is **available** to a BillTap user until the owner's Phase 2").

**Checks on a disposable copy.** `npm ci --ignore-scripts` succeeded. `npx jest`: 35 suites, 1313 tests passed. `npm run typecheck`: passed. All probe tests passed. The probe harness (`/tmp/r205/app/src/zz_probe/`) calls `decide()` (`decide.ts:168`), folds proposal changes with `applyChanges` (`state.ts:50`) and reads balances with `combinedOf` (`combine.ts`). Registered roots were not modified.

**Shared setup used in every executed example.** Bill with cycle Oct (due Oct 15) and cycle Nov (due Nov 15), Nov statement dated Oct 20 with an expected amount. One email from the bill's current sender binding, every claim in its own event (`eventIndex` = position), USD label-read amounts, plain text agreeing.
- T = a $100 return (`kind: 'returned'`, `dateMeaning: 'payment'`, amount meaning `paid`), dated D, no number.
- R1 = a $100 `paid` receipt dated Oct 10. R2 = a second receipt dated Oct 10 unless varied.

**Settings that make the engine act on a claim automatically** (used unless stated): mail in inbox; verdict `verified_accepted`; current binding; `probation` false; `autoLevel` `'auto'`; `demotedCyclesLeft` 0; `rangeIsWholeBill` false; freshness fresh; `now` 2026-10-26. The engine's own "acted on" test is `decide.ts:232-235`: inbox, verified accepted, and (receipt, or binding not on probation). `owner.ts:90-103` adds: single owner, not an earlier sender, and the claim alone fits no recorded payment (`link === 'none'` or `unrecorded`). `autoLevel` is not part of that test. It only affects whether a receipt records or asks (M11, "other settings").

---

## The pipeline, in order (referenced by all missions)

1. `refuseMalformed` (`decide.ts:130-165`): two claims of one kind in one interpretation throw `repeated_key`; two events with one index throw `repeated_event_index`. No schema validation of claims happens in `decide`.
2. `canonicalInput` (`decide.ts:171`; `canonical.ts:56-79`): amounts sorted by meaning (ties by canonical JSON text), events by index.
3. A provisional unit list is built from owners resolved against the starting state (`decide.ts:175-179`) and sorted by `compareUnits` (`decide.ts:101-111`): **kind rank, event index, effective date, kind, canonical JSON of the claim**. Ranks (`claimOrder.ts`): statement 0, past_due 1, failed 2, returned 2, cancelled 3, **received 4**, scheduled 5, credit 6.
4. Each event's owner is resolved again when the event is first reached, against the state then (`decide.ts:190-196`). A non-primary claim of an event is re-resolved at its own turn (`refineUnit`, `decide.ts:573-586`).
5. `decideUnit` (`decide.ts:589-614`): facts, first matching row of `OUTCOME_RULES` (`rules.ts:53-208`, `216-219`), proposal (`decide.ts:694-747`).
6. `applyChanges` folds that proposal's changes into the in-memory state before the next unit (`decide.ts:188`).

---

## M01 (B): the receipt claim and the return/failure claim as decision input

### Shape
One `Claim` schema serves both (`records/records.ts:100-111`). The engine reads the subset `ClaimView` (`types.ts:39-42`).

| Field | Optional? | Meaning / use |
|---|---|---|
| `id`, `observationId`, `eventKey`, `interpretation` | required (stored record) | identity; not in `ClaimView` |
| `eventIndex` | required int | which payment event of the email; in the engine it is on `EngineEvent` (`types.ts:44-50`) |
| `kind` | required | `scheduled, received, failed, returned, cancelled, past_due, credit, statement` |
| `amounts[]` | required, may be `[]` | each: `amountCents` **optional** safe integer; `currency` `usd`\|`unsupported`; `meaning` `paid, due, statement_balance, minimum_due, balance, past_due, scheduled, credit`; `source` `locator, template, generic`; `locatorId?`, `templateDigest?`. There is no "returned" meaning |
| `effectiveDate` | required civil date | |
| `dateMeaning` | required | `payment, scheduled, statement, due, sent` |
| `identifiers[]` | required, may be `[]` | `{value, meaning: biller_account\|funding\|processor_customer\|unknown}`; used for owner choice |
| `confirmationNumber` | optional string | exact-string matching |
| `scheduleId` | optional string | |
| `plainTextAgrees` | required bool | |
| `attemptId` | optional | |

**Verification verdict** is not on the claim. It is on `Observation.verdict` (`records/records.ts:96`; `VerdictSchema` at `:52`), one per email.

### Representable states (observed: codec decode, then engine run)

| State | Codec (`decode('Claim')`) | Engine reading (empty Oct owing $100, receipt) |
|---|---|---|
| no amounts `[]` | accepted | paid absent → Ask, no amount |
| amount entry without `amountCents` | accepted | paid absent |
| `amountCents: null` | refused `wrong_type` | n/a |
| `1.5` / `'1'` | refused `bad_value` / `wrong_type` | n/a |
| zero paid | accepted | `R9.ask` partial, amount $0 |
| negative paid | accepted | `R9.ask` partial, amount $-100 |
| zero due only | accepted | ask, amount $0 |
| `currency: 'unsupported'` | accepted | unusable (`relate.ts:176`): paid absent, `no_basis`, card without amount |
| two `paid` amounts ($100, $50) | accepted | $100 chosen for either supply order: first in canonical JSON order (`relate.ts:183-189`, `canonical.ts:56-62`), not numeric order |
| number absent | accepted | number route skipped |
| number `null` | refused `wrong_type` | n/a |
| number `''` | accepted | treated as a number: `''` = stored `''` → same payment; `''` vs stored `C1` → differs |
| `'c1'` or `' C1'` vs `C1` | accepted | differ (no trim, no case folding) |
| `effectiveDate` `2026-02-30`; missing date or `dateMeaning`; extra `verdict` field | refused | n/a |

Range (zero, negative) is not validated by the schema (`records/schema.ts:51-55`). The store kernel decodes records it reads (`store/kernel.ts:146,152,271`); `decide()` does not call the codec.

### Every rule comparing two amounts or two numbers (enumerated)
All amounts compare as exact integer cents. A missing amount never equals anything (each site tests `!== undefined` or compares `undefined` to a number).

| Helper / site | Rule | Callers |
|---|---|---|
| `amountOf` (`relate.ts:183-189`) | first usable amount of the preferred meanings | owner, decide, relate |
| `claimAmount` (`relate.ts:216-230`) | receipt → `paid` only; failed/returned/cancelled → `paid`, else `scheduled`, else the single usable amount if exactly one | `owner.ts:315,330,511,672`; `displayAmount` |
| `displayAmount` (`relate.ts:233-235`) | receipt with no paid shows the first usable amount of any meaning | cards |
| `conflictingNumber` (`relate.ts:155`) | both numbers set and `!==` | `samePaymentAsAttempt` (`relate.ts:167`), `owner.ts:487, 624, 686` |
| `samePaymentAsAttempt` (`relate.ts:161-174`) | equal cents, no conflicting number, date window | `owner.ts:491` |
| `matchAmount` (`relate.ts:238-260`) | receipt paid against cycle remaining | `decide.ts:348, 842` |
| `namesReceived` (`owner.ts:326-334`) | both numbers → number equality only; else `claimAmount(return) === paid` and watched | `owner.ts:735` |
| `namesScheduled` (`owner.ts:310-318`) | scheduleId, else number, else amount and same date | `owner.ts:735`, `decide.ts:360` |
| number filters `===` | stored attempt / claim number | `owner.ts:474, 510, 602, 665, 750` |
| `heldPayment` | entry equal amount within 5 days | `owner.ts:389` |
| entry equality | | `owner.ts:534, 634, 704, 768`; `combine.ts:226` |

`missing` number: in `namesReceived` a missing number on either side falls to the amount rule. In the reported-failure tie (`owner.ts:509-514`) amount is used unless **both** carry numbers.

### Receipt shapes and what shows support
| Shape | Support |
|---|---|
| paid, with or without due | many tests; fixture builders in `fixturesA.ts` |
| due only, no paid | `reviewCycle18.test.ts:634-640` (C18-3l), `:1401`, `:1685`; `reviewCycle1.test.ts:47-49` (due only with number) |
| no amount at all | **no claim-level engine test found**. Representable (codec, probe). `reviewCycle18.test.ts:2496` uses `amounts: []` on a correction. `outcomeTable.test.ts` enumerates `paid=false` at facts level. Spec 02:239 says several unlabeled candidates yield no amount; 05:149 (EXT-05) |

**Producers:** no extractor or parser is in `src` (*excluded*: searches below; `ports/feat002.ts` has `MailConnector`, `SignatureVerifier`, `DirectorySource` only). Which shapes real extraction can produce is **unresolved**: it is specified, not built.

**Tests:** `records/__tests__/codec.test.ts` (schema), tests above.
**Disconfirming checks:** looked for a validator of amounts or numbers on the `decide` path: only `refuseMalformed` (keys and indexes).
**Surprised by:** empty-string numbers match each other; zero and negative paid amounts reach a card; two `paid` amounts are resolved by text order of the canonical JSON.
**Coverage:** `src/records/{records,codec,schema}.ts`, `src/engine/{types,relate,canonical,owner,decide}.ts`, `src/ports/feat002.ts`, `src/store/kernel.ts` (decode sites); greps over non-test `src` for `eventIndex:`, `confirmationNumber:`, `'Claim'`, `decode(`; specs 02, 05.

---

## M02 (H): grouping, ordering and visibility

### Phases (built)
The pipeline above, `decide.ts:168-208`. Grouping is per event, not per bill: an event resolves to one owner (`owner.ts:164-174`), and its claims become units `eventIndex:kind` (`decide.ts:82-94`). If several open cycles could own it, or the event resolves to several or no candidates, it is **one** `eventIndex:owner` unit (M06). Units from all events are sorted together by `compareUnits`; bill plays no part in the key.

So across events: all failed/returned first (by event index), then cancelled, then **all receipts in event-index order**, whatever their dates. Effective date orders claims only within the same rank and index.

### State each decision reads and writes
| Read | From | Includes |
|---|---|---|
| stored attempts, allocations, overlays, pending, cycles, host | `EngineState` (`types.ts:53-71`; `decide.ts:70-76`) | changes of earlier units of this call |
| the event's own claims | `cand.claims` | decided or not |
| other events' claims for the same bill | `cand.emailClaims` (`owner.ts:122-126`) | decided or not |
| which of those the engine acts on | `cand.acted` (`owner.ts:129`, `90-103`) | recomputed at each `resolveEvent` against current state |
| failures from earlier emails | `state.reportedFailures` | failures only; no receipts |

Cards, decisions and effects of earlier units are never read (they are not in `EngineState`).

### How changes become visible, and atomicity
`applyChanges` (`state.ts:50-227`) returns a new state after each proposal; later units see it, earlier proposals are never revised (`decide.ts:185-188`). `create_attempt` gets a provisional id (`state.ts:86-97`). `decide` is pure and returns a list; it commits nothing. A transactional commit of that list is **not built** (no module `openEmailStore` or finalizer; `store/memory.ts:2` is a comment; `store/kernel.ts:313-342` is a hook).

### Reprocessing the same email
The engine has no duplicate check (*excluded*). "Repeated ingest → ignored `duplicate`" is specified (`08_HANDOFF.md:652`), not built. Running the same input again on the state the first pass produced (*observed*):

| First pass | Second pass |
|---|---|
| single $100 receipt: `R9.auto` | `R9.same_payment` attach to it |
| T(D=26) + R1: `R6.open.alert` (Nov), `R9.auto` | T: `R6.open.alert` again; R1: `R9.same_payment` |
| owes $50, T, R2 $50 #C1, R1 $100 #C1: `R6.same_email` (occ Oct), `R9.auto`, `another_payment_email` | T: `R6.same_email` but **occurrence now Nov**; R2: `same_payment`; R1: `another_payment_email` again |

### Executed pairs (observed; $100 cycle; "a<b" = first listed has the lower index)
| Pair | a<b | b<a |
|---|---|---|
| 100 + 100 | `R9.auto`, then `R9.same_payment` | same |
| 100#C1 + 100#C2 | #C1 recorded; #C2 → `another_payment_email` | #C2 recorded; #C1 asks. **Stored number depends on index order** |
| 100 + 50 | 100 recorded; 50 → `another_payment_email` $50 | 50 → partial card $50 first, then 100 recorded |
| 50 + 50 | two partial cards, nothing recorded | same |
| 100 (Oct 10) + 100 (Oct 12) | attempt dated Oct 10 | attempt dated **Oct 12** |
| 100 + due-only 100 | recorded; due-only → `another_payment_email` $100 | due-only → `ask[record,whole_bill,record_partial,reject]` first, then 100 recorded |
| return + receipt (both orders) | identical: the return is decided first (M11 case 1, M06) | |
| failure + receipt (both orders) | identical, same results as return | |

**Tests:** `reviewCycle18.test.ts:585` (C18-3i), `:596` (3m), `:604` (3j), `:998-1010` (S-70 ordered receipt events), `:1049-1064` (M3); `decideCorrections.test.ts:373` (S-35).
**Disconfirming checks:** looked for any path where a receipt is decided before a same-email return of one bill: compare-rank forbids it for separate units; the only exception is the single `:owner` unit (the receipt then has no decision at all).
**Surprised by:** `R6.same_email`'s occurrence changes on reprocessing; a correction reads receipts not yet decided.
**Coverage:** `decide.ts`, `claimOrder.ts`, `canonical.ts`, `owner.ts`, `state.ts`, `types.ts`, `replay.ts`, `store/{kernel,memory}.ts`; grep for `createEmailPayments`, `openEmailStore`, finalizer; `08_HANDOFF.md`.

---

## M03 (J): every site that reads sibling claims of the same email

### Sites (enumerated: full read of `owner.ts`, `decide.ts`, `replay.ts`; grep for `claims`, `emailClaims`)
| # | Site | Inclusion test | Selects |
|---|---|---|---|
| 1 | `decide.ts:82-94` `unitsOf` | all claims of the owning candidate | units; `:owner` keeps one kind by precedence (`owner.ts:79-81`: failed, returned, cancelled, past_due, received, scheduled, statement, credit) |
| 2 | `decide.ts:138` | same kind within one interpretation | refusal |
| 3 | `decide.ts:274-279` | claims of all candidates (several) | `agrees` = every `plainTextAgrees` |
| 4 | `decide.ts:282-286` | none-owner case | same |
| 5 | `decide.ts:317` | any claim of the unit's kind across interpretations has a `paid` amount (only when no claim chosen) | receipt `paid` flag |
| 6 | `decide.ts:359-360` | cancelled siblings plus reported failures that `namesScheduled` | scheduled claim's `cancelled` fact |
| 7 | `decide.ts:581` | `claim === primaryClaim` (lowest rank, `owner.ts:141-143`) | whether to re-resolve |
| 8 | `decide.ts:783-789` `shownClaim` | the event's claims | claim shown on a several-owner card |
| 9 | `decide.ts:1155-1157` | other events related by binding, kept whole | recorded decision inputs |
| 10 | `owner.ts:97` `actedOn` | every claim of each single-owner, current-sender event, with `acts(view, kind)`, and alone `link none` or `unrecorded` | the `acted` set |
| 11 | `owner.ts:109-110` | identifiers of the event's **own** claims | biller suffix for owner choice |
| 12 | `owner.ts:122-126` | claims of **other** events for bindings of the same bill | `emailClaims` |
| 13 | `owner.ts:189,194` | primary claim; past_due fallback | which claim resolves the event |
| 14 | `owner.ts:342-347` `reportedFailuresOf` | own + email claims of kind failed/returned/cancelled, plus stored failures | receipt: failed tie |
| 15 | `owner.ts:733-735` | a `scheduled` sibling that `namesScheduled`, or a `received` sibling that `namesReceived` | correction: `link = 'same_email'` |
| 16 | `replay.ts:35,50` | the recorded context's events | replay |

No site compares or pairs two receipts with each other (*excluded*). One receipt affects another only through state after `applyChanges`.

### What each site does with a sibling receipt
Sites 10, 12, 15 are the ones where its fields matter.

**Site 15 `namesReceived`** (test: both numbers → equality; else paid equals the return's amount and Oct 10 is within the watch). *Observed* for T = $100:

| Receipt | T without number | T with #C1 |
|---|---|---|
| paid $100, no number | named | named |
| paid $100, #C1 | named | named |
| paid $100, #C2 | named | **not** |
| paid $50, no number or #C2 | not | not |
| paid $50, #C1 | not | **named** |
| due only, or no amount, no number or #C2 | not | not |
| due only, or no amount, #C1 | not | **named** |

Whether the number equals another receipt's is irrelevant here: each receipt is tested alone, and any one naming receipt is enough (`.some`). Dates and the `later` (acted) flag only change the window (M05). The test does not require the receipt to be verified or acted on: an unacted receipt still counts, with the shorter end.

**Site 10** for a receipt: in `actedOn` it is `acted` when its own resolution is `unrecorded` (the placement path, `owner.ts:557-569`). A receipt tied to a recorded payment is not.

**Site 14 versus site 15 do not agree:**

| | `namesReceived` (return reads receipt) | reported-failure tie (receipt reads return), `owner.ts:509-514` |
|---|---|---|
| numbers both set | equality only | equal → tie; unequal → no tie |
| one number missing | amount + watch | amount + (watch, or receipt 1-5 days after the failure) |
| equal number, different amount | names | ties |
| receipt without paid, number equal | names | ties |
| priority | only when no stored attempt or entry matched | after the number route and live amount ties over stored attempts (`owner.ts:473-504`) |
| date direction | receipt on or before the return | before or after |

**Tests:** `reviewCycle18.test.ts:1750` (F2), `:3767-3858` (S-80 y), `:4113-4210` (S-81 4, 6-10); `reviewCycle1.test.ts:125`.
**Disconfirming checks:** searched for a sibling-existence test that looks at whether a sibling was already decided or what it produced: none; only `acted` and state changes.
**Surprised by:** a $50 or amountless receipt with the return's number makes the return "about this same email".
**Coverage:** `src/engine/{owner,decide,replay,rules,relate}.ts`; greps `emailClaims|\.claims|namesReceived|reportedFailures|primaryClaim`.

---

## M04 (A): the return claim and the failure claim, start to result

### Start to facts
`refuseMalformed` → canonical → owner: `candidatesOf` (`owner.ts:106-134`: active or broken binding, suffix) → `resolveCorrection` (`owner.ts:659-744`) → `correctionFacts` (`decide.ts:502-525`).

`resolveCorrection` branches, in order:

| Step | Line | Condition | Result |
|---|---|---|---|
| a | 660-663 | pool = bill's attempts not withdrawn; earlier sender: own revision and D ≤ watch end | |
| b | 664-669 | number or scheduleId equals the claim's (live preferred over failed/cancelled) | `linked` |
| c | 671-691 | none: equal amount, no conflicting number. Gone-out payments: date ≤ D ≤ correction end. Never-gone-out (scheduled): date ≥ D−35 and ≤ D (returned) or ≤ D+35 (failed) | `linked` |
| d | 694-695 | cancelled only | scheduled preferred |
| e | 698-708 | none by id, not earlier sender: user entries of equal amount, watched, not already paired | `entries` |
| f | 710-720 | exactly one link | `link: 'one'` |
| g | 721-730 | more than one | `link: 'several'` |
| h | 731 | earlier sender | null |
| i | 732-740 | a same-email scheduled claim `namesScheduled` or received claim `namesReceived` (`later` = both acted) | `link: 'same_email'`, on the new-payment cycle else home cycle; no attempt ids |
| j | 741-743 | otherwise | `link: 'none'`, home cycle |

What is read about receipts: **same email:** only step i, on claim fields and `acted`; not on whether or how the receipt was decided. **Earlier emails:** nothing; `EngineState` holds no receipts. An earlier receipt is visible only through what it wrote (an attempt from `R9.auto` or confirmation; an overlay from `R9.user_payment`). An earlier receipt that only asked leaves no trace (*derived* from `types.ts:53-71`). **Recorded payments:** steps a-g, which take precedence over step i.

### Every rule row a return or failure can reach, in tested order (`rules.ts`)
| Rule | Condition | Outcome; output | User told? |
|---|---|---|---|
| R1.trash / R1.copy / R1.set_aside `:53-55` | mail location | ignore | nothing |
| R2.spam `:58-60` | spam and not a trusted correction | ignore (a trusted one goes on) | nothing |
| R3.duplicated_header `:62` | | ignore | nothing |
| R4.unbound, R4.other `:64-65` | | ignore | nothing |
| R5.review `:76-79` | owner ≠ none and (untrusted or probation) | card `failure_unverified[didnt_go_through, did_pay]`, `verified:false` + effect `payment_needs_review`/medium (`decide.ts:736-743`); no change | card, effect |
| R6.no_owner `:81` | | ignore | nothing |
| R6.several `:82-89` | owner several, or link several | card `which_payment_failed[didnt_go_through, reject]` + `payment_needs_review`/medium (`decide.ts:728-735`) | card, effect |
| **R6.same_email** `:90-93` | link same_email | ignore `about_same_email`; no change, card or effect (`decide.ts:707-711`) | **nothing** |
| R6.already_ended `:94-97` | link one, target ended | ignore; `attach_evidence` if verified (`decide.ts:708-709`) | nothing |
| R6.date_unknown `:101-103` | link one, date can't be placed | reconcile: card + effect as R6.several | card, effect |
| R6.failed.reopen `:104-107` | link one, closed, uncovered | changes (status/overlay, reversal, unclose, end hold) + `payment_reopened`/high (`decide.ts:1126-1134`) | effect only |
| R6.failed.correct `:108-111` | link one, closed, covered | changes + `payment_corrected`/medium | effect only |
| R6.failed.reconcile `:112-115` | link none, closed | reconcile card + effect | card, effect |
| R6.past_due.*, R6.cancelled.* `:117-138` | other kinds | not reachable by a return/failure | |
| **R6.open.alert** `:139-145` | cycle open (any remaining link: one or none) | linked changes if link one, end hold, effect `payment_failed`/high; **no card, no amount, no date** | effect only |
| R6.not_contradicted `:146` | default for correction kinds | ignore | nothing |

`namesReceived` has two outputs only, through step i. When false with no stored match, the claim gets `link none`: open cycle → `R6.open.alert`; closed cycle → `R6.failed.reconcile`.

A **failure** differs from a return only at step c (never-gone-out bound D+35 instead of D). Rules and outputs are identical (*observed*: every D=24/25 result in M11 is textually the same for both kinds).

"Told" through an effect means a `MonitoringEvent` shape; the public read is declared, not built (M10).

**Tests:** `decideCorrections.test.ts` (describe blocks at `:33,56,81,136,160,201,223,251,299,342,372`), `outcomeTable.test.ts` (row order; `:73`), `reviewCycle18.test.ts:1759, 1777, 2564-2580`.
**Disconfirming checks:** probation or unsigned with a naming receipt: `R5.review` wins over `same_email` (*observed*), so the pair is not silent then.
**Surprised by:** `R6.same_email` emits nothing at all, and `R6.open.alert` carries no amount or date.
**Coverage:** `src/engine/{owner,rules,decide,relate,types}.ts`; correction tests named.

---

## M05 (C): date windows between a receipt and a later return, failure or correction

### Constants and definitions (`relate.ts`)
- `watchEndsFor` (`:114-118`): no next occurrence → mark+35. Else `boundedWatchEnd(mark, windowOpens(next))`.
- `boundedWatchEnd` (`:127-131`): later of (mark+14, opening), capped at mark+35.
- `correctionWatchEnd` (`:136-142`): max of the ordinary end and `boundedWatchEnd(mark, provisionalOpening(next))`.
- `provisionalOpening` (`:67-70`): monthly: due−21; otherwise `round(0.7 × cycleDays)` before due.
- `windowOpens` (`:80-96`): statement date else provisional, or the day after the latest counted payment of a settled previous cycle if later.
- `correctionEndFor(claim, later)` (`:149-152`): the correction end only if `later` **and** kind failed or returned **and** `dateMeaning === 'payment'`; otherwise ordinary.

So the end depends on claim kind, date meaning, the acted flag, and the next cycle's statement/due date and settlement.

### Every window (enumerated)
| # | Relation | Start | End (inclusive) | Who |
|---|---|---|---|---|
| 1 | correction names a same-email receipt | receipt date ≤ D | `correctionEndFor(correction, both acted)` | `owner.ts:362-365` via `:333`, `:735` |
| 2 | correction ties a gone-out stored payment | payment date ≤ D | `correctionEndFor(claim, not earlier sender)` | `owner.ts:677-687` |
| 3 | correction ties a never-gone-out payment | date ≥ D−35 | ≤ D (returned) or D+35 (failed/cancelled) | `owner.ts:673, 689-690` |
| 4 | correction ties a user entry | as 2 | as 2 | `owner.ts:704` |
| 5 | earlier sender's pool | none | D ≤ `watchEnds` | `owner.ts:662` |
| 6 | receipt ties a reported failure by amount | either receipt ≤ D (window 1, with that claim's acted flag), or D < receipt | first form: D ≤ correction/ordinary end; second: receipt ≤ D+5 | `owner.ts:513-514` |
| 7 | receipt ties a stored failed/cancelled attempt by amount | \|payment − receipt\| ≤ 5 days | before/after split: receipt ≤ `endedOn` | `owner.ts:487-489, 452-453` |
| 8 | number route | **no date window** | | `owner.ts:473-485` |
| 9 | receipt ties a user entry | ±5 days | | `owner.ts:534` |
| 10 | receipt ↔ live attempt | −2..+5 banking days (scheduled/assumed) or ±5 days (accepted) | | `relate.ts:161-174` |
| 11 | credit ties payment / entry | paid ≤ D | `watchEnds` / `watchEndsFor` | `owner.ts:752, 768` |
| 12 | `namesScheduled` without ids | exact same date | | `owner.ts:317` |
| 13 | receipt home cycle | `windowOpens` ≤ date | due+5 | `owner.ts:251` |

### Shared setup, R1 (Oct 10, cycle Oct)
Ordinary end = **Oct 24** (later of Oct 24 and the Nov statement Oct 20, cap Nov 14). Correction end = **Oct 25** (Nov provisional opening Nov 15 − 21).

*Observed*, T with R1 only ("same" = `R6.same_email` + R1 `R9.kept_as_evidence`, nothing recorded; "alert" = `R6.open.alert` on **Nov** `payment_failed`/high + R1 `R9.auto` records $100 on Oct):

| D / variant | 23 | 24 | 25 | 26 |
|---|---|---|---|---|
| returned or failed, `payment`, no numbers | same | same | **same** | alert |
| returned, `dateMeaning: 'sent'` | same | same | alert | alert |
| cancelled | same | same | alert | alert |
| returned, probation | review+kept | review+kept | review on Nov + R1 auto | review on Nov + R1 auto |
| returned, no Nov statement | same | same | same | alert |
| returned, both numbered C1 | same | same | same | same |

Also observed: D=Oct 9 → alert on Oct + R1 `failed_after` → `receipt_after_return` card; D=Oct 10, 11 → same. A $50 return with R1 $100 → alert on Nov + R1 auto.

### At `baa5d7c` (`/home/claude/ep-src`)
- `namesReceived` (`owner.ts:293-301`) calls `watchedAt` (`:329-332`) which uses `watchEndsFor` only.
- `reportedFailuresOf` (`:308-314`) returns claims without an acted flag; reported tie `:476-479`.
- `resolveCorrection` endpoint (`:642-645`): correction end if not earlier sender, failed/returned and `dateMeaning === 'payment'`.
- `correctionWatchEnd` (`relate.ts:135-146`) also takes the day after each counted payment of the cycle as a candidate opening.
- There is no `actedOn` or `unrecorded`.
- *Observed difference* for this table: returned and failed at D=25 only: base gives **alert** (Nov) + R1 auto; current gives same + kept.

**Tests pinning boundaries:** `reviewCycle18.test.ts:3868-3883` rows run at `:3884-3895` (z-24/25/26, z-failed-25/26, z-sent-24/25, z-cancel-24/25, z-nostmt-25/26, z-oct1, z-num-1120, z-dec-14/15, z-nonext-14/15); `:3897-3905` (z-before-05); `:2392` onward and `:2418-2426` (S-77 end values); `:3575, 3659, 3783-3784`.
**Disconfirming checks:** R1 dated on the return's own date is inside the window; a number match removes the date limit on both sides.
**Surprised by:** an alert at D=25/26 lands on November while the receipt records October.
**Coverage:** `relate.ts`, `owner.ts` at both revisions; grep for `watchEnds|watchEndsFor|correctionWatchEnd|correctionEndFor|watchedAt|windowOpens|provisionalOpening`; tests named.

---

## M06 (A): deciding the receipt when the same email carries a return or failure

### Order
1. Returns and failures (rank 2) and cancellations (rank 3) are decided **before** receipts (rank 4), whatever the index (`decide.ts:101-111`).
2. The receipt's owner is resolved when its event is first reached (`decide.ts:193`), so it sees the return's changes. If both claims are in one interpretation, the receipt is re-resolved at its turn (`decide.ts:581-585`).
3. Exception (*derived* from `decide.ts:82-94`, `owner.ts:164-174`): when **one event** holds both and that event resolves to several candidates or none, there is one `eventIndex:owner` unit of the failed/returned kind and **the receipt gets no decision**. Not reached by the shared setup (one bill).

### States a receipt can be read as (`facts.ts:22-25`, `owner.ts:420-570`)
| State | Produced by |
|---|---|
| `same_payment` / `confirms_scheduled` | one live attempt by number with equal amount (`:476-478`) or amount/date (`:491-498`) |
| `other_accepted` | number with unequal amount, several matches, withdrawn, later cycle, cycle already holds a payment |
| `failed_on_or_before` / `failed_after` | ended numbered attempt (`:481-483`); ended attempt near by amount or a reported failure (`:509-519`); ended user entry (`:546-550`) |
| `user_payment_same` / `user_payment_differs` | user entries |
| `new` | placement |

`unrecorded` is a separate flag, not a relation: set at placement (`:562-565`), kept when `heldPayment` overrides the relation (`:568-569`). Its only reader is `actedOn` (`:100`), which makes the receipt `acted`; that sets `later` in `namesReceived` (`:735`) and the acted flag of failures (`:344, 513`). `actedOn` is recomputed against the current state at each `resolveEvent`, so a receipt's flag can change between the return's decision and its own if a change in between gives it a tie.

### Retention ("kept as evidence")
`R9.kept_as_evidence` (`rules.ts:180-183`): relation `failed_on_or_before`, meaning **every** relevant end date ≥ receipt date (`owner.ts:452-453`), via: (a) number matches only non-live attempts, none withdrawn; (b) no number match and ended attempts near by amount (±5 days, needs paid) and/or reported failures (`:509-514`); (c) a tied ended user entry. It has no trust condition of its own, but R1-R4 come first. It writes nothing: no change, card or effect. The stored observation is the only trace (specified, `S3-DESIGN-NOTES.md:519`).

### What already exists when the receipt is decided, and can the receipt alter it
| Return's result | Already produced | Receipt can alter/remove it? |
|---|---|---|
| `same_email` | nothing | n/a |
| `open.alert` | effect; end hold / linked changes | no (proposals are never revised; `decide.ts:185-188`) |
| reopen | `set_attempt_status`, `reverse_allocation`, `payment_reopened` | no |
| review / reconcile | card, effect | no |

### Executed (returned and failed give identical results; either index order)
| Stored | Return/failure date | Receipt date | Return | Receipt |
|---|---|---|---|---|
| $100 attempt P | Oct 12 | Oct 10 | `failed.reopen` | `failed_on_or_before` → kept |
| P | Oct 12 | Oct 14 | `failed.reopen` | `failed_after` → `receipt_after_return[record,reject]`, attempts `[P]` |
| none | Oct 12 | Oct 14 | `open.alert` | `failed_after` card, attempts `[]` (nothing identifies the return) |
| none | Oct 12 | Oct 18 | `open.alert` | `R9.auto` records $100; the alert stands |
| none | Oct 24 | Oct 10 | `same_email` | kept |

**Tests:** `reviewCycle7.test.ts:36`; `reviewCycle18.test.ts:1727` (S-73), `:1750` (F2), `:2568` (S-77); `decideCorrections.test.ts:373` (the new receipt after a reopen is auto).
**Disconfirming checks:** probed five days after the failure: the tie by reported failure lapses (row 4).
**Surprised by:** a receipt 6 days after an alerted return records the payment with the alert already emitted.
**Coverage:** `owner.ts`, `decide.ts`, `rules.ts`, `facts.ts`; probes above.

---

## M07 (A): the stages a receipt passes through in `owner.ts`

| Order | Stage (line) | Entry | Returns / effect | Claim fields needed |
|---|---|---|---|---|
| 0 | `candidatesOf` 106-134 | bound binding | candidates; `emailClaims`, `acted` | identifiers (suffix only) |
| 0b | `actedOn` 90-103 | `acts` supplied | acted set | runs stages below per claim |
| 1 | `resolveCandidate` 188-208 | | dispatch by kind | kind |
| 2 | number route 472-485 | claim has a number and a bill attempt matches | one live → known or `other_accepted` (`amount === a.amountCents`); several live, or only non-live → group | number (paid only decides equal/unequal) |
| 3 | amount ties 487-504 | paid present | live/withdrawn tie → known / `other_accepted` | paid, date |
| 4 | failed attempts / reported failures 505-520 | stored: paid (the `near` test). Reported: equal number, **or** paid | `failed_on_or_before` / `failed_after` | number or paid |
| 5 | user entries 528-556 | paid present | `user_payment_same`, `other_accepted`, failed relation | paid, date |
| 6 | placement (the none-apply stage) 557-569 | always | `relation: 'new'`, `unrecorded: true`, possibly overridden by `heldPayment` (382-394) | date only |

`match: no_basis` is set afterwards by `matchAmount` (`decide.ts:348`) when there is no paid amount.

Helpers on these paths: `assignReceipt` 579-592 (open cycles with opened window: one → it; several → `cycles`; else `receiptCycle` 248-254; else oldest open as early; else latest opened; else null), `homeCycle` 286-291, `laterCycle` 276-283, `occurrenceOfAttempt`, `confirmChecks` 406-413, `entryNow` 353-356, `entryEnded` 368-373, `withoutPayment` 397-399.

**A receipt without a paid amount:** can use stage 2, or stage 4 by equal number against a **reported** failure; skips stages 3, 5 and stored-failed-by-amount; otherwise reaches placement. The due amount never ties anything. Presence of `due` changes only the figure displayed on a card. Presence of a number changes only stages 2 and 4.

### Executed, all 8 shapes (paid P/–, due D/–, number N/–)
**Otherwise empty Oct cycle owing $100** (with or without Nov): all 8 reach placement, `relation new`, `unrecorded`.

| Shape | Result |
|---|---|
| P present (4 shapes) | `R9.auto`: creates attempt (with #C1 if N) and allocation, `payment_row` card. With `autoLevel 'ask'`: `ask[record,reject]` $100 |
| P absent, D present (2) | `ask[record,whole_bill,record_partial,reject]`, amount $100, `no_basis` |
| P absent, D absent (2) | same card, no amount |

**Against other states** (number = #C1):

| State | P present | P absent |
|---|---|---|
| live $100 attempt | `same_payment`, attach (adds #C1 if it had none) | `other_accepted` → `another_payment_email` |
| live $60 attempt | `other_accepted` | `other_accepted` |
| failed $100 attempt, no number (ended Oct 12) | kept | `new` → ask |
| failed $100 #C1 attempt (ended Oct 8) | `failed_after` card | with N: `failed_after` card; without: `new` |
| reported failure $100, no number (Oct 12) | kept | `new` → ask |
| reported failure $100 #C1 | kept | with N: kept; without: `new` |
| user entry $100 | `user_payment_same` → overlay | `user_payment_differs` → `receipt_differs` |
| user entry $60 | `user_payment_differs` | `user_payment_differs` |

**Tests:** `decideOwners.test.ts`, `decideOutcomes.test.ts`, `matching.test.ts`, shapes tests in M01.
**Disconfirming checks:** number route with no paid amount cannot yield `same_payment` (`undefined !== a.amountCents`), confirmed in the probe.
**Surprised by:** an amountless or due-only receipt is never kept as evidence against a failure unless numbers match, so it asks.
**Coverage:** `owner.ts` (receipt paths and helpers), `decide.ts:334-351`, probe `m7.test.ts`.

---

## M08 (J): a receipt whose number matches recorded attempts

### Rules (`owner.ts:473-485`, then `rules.ts`)
Attempts of this bill with `confirmationNumber === claim.confirmationNumber`:
- exactly one live (`accepted`/`scheduled`): equal amount → `confirms_scheduled` (if scheduled or `source: assumed`) else `same_payment`; unequal or absent → `other_accepted`;
- more than one live → `other_accepted`, all named;
- only non-live: any withdrawn → `other_accepted`; else `failed_on_or_before`/`failed_after` by `endedOn`;
- none → falls through to amount stages (which reject a *conflicting* number).

`other_accepted` → `R9.ask` → card `another_payment_email[same_payment, separate_payment]` (`decide.ts:928-930`). "separate_payment" is a card action only: no engine rule and no handler. "Returned" is lifecycle `failed`; "removed" is `withdrawn` (`withdrawnBy: 'remove'`); "recorded" is a `source`.

### Table (observed; attempt $100 dated Oct 10; receipt amount = / < / > / absent)
| Attempt state | equal numbers | different numbers | receipt has none | attempt has none |
|---|---|---|---|---|
| scheduled | =: confirm (attach, upgrade). <,>,absent: `another_payment_email` | treated as new: = auto records; < partial; >/absent ask | =: confirm; else new | =: confirm **+ attach #C1**; else new |
| accepted, reported or recorded | =: attach; else another | another (all amounts) | =: attach; else another | =: attach **+ #C1**; else another |
| accepted, assumed | =: confirm; else another | another | =: confirm; else another | =: confirm + #C1; else another |
| failed or cancelled, ended ≥ receipt | **kept, all amounts** | new (= **auto records**) | =: kept; else new | =: kept; else new |
| failed, ended < receipt | **`receipt_after_return`, all amounts** | new (= auto) | =: `receipt_after_return`; else new | same |
| withdrawn (undo or remove) | another, all amounts | new (= auto) | =: another; else new | same |

Two standing #C1 ($100, $50), paid $100 or $50 → `other_accepted`, both named.

### Writers of an attempt's number (enumerated)
| Writer | Where | When |
|---|---|---|
| `create_attempt` | `decide.ts:885` → `state.ts:92` | `R9.auto` |
| `create_attempt` | `decide.ts:991` | scheduled notice |
| `attach_evidence.confirmationNumber` | `decide.ts:859` → `state.ts:113` | only `R9.same_payment`, only if the attempt has none |

`reschedule_attempt` (`state.ts:98-105`), `set_attempt_status` and the ignore-path `attach_evidence` (`decide.ts:709`) write no number. A writer for user answers is not built. **Yes, a number can be acquired between two claims of one email** (`decide.ts:188`).

### Executed
| Case | Index order as listed | Reversed |
|---|---|---|
| owes $50: $50#C1, then $100#C1 | auto $50#C1; $100 → `another_payment_email` $100 | $100 → `ask[record,reject]`; $50 auto |
| owes $100: $100#C1 twice | auto; `same_payment` | |
| stored scheduled $50 'S', owes $50: $50#C1, $100#C1 | $50 confirms and attaches #C1; $100 → `another_payment_email` [S] | $100 → ask (S had no number yet); $50 confirms |
| stored scheduled $50 'S', owes $100 | $50 → `another_payment_email` $50 [S]; $100 auto records a second attempt #C1, S stays scheduled | $100 auto; $50 → `another_payment_email` [new] |
| scheduled claim #C1 + receipt #C1 | receipt first (rank 4 < 5) auto; then `R8.same_payment` | |

**Tests:** `matching.test.ts:105-112, 217, 223`; `decideOutcomes.test.ts:626`; `reviewCycle18.test.ts:998-1010`.
**Disconfirming checks:** matrix run for every state × number case × amount.
**Surprised by:** a different number against a failed, cancelled or withdrawn attempt records automatically; a standing attempt with a different number yields a question instead.
**Coverage:** `owner.ts`, `rules.ts`, `decide.ts`, `state.ts`; grep `confirmationNumber` over non-test `src`; probe `m8.test.ts`.

---

## M09 (D): every effect of a receipt decision

### Effects by operation (built; `decide.ts:847-961`, `707-711`)
| Outcome | Change records | Card | Effect |
|---|---|---|---|
| `R9.auto` (880-894) | `create_attempt` (+number), `allocate`, maybe `set_settled_amount` (variable), maybe end hold | `payment_row[undo, remove]` low | `payment_confirmed` silent |
| `R9.same_payment` (850-870) | `attach_evidence` (upgrade if confirming; number if none), `allocate` if it places, variable settlement, end hold | none | `payment_confirmed` silent |
| `R9.user_payment` (872-878) | `put_overlay` confirmed | none | `payment_confirmed` silent |
| `R9.ask` (897-961) | **none** | by relation/match | none |
| `R9.kept_as_evidence`, other ignores | none | none | none |

End hold (`decide.ts:560-563`) writes only if a hold or backup reminder exists.

### By amount case ($100 owed; observed)
| Case | equals | less ($50) | more ($150) | absent |
|---|---|---|---|---|
| no known payment | records, settles Oct | partial card; nothing written | `ask[record,reject]` | `ask[record,whole_bill,record_partial,reject]` |
| scheduled $100 | confirms (upgrade), settles | partial card (relation `new`), schedule stays | `ask[record,reject]` | 4-action ask |
| accepted $100 (with or without #C1) | attach | `another_payment_email` | `another_payment_email` | `another_payment_email`, no amount |
| user entry $100 | overlay confirmed | `receipt_differs` | `receipt_differs` | `receipt_differs` |
| variable bill in range | `rangeIsWholeBill` true: records + `set_settled_amount`; false: `ask` (`in_range_off`) | | | |

### Questions: open, change, close
The engine only opens (returns a `CardSpec`). It emits no change that closes, updates or re-reads an earlier question (*excluded*). Staleness of cards is the store finalizer: specified (`08_HANDOFF.md:314-324`), not built.

### Effect on how another claim is read
| Written | Later read by |
|---|---|
| attempt | number and amount ties; correction pool; `heldPayment` (`other_accepted`); credit; scheduled notice `same_payment` |
| allocation | remaining (`matchAmount`), `isOpen` (cycle assignment), next `windowOpens`, `occurrenceOfAttempt` |
| upgrade of source/lifecycle | known relation, date window, gone-out test |
| number | number route, `conflictingNumber` |
| settled amount, hold, overlay | combined view |

Because of rank order, a receipt's writes are seen by scheduled and credit claims and later receipts, never by the same email's statement, past-due, failed, returned or cancelled claims. Those are still affected by the receipt claim's **presence**, independent of its decision (M03 site 15).

**Tests:** `decideOutcomes.test.ts:139, 336, 366, 410, 583, 626`; `decideCombined.test.ts`.
**Disconfirming checks:** looked for a change emitted by an ask or ignore of a receipt: none.
**Surprised by:** nothing an ask produces is visible to any later claim.
**Coverage:** `decide.ts` receipt paths, `state.ts`, `combine.ts`, `rules.ts`; probe M09 set.

---

## M10 (A): `R9.ask`, `R6.open.alert`, `R6.same_email`, `another_payment_email` to the last built point

### Path
| Output | Built up to | Beyond (not built) |
|---|---|---|
| cards | `CardSpec` in the proposal (`types.ts:228-244`) | stored `Card` record shape exists (`records/records.ts:153-158`) but **lacks** `amountCents, paidOn, attempts, payments, options, verified, priority`; public `Card` (`app/types.ts:44-56`) and `act` (`app/types.ts:188`) are interface only |
| effects | `Effect` `{kind:'monitoring_event', event, priority, billId, occurrence}` (`types.ts:220-226`) | `MonitoringEvent` record (`records.ts:203-206`) → `monitoringEvents()` (`app/types.ts:193`) → host Monitoring: declared only |
| `R6.same_email` | a decision with no change, card or effect | nothing consumes it beyond the decision record |
| `R6.open.alert` | effect (+ changes) | as effects. No card |

### Card contents (`askCard`, `decide.ts:897-961`)
Base (`:900`): kind, billIds, occurrences, actions, `amountCents` = `displayAmount` (paid; else first usable amount in canonical meaning order; else omitted), `paidOn` = receipt date (`:778-781`), `verified`, `priority`, `wording {reasonCode, params: {}}`.

| Condition | Kind, actions, reason |
|---|---|
| credit | `refund_matches` (906-908) |
| two cycles | `two_cycles[pick, reject]` (910-918) |
| same_payment / confirms / user_same | `another_payment_email[same_payment, separate_payment]` (920-924) |
| user_payment_differs | `receipt_differs[update_entry, separate_payment, reject]` (925-927) |
| other_accepted | `another_payment_email` (928-930), with `attempts`/`payments` |
| failed_after | `receipt_after_return[record, reject]` (931-933), with `attempts` (empty if the failure is only reported) |
| early | `early_payment[record, reject]` (937-940) |
| below | `card_below_balance[paid_minimum, record_partial, whole_bill]` or `partial[record_partial, whole_bill]` (942-951) |
| in_range_off / no_basis | `ask[record, whole_bill, record_partial, reject]`, `whole_bill_prefilled` (952-954) |
| out_of_range | same actions, `out_of_range` (955-957) |
| default | `ask[record, reject]`, `ask` / `ask_unverified` (958-959) |

| Receipt shape | Empty $100 cycle | With accepted payment (`another_payment_email`) |
|---|---|---|
| paid | auto (or `ask[record,reject]` $100) | paid amount |
| due only | ask, $100 (the due), `no_basis` | the due |
| no amount | ask, no amount | no amount |

**Information about a return or failure in the same email:** only `receipt_after_return` says so (reason code, attempts list). No other card carries any (*enumerated* over the field list).

### Answer handling
| Action | Handler built? | What the specification says |
|---|---|---|
| record, record_partial, whole_bill, paid_minimum, update_entry, same_payment, separate_payment, reject, pick | **no** (*excluded*: grep of non-test `src` for the action names and for `act`/`billStatus`/`monitoringEvents` implementations finds only type lists and `CardSpec` construction) | `07-BillTap-App-Integration.md:98, 217-280`; `record` = "the amount and bill the card shows" (`:218`); act order `08_HANDOFF.md:325-339` (already applied; superseded → stale; stamps differ → re-decide; decide and commit); stamps `:341-345` |

So what each writes and what amount it uses exist only as specification. Whether an answer consults known returns or failures: **no statement found** in 07, 08, `04_DECISIONS.md`, `S3-DESIGN-NOTES.md` or `D-014.md` (searched, not an exhaustive read of each). The stamp re-decide step is specified; its effect for this case is unresolved.

**Tests:** `decideOutcomes.test.ts:139, 336, 366, 410` (`whole_bill_prefilled`), `:583, 626, 672-691` (S-33), `:693-731` (S-34 kept / receipt_after_return), `:728`, `:608-630` (S-30), `:565` (S-29); `reviewCycle1.test.ts:105`.
**Disconfirming checks:** searched for any consumer of `CardSpec` in `store/` and `app/`: none.
**Surprised by:** the stored card record has no amount field (also `08_HANDOFF.md:201` specifies it that way, taking the amount from a host read).
**Coverage:** `src/engine/{types,decide,rules}.ts`, `src/app/types.ts`, `src/records/records.ts`, `src/store/*`, `src/ports/*`; specs 01, 03, 07; `/home/claude/ep-ref/*`.

---

## M11 (I): joint consistency of one email's claims

**Entry point and settings:** `decide()` then `applyChanges` then `combinedOf`, one event per claim, all index permutations; automatic settings above. **110 groups** (case × D × return/failure × R1 number × R2 variant; cases 3 and 5 run with the return): **98 give identical results in every order, 12 give two results** (*observed*).

Failure in place of T was dated Oct 24 and Oct 25. Every returned and failed result at D=24 and D=25 is textually identical.

### Case results (same for D=24 and D=25)
| Case | T | R1 | R2 | Payments after / owed |
|---|---|---|---|---|
| 1. owes $100; T, R1 (no number or #C1) | `R6.same_email` (occ Oct), nothing emitted | `R9.kept_as_evidence` (`failed_on_or_before`, match equal) | | none; Oct $100, Nov $100 |
| 2a. R2 due-only $100 | same | kept | `R9.ask` (new, `no_basis`): `ask[record,whole_bill,record_partial,reject]` $100 | none; $100 |
| 2b. R2 no amount | same | kept | same card, no amount | none; $100 |
| 2c. R2 paid $100 | same | kept | kept | none; $100 |
| 2d. R2 paid $50 | same | kept | `R9.ask` `partial[record_partial,whole_bill]` $50 | none; $100 |
| 2 with R2 dated Oct 12 | identical to Oct 10; only the card's `paidOn` differs | | | |
| 3. owes $50, R1 $100 #C1 | same | kept (match above) | | none; $50 |
| 4. + R2 $50, #C2 or none | same | kept | `R9.auto`: creates $50 attempt, allocation, `payment_row` card, `payment_confirmed` | one $50 (#C2 or no number); Oct $0 |
| 4. + R2 $50 **#C1** | same | **order dependent**, below | `R9.auto` | one $50 #C1; Oct $0 |
| 5. + stored scheduled $50 'S', R2 #C2 or none | same | kept | `R9.same_payment` (`confirms_scheduled`): `attach_evidence(S, upgrade, #)` | S accepted; Oct $0 |
| 5. R2 **#C1** | same | **order dependent** | confirms S, attaches #C1 | S #C1; Oct $0 |

Nov remaining equals its own amount in every case. No alert, and no card for the return, in any of these.

### Every group that differs by index order (12)
| Group | Orders (by event index) | R1's result | First divergence |
|---|---|---|---|
| Case 4, R2 #C1: returned D=24, D=25; failed D=24, D=25; each with R2 on Oct 10 and Oct 12 (8 groups) | R1 before R2: `T<R1<R2`, `R1<T<R2`, `R1<R2<T` | kept, nothing shown | proposal index 1 (first receipt after T) |
| | R2 before R1: `T<R2<R1`, `R2<T<R1`, `R2<R1<T` | `R9.ask` `another_payment_email[same_payment,separate_payment]` **$100**, attempts = R2's | R2's `create_attempt #C1` is then in state when R1 is resolved |
| Case 5, R2 #C1: returned D=24, D=25; R2 Oct 10, Oct 12 (4 groups) | same two order classes | kept / `another_payment_email` $100, attempts `[S]` | S acquires #C1 from R2 |

Recorded payments and owed amounts are the same in both classes; the question and R1's state differ.

### Other layouts and settings (returned D=24; *observed*)
- T and R1 in one event and interpretation: same results as separate events. If that event has a higher index than R2's, R2 is decided before R1 (same divergence).

| Setting | T | Receipts ($50 cycle, both #C1) |
|---|---|---|
| `autoLevel 'ask'` or demoted | `same_email` | the $50 asks `ask[record,reject]` instead of recording; nothing recorded; $100 is kept in both orders |
| probation | `R5.review`: `failure_unverified` $100 on D + `payment_needs_review` | as automatic, including the order divergence |
| unsigned | `R5.review` | $100 kept (no trust condition); $50 `ask_unverified[record,reject]`; nothing recorded |
| spam | `same_email` | receipts `R2.spam` |
| set aside / copy | ignored by R1 | ignored |
| stale stamp; no Nov occurrence | as automatic | as automatic |

### Unconstructible combinations
- Two receipts in **one interpretation of one event**: `refuseMalformed` → `repeated_key` (`decide.ts:130-165`). Two receipts need two events or two interpretations.
- Two events with one index: `repeated_event_index`.

**Tests:** see M12 for which of these are asserted.
**Disconfirming checks:** all permutations run; R2 dates 10 and 12; both kinds.
**Unresolved:** dates other than those listed; amounts beyond the listed ones.
**Coverage:** probes `m11.test.ts`, `var.test.ts`; `decide.ts`, `owner.ts`, `rules.ts`.

---

## M12 (C): tests and fixtures with two or more receipt/return/failure claims for one bill in one email

**Method:** the full suite was run on an instrumented copy that logged every `decide()` input (825 rows), grouped by file and test name (one failure in that copy, `scripts/__tests__/check.test.ts:318`, was caused by the instrumentation; the clean copy passes). Parameterised tests share a source line. Distinct tests: **return/failure + receipt 108; two or more receipts 11; two or more failures 11; two receipts + return 2.** Claim-level helper calls were grepped separately (`resolveOwner`, `resolveEvent`, `namesReceived`).

### Return/failure + receipt
| Path:line | Kinds, amounts, numbers, dates, index order | Asserted |
|---|---|---|
| `decideCorrections.test.ts:373` S-35 | ev0 receipt $89.99 C-2 Oct 7; ev1 return $89.99 C-1 Oct 6; stored C-1 | return first: reopen; receipt auto records |
| `reviewCycle1.test.ts:125` | one interpretation: return $100 C-1 Oct 6 + receipt $100 C-1 Oct 1; stored | no new attempt; $100 remaining |
| `reviewCycle7.test.ts:36` | receipt $100 C1 Oct 10 + return C1 Oct 14; one event, and ev0 receipt/ev1 return | no attempt; not settled |
| `reviewCycle18.test.ts:1727` S-73 E | receipt Oct 12 + return Oct 10, stored a1; one and separate events | reopen, one reversal |
| `:1750` F2 (and the permutations after it, ~`:1763`) | $100 C1 Oct 10 + return C1 Oct 14; one/separate | `same_email` + kept; both cycles $100 |
| `:2568-2582` S-77 | receipt Oct 10 + return Oct 25; one interpretation, return idx0 or idx1 | same + kept, no changes |
| `:3426-3447` S-79 u2 (asserts at `:3395-3398`) | shared email: $50 receipt + return | same + kept |
| `:3796-3813` S-80 y-un (6+6 tests with y-un-N) | $100 receipt Oct 10 + return Oct 25/26, Nov 2/3; readings OE01/OE10; stored $50 variants | per row |
| `:3884-3895` S-80 z (21 tests) | rows `:3868-3883`, five readings `:3861` | boundary table (M05) |
| `:3897-3905` z-before-05 | return Oct 5 | present result kept |
| `:3909` z-six | separate emails | |
| `:3920-3929` z-3claims / 3events-25 | statement + return + receipt; one interpretation, or indexes (stmt0, ret1, rcpt2) and (rcpt0, ret1, stmt2) | `R7.statement`, same, kept |
| `:3931-3949` z-two | receipt + two returns | same, same or alert, kept |
| `:3966-3993` z2, v- (14 tests in the "$50 payment" block) | $100 receipt + $100 return beside stored $50; OE01/OE10; variable bill | per row |
| `:3996-4320` S-81 10z3 (48 tests) | unsigned one email @Oct 24 `:4101`; unaccepted `:4085`; (1) `:4027`; (2) `:4058`; (4) acting OE01/OE10 Oct 25/26 `:4113`; (6) resolveOwner `:4140`; (7) `:4155`; (8) `:4187`; (10) `:4211`; (13-sched); (14) `:4305` | per test |

### Two receipts plus a return (the only ones)
`reviewCycle18.test.ts:4271-4291`, C18-10z3 (13) 13-25 and 13-26: $50 cycle; $50 receipt Oct 10 (no number), $100 receipt Oct 10 (no number), $100 return Oct 25 / 26. Layouts: events `[r50,r,x]`, `[x,r,r50]`, `[pair(r,x), r50]`, `[r50, pair]`, and three separate emails. Asserts: return `same_email` (25, tied and together) or alert; $50 `R9.auto`; $100 kept (25) or asks (26); ledger. Both receipts in one interpretation throws `repeated_key`.

### Two or more receipts
| Path:line | Content | Asserted |
|---|---|---|
| `reviewCycle18.test.ts:476` C18-3a | #C1 $100 Nov 3 idx0; #C2 paid $40 + due, Nov 4 idx1 (and every `run()` input permuted) | order invariance and replay |
| `:585` 3i | $20, $30; idx 9, 10 | order |
| `:596` 3m | two $50 C0/C1 | order |
| `:604` 3j / `:613` 3k | 12 receipts / mixed | replay / purity |
| `:758` 8c | #C1 $100 + #C2 $40 | runs |
| `:998-1010` S-70 | 3 × $40 at idx 9,10,11; 2 × at 0,1; $40 cycle | auto, ask(, ask); number = first index |
| `:1049-1064` M3 | ONE100/TWO100, two events | auto, ask |
| `:1131-1199` S-71 (`syntheticS71.json`) | statement and primary invocations with several receipts in context | the decided statement and kept context only |

**Two or more failures, no receipt:** `:541` (3f), `:1012` (S-70 O1, O6), S-71 primary, `:3494` (S-79, six tests).

**Index order:** fixtures mostly permute the *supply order* of collections (`fixturesA.ts` `expectOrderFree`; `reviewCycle18.test.ts:836`), not the index assignment. Index order is varied explicitly only where listed above.

### M11 combinations against existing assertions
| M11 combination | Asserted result? |
|---|---|
| 1, no number, returned D=24, 25 | **yes** (z-24, z-25 in OE01/OE10/OI; 10z3 at Oct 24) |
| 1, failed D=25 | yes (z-failed-25) |
| 1, failed D=24 | none |
| 1, R1 #C1, T without number | none (z-num-1120 numbers **both** T and R) |
| 2 (all R2 variants: due-only, none, $100, $50) | none |
| 3 | none |
| 4, R2 without number | none exactly (R1 must be #C1); nearest is 13-25, where neither receipt has a number (D=25) |
| 4, R2 #C1 or #C2 (including the order-dependent ones) | **none** |
| 5 | none |
| failure versions of 2 and 4; R2 dated Oct 12 | none |

**Disconfirming checks:** the store suite uses one claim (`testing/storeSuite.ts:1411`); facts-level tests (`outcomeTable.test.ts`) put no two claims in an email.
**Unresolved:** individual assertion text for each of the 48 S-81 and the S-80 parameterised rows is not restated here.
**Coverage:** all of `src/**/__tests__`, `src/testing`, `syntheticS71.json`, via the instrumented run plus greps.

---

## Cross-mission discoveries
1. **A return tied only to a receipt in the same email produces no output at all** (`R6.same_email`), and that receipt is then kept with no output: under automatic settings cases 1, 2c and 3 show the user nothing (M04, M06, M11).
2. **The return's test reads a receipt's claim, not its decision** (`owner.ts:733-735`). The receipt may later be decided as something other than kept (M11: it becomes `another_payment_email`), and the return's `same_email` decision is not revisited.
3. **The two directions of the relation use different tests** (`namesReceived` versus the reported-failure tie, M03), and stored attempts outrank both.
4. **Order dependence enters only among receipts** (same rank, event index), through numbers written by one receipt before the next is read (M08, M11).
5. **No memory of earlier receipts that only asked:** `EngineState` carries attempts, overlays and reported failures, not receipts or cards (M02, M04).
6. **Everything after the proposal is specification:** commit, card storage and staleness, card answering, monitoring reads (M02, M09, M10).

## Missions partial or cold
None is cold. Limits, with what would settle each:
| Item | Searched | What would settle it |
|---|---|---|
| M01: which receipt shapes real extraction yields | non-test `src` for claim producers | an extraction producer (not in the tree) |
| M06: single-`:owner` event with return + receipt is *derived*, not run | `unitsOf`, `resolveEvent` | one probe with two bills behind one sender, or an earlier sender |
| M10: answer behaviour and whether it consults failures | non-test `src`; specs and references | a built `act` handler, or an explicit specification statement |
