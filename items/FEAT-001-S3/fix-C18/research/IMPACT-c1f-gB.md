# gB report (missions 1 to 7): full REPORT.md content

**Delivery note.** `out/REPORT.md` was NOT written. The environment rejected that write ("Subagents should return findings as text, not write report files"), so the full report is below and the caller must persist it if the workflow needs the file. `out/RESULT.md` (verdict: partial) and `out/FOLLOWUP.md` (2 missions) WERE written to `/home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/28-plan2-c1f-gB/out/`.

Revision read: `/home/claude/billtap---emailpayments-src` at `f91b06bc17197723cd85dcfa5470a7666c38262e` (`git rev-parse HEAD` confirmed; `git status --short` empty before and after). `src/` paths are relative to that root; `context/` is its read-only `context/`. Design copies are in `/home/claude/billtap---emailpayments-design/`: HANDOFF = `FEAT-001-design-08_HANDOFF.md`, DECISIONS = `FEAT-001-design-04_DECISIONS.md`, S3NOTES = `FEAT-001-S3-DESIGN-NOTES.md`.

Method. Claims are tagged **specified** (a spec, `context/` or a design copy defines it), **built** (the code at this revision contains it), **available** (a consumer can reach it). Reach words: observed, enumerated, derived, excluded, unresolved. Reproductions ran only in the disposable copy `/tmp/ws-gB` (`npm ci`, `npx jest <file>`). Two scratch tests (`src/engine/__tests__/gBrepro.test.ts`, `gBorder.test.ts`) and a two-line logging probe in that copy's `decide.ts` exist only there. There is no application layer in `src/` (S6 is unbuilt): `src/app/types.ts` is types only.

---

## Mission 1: how stored `Decision.inputs` and `changes` carry record ids when S6 renames `@N:M` to `${decisionId}:${local}`

**Answer.** No text in `context/` or the three design copies says whether record ids inside stored `Decision.inputs` (or inside `changes`) are rewritten at rename time, or what form they hold when stored. The texts cover only the rename of new records and of references in `Change`s. Reach: enumerated (every hit of the searches below was read).

Specified:
- New-record ids: "Records a decision creates take IDs `${decisionId}:${localIndex}`" (HANDOFF:304-305). DD-12 (DECISIONS:87): "derived from the decision ID and a local index, never from `IdSource`, so a recompute yields identical records".
- S3NOTES:24: S6 owns "IDs (`${decisionId}:${localIndex}`), content digests, identities ...".
- S3NOTES:383-384: new records are `{ local: n }` within a proposal and `{ proposal: i, local: n }` across proposals of one call; "S6 gives them `${decisionId}:${n}`".
- The only text on a provisional string id is S3NOTES:567-568 (A13 item 9): "an `allocationId` may still name a provisional ID `@<proposal>:<local>`, which S6 maps (obligation)". It concerns `Change.allocationId`, not `inputs`.
- `contentDigest` covers "subject, outcome, rule ID, owner and changes" minus timestamps, surface and run metadata (HANDOFF:305-306; DECISIONS:87). No text says whether `changes` enter the digest as `{proposal, local}` refs, provisional strings or renamed ids.
- What `inputs` holds: "the existing attempts and allocations the same-payment test matched, and the host facts used" (HANDOFF:216-221); "the normalized part of `DecideInput` this decision read, as the state its claim saw (after earlier claims of the email) ... attempts, allocations, overlays ..." (S3NOTES:433-438). Spec 04:143 and 04:206 describe `inputs` and replay without mentioning ids.
- Document/code disagreement: `context/CONTRACTS.md:107-109` says "S3 tightens the `inputs` schema". S3NOTES A5 (lines 482-485, and 447) says `inputs` stays plain JSON. The code agrees with A5: `src/records/records.ts:150-151` stores `inputs: json`. CONTRACTS.md:107-109 is stale.

Built:
- `src/engine/state.ts:10-12` `provisionalId(proposal, local)` returns `@${proposal}:${local}` (comment: "S6 renames it"). `refTo` (`state.ts:15-18`) turns a string matching `/^@(\d+):(\d+)$/` into `{ proposal, local }`. It is applied to attempt refs in `Change`s and `CardSpec.attempts` (`decide.ts:320,588,611,620,721,770-796,837`), never to allocation ids (`decide.ts:325,841` pass `a.id` as read) and never to `inputs`.
- `applyChanges` (`state.ts:84-90, 122-126, 200-205`) gives created attempts, allocations and overlays `provisionalId(proposal, c.local)`, and sets `Allocation.attemptId = refId(...)`, the provisional string. The id space is per call, not per kind.
- `decide` (`decide.ts:100-135`) decides each unit against `state` after `applyChanges` of earlier proposals. `decideUnit` stores `inputs: { version: 1, facts, context: contextOf(...) }` (`decide.ts:528`). `contextOf` (`decide.ts:964-1005`) copies attempts, allocations, overlays, cycles, pending and reportedFailures of the candidate bills from that running state. So `inputs.context.state` of the second and later proposals of a call carries `@p:l` ids.
- The `Decision` record has no `changes` field (`records.ts:134-152`). `changes` feed only the digest and the record writes (S6, unbuilt). `decodeDecisionInputs` (`src/engine/replay.ts:67-84`) checks shape only, not ids.
- No code in `src/` renames or maps ids (`provisionalId` appears only in `state.ts` and the barrel `engine/index.ts:22`).

Observed (Mission 3 input): the third decision, `1:credit`, stores `inputs.context.state.attempts = ["@1:0"]` and `allocations = [{ id "@1:1", attemptId "@1:0" }]`. The second decision (`1:received`, which creates them) and the first store neither. Replay of all three passes (`expectReplays`, `src/engine/__tests__/fixturesA.ts:302-317`).

Cross-check: ids are used as string sort keys: `owner.ts:383` (attempts by `effectiveDate` then `id`), `combine.ts:91,219,221,329` (`byDateThenId`), `displace.ts:61` (allocations by id). A stored `@1:0` and a renamed hash-prefixed id compare differently against other ids. Whether that changes any replay outcome is **unresolved**; the settling observation is to replay a stored context with provisional ids replaced by hash-prefixed ids and compare.

Coverage: grep of `src/`, `context/` and the three design files for `rename|renam|rewrit|@<|@N|provisional|local index|localIndex|local:|inputs`. Full reads of `state.ts`, `replay.ts`, `records.ts`; `decide.ts` lines 60-210, 500-535, 940-1007. Surprise: the provisional id leaks into the part of the decision meant to be stored for replay, while the only documented S6 obligation names `allocationId` alone.

---

## Mission 2: what builds `BindingRevisionView`

**Answer.** Nothing at this revision builds it, and no text states the mapping from a stored `BillEmailBinding` (`id`, `revision`) to (`bindingId`, `revision`). Reach: enumerated.

- Built: the type is declared at `src/engine/types.ts:15-36` and consumed by the engine. The only producer in the repo is the test fixture `binding()` (`fixturesA.ts:99-121`). `BillEmailBinding` is a stored record keyed by `id` (`records.ts:83-94`, `keyOf` default `records.ts:254-273`). No code converts one to the view. `bindingId` appears in `Observation.discoveredVia`, `OwnerResolution` and `CompletedCheck.senders` (`records.ts:50,97,162`), never tied to `BillEmailBinding.id`.
- Specified: S3NOTES:45 ("every revision an interpretation names, and every active binding on the account"); S3NOTES:54-60 (fields; `current` = "the binding's live revision"); S3NOTES:62-64 ("An earlier revision's view is the caller's to supply (FEAT-002 keeps revision history; S6 obligation)"); S3NOTES:458 and 461 repeat it. Spec 04:52-80 gives `BillEmailBinding` fields `id, billId, accountId` and "`revision` // raised when the bill moves to a new sender"; 02:55 "starts a new revision of the binding"; HANDOFF:192. No text defines `bindingId` as `BillEmailBinding.id`.
- Store shape: one record per `BillEmailBinding.id`. `RECORD_KINDS` has no revision-history kind (`records.ts:77-214`). The store treats a revision change as a field change on that record (`src/store/effects.ts:93-103` lists `revision` among fields that raise the bill's open cycles). Where earlier revisions live is assigned to FEAT-002/S6, not specified in `context/`.
- Uniqueness of (bindingId, revision): no text, schema or store guard states or enforces it. `list` filters by field equality (`CONTRACTS.md:124-125`). With duplicates, built behavior: `candidatesOf` takes the first array match of (bindingId, revision), else the first `current` view of the `bindingId` (`owner.ts:88-89`). `contextOf` keeps every view of every binding of the candidate bills (`decide.ts:966-969`). `update_binding` sets `statementSeen` on every view with the `bindingId` whatever the revision (`state.ts:219-221`). Several `current: true` views, or a `current` view with a lower revision than another, are not rejected anywhere (derived: no validator touches `bindings`).
- A claim naming a revision absent from `bindings` is judged with the current view and `earlier` is set from the numbers (`owner.ts:95`; matches S3NOTES:62-64).

Coverage: grep `BindingRevisionView` over `src/`, `context/`, design copies; reads of `types.ts`, `owner.ts:77-112`, `records.ts`, `store/effects.ts`, `store/kernel.ts`, `storeSuite.ts:99-110`.

---

## Mission 3: reproduction of the `left` path (`decide.ts:127-133`)

Input (disposable copy, `fixturesA` helpers). Bill A, monthly, two open occurrences due 2026-10-07 and 2026-11-07 (owed 10000 each), a cycle state for each. Binding `bnd-A1` with confirmed statement label `{ 'Amount due', meaning 'due' }`. Verified verdict, `now` 2026-10-21, fresh stamp. Event 0: one `statement` claim (locator `due` 0, statement date 2026-09-20). Event 1: one interpretation of the same binding with claims in this order: `received` (paid 10000, 2026-10-20), `credit` (2500, 2026-10-21).

Observed, with a logging probe recording the provisional and `left` lists:

| Run | Provisional list | Re-resolved units of event 1 | `left` | Decided order |
|---|---|---|---|---|
| Control (event 1 only) | `0:owner` | single unit | empty | `0:owner` Ask (`R9.ask`, owner `candidates`, no changes); the `credit` claim is never decided |
| With event 0 | `0:statement`, `1:owner` | `1:received`, `1:credit` | `1:credit` | `0:statement` (R7.statement, applied; apply_statement, update_binding, set_closure nothing_due on Oct), then `1:received` (R9.auto, applied; create_attempt, allocate on Nov), then `1:credit` (R4.credit.ignore, `credit_no_match`, ignored, no changes) |

Mechanism seen: at the start both windows are open on 2026-10-20, so event 1 resolves to several cycles and is one unit `1:owner` (`decide.ts:75-89`, `slice(0, 1)` for several cycles). The statement's `set_closure` closes October before event 1 is re-resolved (`decide.ts:113-116`). One open cycle remains, so event 1 resolves to a single owner with units `1:received`, `1:credit`. The provisional `1:owner` entry matches the `received` unit (`decide.ts:118`). `1:credit` is in no provisional entry and not in `decided`, so the `left` loop decides it last, against the state the earlier proposals left. State seen by `1:credit`: Oct `closedBy: nothing_due`, Nov open; attempts `["@1:0"]`; allocations `[{ "@1:1" -> "@1:0" }]`; `unitOwner` single `bnd-A1` rev 1; `claimKind: credit`. Replay of all three decisions passes.

Reach: observed (one scenario); it does not establish the class. It does not discriminate "decided last" from "decided in 03's order", because `credit` also ranks last (`owner.ts:60-62`). Derived from code only, not run: gained units rank at or above the primary claim, and the none/several provisional kind comes from `SEVERAL_PRECEDENCE` (`owner.ts:65-67`), which differs from `KIND_RANK` only for failed/returned.

---

## Mission 4: spec rules for equal-rank claims, two amounts of one meaning, statement balance vs `due`

Searched `context/specs/` (00-07), especially 03 and 07.

1. **Equal-rank claims in one interpretation: no rule.** 03:39 gives the order "statement, past-due, failed or returned, cancellation, received, scheduled, credit" (also 06:38). "failed or returned" is one rank; nothing orders failed against returned, or two claims of one kind (searched `tie|order|first|equal rank|same kind|same meaning|stable`; 03:46 is rule 6's grouping only).
   - Built: `unitsOf` sorts by `KIND_RANK` (`decide.ts:75-89`, `owner.ts:60-62`), so ties keep input array order. Observed for the same $100 payment: claims `[failed, returned]` decide `0:failed` (`R6.failed.reopen`) then `0:returned` (`R6.already_ended`, ignore); `[returned, failed]` decides `0:returned` (reopen) then `0:failed` (already_ended). Which kind decides depends on array order.
   - Design copies only: HANDOFF:195 says a payment claim carries "exactly one paid, scheduled, failed or credit amount; a statement may carry several"; DD-47 (DECISIONS:176) says "repeated keys in one interpretation are refused" with `eventKey = eventIndex:kind`. Nothing in the code refuses repeats (no evidence seam built; `eventKey` is a free string, `records.ts:101`). The failed/returned tie is unaddressed.
2. **Two amounts of one meaning: no rule.** 02:239 ("several candidate amounts and none of these yields no amount") and 05 EXT-05 cover unlabeled generic amounts only. Nothing orders two labelled amounts of one meaning.
   - Built: `amountOf` returns the first usable amount of the wanted meaning in array order (`relate.ts:141-143`); `anyAmount` the first usable (`relate.ts:156-158`). Observed: statement `[due 10000, due 12000]` gives expected 10000; `[due 12000, due 10000]` gives 12000 (basis `statement`).
3. **Statement balance vs `due`: specified only for the card target, not as an identity.**
   - 03:63 lists "due, statement balance or minimum due" as label meanings and says the amount "also sets the expected amount" (no preference). 03:82 and 03:112 (card: amount the user tracks; minimum-due comparison). 07:14 and 07:308 (`cardTarget` "statement balance unless the user picks the minimum"). 07:377. 07 exercise 39 (07:564): target minimum, $500 balance and $35 minimum, expected $35.
   - No text says which of `statement_balance` and `due` a statement carrying both stands for (non-card bills), or that they are one figure (searched 02, 03, 05, 06, 07 for `statement balance|balance due|total due|amount due`).
   - Design copy: S3NOTES:320-322 "otherwise the statement balance, else the amount due (basis `statement`)".
   - Built: `statementAmount` (`decide.ts:280-287`). `minimum_due` target: minimum, else balance or due. `statement_balance` target: balance, else due. No target: balance, else due, else minimum. Observed: `[due 10000, statement_balance 12000]` and the reversed order both give 12000.

---

## Mission 5: who writes `Overlay.amountCents` / `effectiveDate`; constraints; overlays per `paymentId`

- Specified writer: the user's "Update" on a "Receipt differs from a payment you marked" card. 07 exercise 37 (07:562): the user enters $100, a $90 receipt arrives, the user taps "Update"; "BillTap's entry stays $100 in `billtap-v2.db`, and every surface shows one $90 payment and $10 due". Also 07:222 (`update_entry`), 07:193, 01:125, 05 SEQ-21 ("there is never a second one"), HANDOFF:508. Applied by `act` (S6, S3NOTES:24).
- Specified constraints: email evidence "never edits a synced record" and writes "an overlay keyed to that payment" (03:233); overlays are never synced (04:116); Disconnect strips links but keeps overlay effects, Delete email data removes overlays (04:218; 07:471-472). The store raises the bill, not the occurrence, for an Overlay (`src/store/effects.ts:119-121`), though HANDOFF:288 says "the occurrence of its user payment"; S2 left the occurrence to S6.
- Built writers: none for `amountCents` or `effectiveDate`. `put_overlay` has no amount or date field (`types.ts:200-208`). `applyChanges` (`state.ts:200-217`) creates an overlay with `status`, `failedOn`, `evidenceIds`, `decisionId: null`, then copies `amountCents` and `effectiveDate` from existing overlays of that `paymentId` whatever their status (`state.ts:209-213`). The confirming overlay of `R9.user_payment` carries neither (S3NOTES:520). `update_entry` exists only as a name (`records.ts:35`, `app/types.ts:25`, the Ask card's action list at `decide.ts:792`); nothing handles it. Combined view maps `effectiveDate` to `paidOn` and absent `status` to `confirmed` (`combine.ts:331-343`).
- Overlays per `paymentId`: no text limits the number, and the store does not (key is the record `id`; no uniqueness check in `kernel.ts` or `effects.ts`). Built: the engine's `put_overlay` removes existing overlays of that `paymentId` in the same failed/not-failed class (`state.ts:215`), so after an engine write there is at most one confirming and one failed overlay per payment (derived for engine writes only; another writer could add more). Readers tolerate several: `correctionFor` takes the latest amount and date by list order (`combine.ts:43-57`); `overlayFor` returns a failed one, else the last (`combine.ts:59-70`); A24 (S3NOTES:672-673) states "latest". Listing order is store key order (`CONTRACTS.md:124-125`) and decision-derived ids are hashes (DD-12), so "latest" by list position is not tied to write time (derived; not exercised).

---

## Mission 6: BillTap host uniqueness and `replaces`

**Status: trail cold for the host itself.** No web access and no local BillTap checkout (`find / -maxdepth 3 -iname 'BillTap*'` found only this module's workspace directories). `context/HOST-REFERENCE.md` says the host behavior is not yet investigated. Nothing below is a finding about BillTap.

Module-side material:
- Specified, unverified here: `OccurrenceKey` is "BillTap's opaque occurrence identifier" (HANDOFF:141; 07:69). P-1 (DECISIONS:60, marked verified there with citations `sourceTarget.ts:23-43`, `currentOccurrenceSlots.ts:59-67`, `billSourceCalendarParticipant.ts:146-175`): the id is unchanged by amount edits, deferral and one-time reschedules; after an anchor or frequency edit past occurrences keep theirs and upcoming ones are re-keyed "with no lineage link". DD-09 (DECISIONS:84): `replaces` is a proposed new field, required host obligation H-03, absent in BillTap today. No text states uniqueness of bill ids, keys, `dueDate` or payment ids within a read, or whether two occurrences may name the same key in `replaces`.
- Built assumptions: `occurrencesInOrder` sorts by `dueDate` then `key`, so equal due dates are tolerated (`relate.ts:48-51`); `entriesInOrder` by `paidOn` then `paymentId` (`relate.ts:57-60`). `.find` on `key` and `billId` takes the first match (`owner.ts:93`, `displace.ts:54,57`). `displace` picks the first occurrence in host list order whose `replaces` includes the displaced key (`displace.ts:59`, no sort); with two, the later is silently ignored and one move is produced (derived; not run). No code rejects duplicate keys, bill ids or payment ids. No fake host or adapter exists in `src/` (`ports/host.ts` is the port only).

Searches (three strategies): filesystem search for a BillTap checkout; `context/` and design copies for `unique|occurrence key|OccurrenceKey|replaces|lineage|H-0x`; module code for every consumer of `key`, `billId`, `paymentId`, `dueDate`, `replaces`. Settling observation: a read of BillTap at `e7a512b0aaf8094ba3b731859a12f80146a06fd5` covering the occurrence projection and payment records.

---

## Mission 7: `reportedFailures` order and bound

- **Order: none specified.** Enumerated mentions: `src/engine/types.ts:61-67,71-75`, S3NOTES:630, 639-643, 666 (A21), `decide.ts:70,269-271,1003`, `owner.ts:307-312,468`, `replay.ts:79`. S3NOTES:630: "failures read earlier that tied to no payment (`EngineState.reportedFailures`, new and optional; S6 supplies them)". The type comment (`types.ts:61-66`): failures, returns and cancellations "already read for the candidate bills, verified, that tied to no known payment (earlier decisions' claims; S6 supplies them while within 35 days of their effective date) ... Absent means none." The record is `{ billId, claim, observationId }`. No sort, de-duplication or tie-break is stated.
- **Bound: a window, not a count.** The only bound is "within 35 days of their effective date" (`types.ts:63-64`), a comment. No code enforces it on the list and there is no count cap (`decide.ts:66-72` passes the list through; `contextOf` keeps all entries of the candidate bills, `decide.ts:1003`). The 35 figure elsewhere is the watch-period ceiling (03:155) and lookbacks (`owner.ts:407`). How S6 decides a failure "tied to no known payment", and when one leaves the list, is not specified.
- **What order affects (built):** `reportedFailuresOf` concatenates this email's claims, then the same email's other-event claims, then `reportedFailures` in supplied order (`owner.ts:307-312`). The receipt rule takes the first match (`.find`, `owner.ts:468-473`) and derives the relation from that failure's `effectiveDate`, so with two matching failures of different dates supplied order can decide `failed_on_or_before` vs `failed_after` (derived; not run). The scheduled-notice use is order-free (`.some`, `decide.ts:269-272`). `applyChanges` does not change the list (`state.ts:224` spreads `...state`), so a failure decided earlier in the same email is seen through `emailClaims`. Stored `inputs.context.state.reportedFailures` keeps supplied order filtered by bill; replay checks only that it is an array (`replay.ts:79`).

---

## Cross-mission discoveries
1. Provisional ids (M1) and id-string comparisons (`owner.ts:383`, `combine.ts:91,219,221,329`, `displace.ts:61`) meet in stored `inputs.context.state`.
2. Several engine choices depend on array order where the specs give none: equal-rank claims (M4), two same-meaning amounts (M4), `reportedFailures` (M7), duplicate `bindings` views (M2), duplicate host keys and `replaces` (M6), overlay list position (M5). Each is first-match or last-wins over the supplied list.
3. `context/CONTRACTS.md:107-109` contradicts S3NOTES A5 and `records.ts:150-151` on whether `inputs` is schema-tightened.

## Partial or cold
- Mission 6: trail cold for the host (module-side findings given).
- Mission 3: observed in one scenario.
- Mission 1: whether renaming stored context ids changes replay is unresolved (settling observation named).

## Files written
- `/home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/28-plan2-c1f-gB/out/RESULT.md` (`verdict: partial`)
- `/home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/28-plan2-c1f-gB/out/FOLLOWUP.md` (item 1: BillTap host read at pinned commit; item 2: enumerate order-dependent sites in `src/`)
- `out/REPORT.md` was not written (write rejected); the report is this message.
- Disposable scratch only: `/tmp/ws-gB/` (including `/tmp/ws-gB/src/engine/__tests__/gBrepro.test.ts`, `gBorder.test.ts`), plus `/tmp/decide.orig.ts`.

Memory-relevant items learned: none of the stored memory about the user was needed for this task.
