# Group 4 research: order of arrival, recomputation, stored decisions (M13 to M16)

## 0. What was read, what was run

**Revision read:** application root `/home/claude/ep-src` at `baa5d7c9a2d40520cb320217923307745d285579`, clean. Paths below are relative to it unless they start with `ep-ref/` (`/home/claude/ep-ref/`). `spec/` means `context/specs/BillTap-Email-Payment-Detection/`.

**Checks on a disposable copy under `/tmp`:** `npm ci --ignore-scripts`; `npx jest` (35 suites, 1128 tests passed); `npm run typecheck` (passed). `npm run check` was not run. The application root was not changed.

**Probes** are in `out/probes/` (sources in `src/`, outputs in `results/` and `results_missing_neighbor/`). To rerun, copy `src/*` to `<copy>/src/probe/`. `p5`, `p6`, `p7` also need `git archive 1e2e58c src` unpacked into `src/probe/old/` (test folders removed). `p8` needs `src/probe/inst/`: a copy of `src/{core,records,ports,app,engine}` with a counter call added at the top of `resolveEvent`, `resolveCorrection`, `watchEnds`, `watchEndsFor`, `correctionWatchEnd`, `emailHeldByBilltap`, `decideUnit` and `contextOf`. Output paths are hard-coded to the temporary directory.

**Disclosures.** A line-count command over `git ls-files` printed "No such file" errors that listed file *names* under `items/FEAT-001-S3/fix-C18/` (tracked, absent from the working tree). No content under `items/` was read apart from this dispatch, and no `items/` history. The read of `AGENTS.md` ran past the Workers section.

### 0.1 The simulator used for M13 (all M13 results depend on it)

No code in the repository applies decisions to a store, answers cards, or supplies `EngineState.reportedFailures`. The probe (`probes/src/sim.ts`) therefore does this:

- **World:** one bill `bill-A`, fixed $100.00, monthly (`cycleDays` 30). Occurrences Oct (due 2026-10-15), Nov (11-15), Dec (12-15). September is deliberately absent. One binding `bnd-A1` rev 1, `autoLevel: 'auto'`, not on probation.
- **Claims:** verified accepted signer, fresh stamp, home zone America/New_York, amount $100.00 from a locator, `dateMeaning: 'payment'` (`'sent'` in one variant). Kinds `received`, `failed` (also `returned`, `cancelled` in set 8), `scheduled`, `statement`.
- **Each email** is one `decide` call. The next state is `applyChanges` over all its proposals. A user's "mark" adds a host payment to the occurrence (state `settled`).
- **Cards only accumulate.** The engine has no change kind that closes a card (`src/engine/types.ts:108-210`). No card is answered, so "final state" means state before any answer, and a receipt that was asked about is never stored.
- **`reportedFailures`:** model A (default) appends each verified correction decided with `link: 'none'`, following the type's comment (`src/engine/types.ts:61-67`). It never expires them. Model B supplies none.
- **Record ids** are renamed to content names (`att(date,conf)`). A rerun of sets 2 to 8 and set 1 with ids prefixed by arrival position gave identical state lines and class counts; only the printed order of card references differed. Pool order is `effectiveDate`, then id (`src/engine/owner.ts:382-385`).

Dates below are 2026, written MM-DD. **P** is a receipt, **C** a correction, **R** a replacement receipt, **St** a statement, **M** a user mark, **H** the host entry it creates, **A** the email attempt. "Class" means a group of date vectors whose final states and card sets have the same shape. All results in M13 are **observed runs**, not proofs over a class of inputs.

**Date bounds in this world** (needed to read the vectors): a P of 10-10 on Oct is watched to **10-25** (Nov's provisional opening is D−21); a P of 11-10 on Nov to **11-24**; on Dec (no next occurrence) to mark+35. A scheduled payment is matched within ±35 days of its date.

---

## M13. Final state, notice relations, cards and amounts in every arrival order (types A, I)

### M13.1 The path, and what changes state

1. `decide` canonicalizes the input, resolves each event's owner against the starting state to order the units, then resolves each event again against the state left by earlier units (`src/engine/decide.ts:168-207`).
2. A correction goes to `resolveCorrection` (`src/engine/owner.ts:624-709`):
   - Pool: the bill's attempts except `withdrawn` (625). An earlier binding revision only reaches its own attempts still in watch (626-628).
   - Identifier: confirmation number or schedule ID, **with no date bound at all** (629-631). Live ones are preferred over ended ones (632-634).
   - Otherwise equal amount and no conflicting number. A payment that went out must have `mark <= claim date <= watch end` (649, 653). One that never went out is matched within 35 days before and after; a `returned` only up to the claim date (650-656). A `cancelled` prefers scheduled ones (660-661).
   - Then host entries of equal (corrected) amount in watch, excluding those linked or paired with an attempt (664-674).
   - One match gives `link: 'one'`; several give `several` (676-696). None gives `same_email` (699-705) or `none` (706-708).
3. Rules (`src/engine/rules.ts:77-150`): `R6.several` (reconcile), `R6.already_ended` (ignore), `R6.failed.reopen/correct/reconcile`, `R6.cancelled.*`, `R6.open.alert`, `R6.not_contradicted`. A receipt dated on or before a failure it is tied to gets `R9.kept_as_evidence` (`rules.ts:181-182`).
4. State changes:

| Trigger | Before → after | Who observes |
|---|---|---|
| Auto receipt | no attempt → `accepted` attempt and allocation (`decide.ts:873-877`) | combined view, later decisions, returned proposal |
| Correction tied to an attempt | → `failed`/`cancelled`, `endedOn` = claim date; every allocation without `reversedAt` reversed (`decide.ts:387-399`) | same |
| …that is paired with a host entry | also `linkedPaymentId` set and a `failed` overlay on the entry (`decide.ts:391-405`) | same |
| Correction tied to a host entry | `failed` overlay only (`decide.ts:410-415`) | same |
| Correction of an already-ended attempt | only `attach_evidence` (`decide.ts:697-699`) | `evidenceIds` |
| Cycle effects | unclose, end hold, monitoring event (`decide.ts:1116-1123`) | returned effects |
| `reconcile`, `ask`, `alert`, `ignore` without a link | cards and effects may be returned; no payment record changes | returned proposal only |

The final consumers (screens, BillTap) are outside this repository. The amounts below are `combinedOf(occurrence).remainingCents`.

### M13.2 Set 1: two equal payments on neighboring occurrences, one correction each

P1 10-10 (Oct), P2 11-10 (Nov), C1 ∈ {10-09,10,11,23,24,25,26, 11-13,14,15}, C2 ∈ {11-09,10,11,23,24,25, 12-14,15,16}; all 24 orders.

**With identifiers** (C-1, C-2), model A: **all 90 date vectors behave the same.** 3 final states, 5 or 6 card sets:

| Share | Final state | Example order and relations |
|---|---|---|
| 12/24 | no attempt stored; Oct, Nov, Dec owe 100 | P2,C1,P1,C2: P2 `R9.ask` card `two_cycles[Oct,Nov]`; C1 `R6.open.alert[none]`; P1 `R9.ask[failed_after]`; C2 `R6.open.alert` |
| 10/24 | only P1 stored, failed | P1,C1,P2,C2: P1 `R9.auto`; C1 `R6.failed.reopen[one]`; P2 `R9.ask` two_cycles; C2 alert |
| 2/24 | P1 and P2 stored and failed | P1,P2,C1,C2 and P1,P2,C2,C1: both `R6.failed.reopen` |

C1 dated 10-09 fails the payment dated 10-10 (identifier route, `owner.ts:629-631`).

**Without identifiers**, model A: 2 to 3 states and 2 to 6 card sets per vector.

| C1 / C2 | States (share) |
|---|---|
| 10-10…10-25 / 11-10…11-24 | none stored (12/24) · P1 failed (10/24) · **both failed (2/24)** |
| 10-09 / 11-09 | none (12/24) · P1 accepted, Oct settled, C1 `R6.failed.reconcile` (9/24) · both accepted, two reconcile cards (3/24) |
| 10-26 / 11-10…11-24 | P1 accepted, Oct settled (20/24) · P2 failed, P1 accepted (4/24; C1 gets a reconcile card at Nov) |
| 11-13…15 / 11-10…11-23 | P1 only, accepted (22/24) · P2 `failed@<C1 date>` (P1,P2,C1,C2) · P2 `failed@<C2 date>` (P1,P2,C2,C1). The second correction gets `R6.already_ended`. **P1 is never failed; `endedOn` depends on order.** |

**Without `reportedFailures` (model B):** 2 to 6 states per vector (6 for C1 10-10…25 with C2 11-10…24). **`dateMeaning: 'sent'`:** same grid as `'payment'`. **Nov missing:** 2 to 9 states, 4 to 11 card sets.

**Both payments already stored, only the two corrections arriving** (60 vectors, 2 orders, `results/s1_stored.txt`): with identifiers one class, both orders give the same state (both failed, both Reopen) for every date, including dates before the payments. Without identifiers, 12 classes, **each with one final state for both orders**; notice relations or cards differ by order in some (for example C1=10-26 with C2=11-10: one order gives a reconcile card then a reopen, the other a reopen then `R6.open.alert`). Outcomes: (10-10…25, 11-10…24) both failed; (10-09, 11-09) two reconcile cards, nothing changes; C1 ≥ 11-10 fails **P2**, P1 stays settled; C2 ≥ 12-14 alerts at Dec.

### M13.3 Set 2: two equal payments on one occurrence, one correction each

P1 10-05, P2 10-12, both Oct.

**Stored first** (169 vectors over 10-04,05,06,11,12,13,24,25,26, 11-09,10,16,17): with identifiers one class. Without, 25 classes (16 with Oct only, where the watch is mark+35), **every class has one final state for both orders**.

| C1 / C2 | Result |
|---|---|
| 10-12 / 10-12 | both `R6.several`, nothing changes |
| 10-05 / 10-05 | P1 failed; the second notice `R6.already_ended`; **P2 stays** |
| 10-05 / 10-12 | P1 failed (`correct`); the other `R6.several` |
| 10-04 / 10-04 | both `R6.failed.reconcile`, nothing changes |
| 10-05 / 10-26 | both failed (10-26 is past P1's bound and inside P2's) |

**By receipts** (24 orders): the second receipt for a cycle gets `R9.ask[other_accepted]`, so only one payment is stored by Auto and which one depends on order. 3 to 9 states per vector (C1/C2 10-04/10-20: 5; 10-05/10-20: 7; 10-12/10-20: 9). Example: [P1,P2,C1,C2] ends with the 10-05 attempt failed, [P2,P1,C1,C2] with the 10-12 attempt failed.

### M13.4 Set 3: payment, correction, replacement, correction of the replacement

P 10-10, R 10-14 or 10-20; C1 ∈ {10-09,10,13,14,19,20,26}, C2 ∈ {10-13,14,20,22,26, 11-14,25}; 24 orders, model A.

| | R=10-14 | R=10-20 |
|---|---|---|
| no identifiers | 20 classes, 2–4 states | 25 classes, 2–7 states |
| identifiers | 12 classes | 12 classes |

Literal case, no identifiers, P 10-10, C1 10-13, R 10-14, C2 10-22 (4 states):

| Share | Order → relations | State |
|---|---|---|
| 12/24 | C1,P,R,C2: alert; `kept_as_evidence`; `ask[failed_after]`; alert | nothing stored |
| 6/24 | R,P,C1,C2: `auto`; `same_payment` (P becomes evidence on R); C1 reconcile; C2 reopen | only R's attempt, failed@10-22 |
| 3/24 | P,C1,R,C2 (chronological): reopen; `ask[failed_after]`; `already_ended` | P failed@10-13, R asked, never stored |
| 3/24 | P,R,C2,C1: `auto`; `same_payment`; reopen; `already_ended` | P failed@10-22 |

With identifiers (C-1, C-2; R 10-20), the chronological order stores and fails both in only 2 of 24 orders. Without `reportedFailures`, the case above has 5 states, two of them ending with Oct **settled** (both corrections arrive before both receipts: [C1,C2,R,P], [C1,C2,P,R]).

### M13.5 Set 4: a host entry and an email attempt for one transfer

A = receipt 10-11, M = mark H paid 10-10.

**One correction, three events, 6 orders**, no identifiers:

| C date | States | Representative results |
|---|---|---|
| 10-09 | 3 | every order leaves Oct settled; C is `R6.failed.reconcile` or alert |
| 10-10 | 4 | [A,M,C]: reconcile, Oct settled (H excluded as paired; A is dated after C) · [M,A,C] and [M,C,A]: `overlay(H,failed)`, Oct owes 100 |
| 10-11…10-24 (10-25 likewise) | 5 | [A,M,C]: A failed, `linkedPaymentId`=H, overlay: owes 100 · **[A,C,M]: A failed, H marked later counts: Oct settled** · [M,A,C]: `R9.user_payment` confirms H, then H failed, no attempt: owes 100 · [C,A,M]: nothing stored but H: settled · [M,C,A]: H failed, A evidence: owes 100 |
| ≥ 10-26 | 2 | alert; Oct settled |

With identifiers (on A and C): 4 to 5 states per vector. Two corrections (24 orders): up to 9 states per vector (10-11 with 10-12).

**Pair already stored, one correction**, no identifiers. "Linked" = `linkedPaymentId` only, or the DD-27 form (link, `mergedAt`, confirming overlay); both behaved like unlinked when both halves stand.

| Stored | 10-09 | 10-10 | 10-11…10-25 | ≥ 10-26 |
|---|---|---|---|---|
| both standing (any link) | reconcile | reconcile | A and H both failed | alert at Nov |
| A ended 10-12, H standing, **unlinked** | reconcile (H) | H overlay failed | **`R6.several`** (A and H as two) | alert |
| H ended, A standing, **unlinked** | reconcile | `already_ended` | **`R6.several`**; A stays accepted, Oct settled | alert |
| both ended, **unlinked** | | | **`R6.several`** | alert |
| both ended, linked | | | `already_ended` | alert |

With identifiers each configuration is one class regardless of date: a standing pair fails both halves; "A ended, H standing" gives `already_ended` and H keeps counting; "H ended, A standing" fails A.

Why an unlinked ended pair counts as two: `emailHeldByBilltap` pairs only `accepted` email payments (`src/engine/combine.ts:203-228`), and `pairOf` falls back to it when `linkedPaymentId` is absent (`decide.ts:381-385`).

### M13.6 Set 5: two equal transfers, one of them a host entry with an email attempt

X = H 10-10 + A 10-10 (linked or not). Y = email 11-10 (Nov), email 10-17 (Oct), host entry Nov, or host entry Oct. Both pairs stored; CX ∈ {10-09,10,11,24,26, 11-09,10,14,15}, CY ∈ {10-16,17,26, 11-10,24}; 2 orders.

- Linked and unlinked gave the same class counts.
- No identifiers: 12 classes (Y in Nov), 25 (Y in Oct). Both orders give the same state **except** CX ∈ {10-10,11,24} with CY ∈ {10-16,17}: both notices tie to X, `endedOn` is whichever was read first, and Y is never failed.
- Y by email in Nov: CX 10-26…11-09 with CY 10-16 → CY fails **X**, CX is reconciled; CX ≥ 11-10 → CX fails **Y** and CY fails **X** (crossed).
- With identifiers: Y email: 1 class; host Nov: 3; host Oct: 5. A CY with no number (meant for host K) dated 10-16/17 reaches pair X; K stays counted.

### M13.7 Set 6: with a statement ($0.00 and $100.00) between the events

Statement dates 10-12 and 10-20 (set 1 events) or 10-12 and 10-17 (set 3 events), only 6 correction vectors each (C1 ∈ {10-11,22,26} × C2 ∈ {11-12,25}; set 3: {10-10,13,19} × {10-14,22}). Set 1 + St, 120 orders: with $0.00, 3 to 5 states per vector; with $100.00, 2 to 3. Set 3 + St: 4 to 5 states, up to 45 relation sets.

Literal: P1 (C-1) 10-10, C1 (C-1) 10-22, $0.00 statement; 6 orders (`results/p4.txt`):

| Statement | Model | Result by order |
|---|---|---|
| 10-12 | A | Oct closed `nothing_due`, no payment stored (C1,P1,St · C1,St,P1 · St,P1,C1 · St,C1,P1) / Oct owes 100, attempt failed (P1,C1,St · P1,St,C1) |
| 10-12 | B | as above plus a third state: C1,P1,St → **Oct settled `nothing_due` with the attempt `accepted`** |
| 10-20 (closes Nov) | A | Oct owes 100 in all; attempt stored failed or not stored |
| 10-20 | B | Oct owes 100 (P1-first and St,P1,C1) / **Oct settled, attempt accepted** (C1,P1,St · C1,St,P1 · St,C1,P1) |

In one set-1 case (C1 10-22, C2 11-20, $0.00 dated 10-20, identifiers) 4 of 120 orders allocate P2 (11-10) to **Oct**, after the statement closed Nov.

### M13.8 Set 7: a second notice of one correction

N1 10-11; N2 ∈ {10-09,11,12,13,24,26, 11-14,15}.

| Stored | Result without identifiers |
|---|---|
| P1 10-10 only | always one state, P1 failed@10-11. N2 in 10-11…24 → `already_ended` + evidence; 10-09 → alert; ≥ 10-26 → alert at Nov |
| P1 + equal P2 10-12, same occurrence | N2=10-09 reconcile (P2); 10-11 `already_ended`; 10-12…24 `R6.several`; **10-26 → N2 fails P2**; ≥ 11-14 alert |
| P1 + equal P2 11-10 (Nov) | 10-11…24 `already_ended`; 10-26 reconcile card for P2; **≥ 11-14 → N2 fails P2** |
| host entry H only | 10-11…24 `already_ended`; otherwise alert |

- Other email, same email (two events), and one interpretation with `failed` + `returned` give the same states. In the last, the earlier date is decided first, so N2=10-09 yields a reconcile or alert before the reopen.
- The same observation decided again → `R6.already_ended`, no payment change.
- With identifiers: always `already_ended`. `endedOn` is the date of the notice read first (10-09 or 10-11).

### M13.9 Set 8: scheduled, cancelled before going out, withdrawn

**Set 1 form:** S scheduled (10-14, or 11-10 in Nov), P1 10-10, C1 10-12, CS = cancel, fail or return of S; schedule ID when identified. CS for S=10-14: {10-01,13,14,15, 11-17,18,19}; for S=11-10: {10-05,06, 11-09,10,11, 12-15,16}. The −35 bound of S=10-14 was not swept.

- No identifiers: 5–6 classes (S 10-14), 6 (S 11-10); 3 to 9 states per vector. With identifiers: 3 classes each.
- A failure C1 (10-12) read while S is stored ties **both** P1 and S (S is within 35 days) → `R6.several`, P1 not failed. Read before S, it fails P1. Example, CS 10-01: [S,P1,C1,CS] leaves P1 accepted; [P1,C1,S,CS] leaves P1 failed.
- A cancellation read before its schedule alerts with no link, and the later S is stored `scheduled` (CS 10-01: orders [C1,P1,CS,S] and, in the set 4 form with a host entry, [CS,S,M]).

**Set 4 form:** H (mark 10-14) and S (10-14) for one transfer, then CS. No identifiers: 3–5 classes, 2 to 4 states; identifiers: 3 classes. S then M then CS cancels the attempt and H stays counted (`R6.cancelled.correct`). M then S stores no attempt (S is evidence about H), and CS dated 10-14/15 then fails H by overlay.

**Withdrawn** W (10-10, allocation live or reversed) with later C and receipt P: one state per vector in both orders. C → `R6.open.alert[none]`; P → `R9.ask[other_accepted]` naming W. W is never changed. Excluded from corrections at `owner.ts:625`, still tied by receipts at `owner.ts:458-468`.

### M13.10 Neighboring occurrence missing

Sets 2 to 8 were rerun with Nov absent (`results_missing_neighbor/`). Fewer distinct classes in most sets (no Nov watch bound; mark+35 applies on Oct), and order dependence persists. Set 4 "both standing" goes from 3 date classes to 2. Set 8 withdrawn becomes one class. Set 5's host-entry-in-Nov variant and set 7's payment allocated to Nov are not meaningful there.

### M13.11 Joint consistency rules (type I)

**Couplings produced by the engine**
- `create_attempt` always comes with `allocate` (`decide.ts:873-877`, `979-985`).
- A correction ending an attempt reverses all allocations lacking `reversedAt` in the same change set (`decide.ts:393-399`). Its pair's overlay and `linkedPaymentId` come with it (`391-405`).
- A reschedule reverses, then allocates again only if one cycle owns it and the claim is current (`decide.ts:959-975`). So a **live attempt with every allocation reversed** is producible, and so are two reversed allocations with different `reversedAt`.
- Nothing returns `failed`/`cancelled` to a live lifecycle.

**Competition for one identity or capacity**
- Equal amounts inside overlapping watches compete for one notice; more than one candidate stops any change.
- One cycle takes one Auto receipt; a second asks.
- A correction with `link: 'none'` can, under model A, take the place of a later receipt, which is then never stored.
- A second notice dated outside the first payment's bound can fail a second payment (set 7).

**Histories that cannot be told apart from stored payment records**
- Correction read before its payment, versus neither received: no attempt, no allocation. Only the decision record and `reportedFailures` differ.
- Second notice from the same versus another email: the same attempts (only `evidenceIds` differ).
- Two different orders in one row of the tables above.

**Contradiction checked:** "final state is independent of order when payments are already stored and each gets one correction" held for sets 1 and 2 stored-first, and **failed** for set 5 (the `endedOn` cases).

### M13 reach, coverage, surprises

- **Observed:** every permutation of each listed event set over the listed date vectors, in the one world above. **Not covered:** other amounts, several bills or bindings, earlier-revision senders, probation, answered cards, `reportedFailures` expiry, set 6 at every bound, set 8's −35 bound for 10-14.
- **Coverage:** `src/engine/{owner,decide,relate,combine,rules,state,types,canonical,allocation,claimOrder}.ts`; probes p1–p4, p7, p9 and the missing-neighbor and arrival-id reruns.
- **Surprises:** receipt order alone decides whether a payment is stored (P2 first gets `two_cycles`), so most order differences start before any correction. The identifier route has no date bound. A correction dated far past a payment's watch can fail the *next* month's equal payment.

---

## M14. How a correction decision is stored and recomputed (types G, H)

### M14.1 Stored shape

`DecisionInputs = { version: 2, facts, context }` (`src/engine/types.ts:253-257`), context (`types.ts:260-279`):

| Field | Meaning |
|---|---|
| `eventIndex`, `eventKey`, `kind: 'claim'`, `claimKind` | which unit |
| `interpretations`, `otherEvents` | the stored claims; other events cut to the candidate bills' bindings (`decide.ts:1131-1148`) |
| `observation` `{id, location, setAside, sentAt?}` | |
| `copyOf`, `freshness`, `calendar` (closure lists only), `homeZone`, `now` | |
| `state` | the normalized `EngineState` the unit was evaluated against (`decide.ts:1128`) |
| `selectionState` | state at the event's first actual owner resolution, or `null` when equal (`decide.ts:1129-1130`) |

`state` holds `bindings, host, cycles, attempts, allocations, overlays, pending, reportedFailures?` (`types.ts:53-68`). `facts` for a correction include `role, probation, link, cycle, coverage, target, dateKnown, ended` plus common facts (`decide.ts:492-521`). **The chosen attempt or entry ids are not in `inputs`**; they are in the proposal's `owner` and `changes`, and replay derives them again.

- **Writer:** `decide.ts:601` (`contextOf`, `1127-1156`). One writer.
- **Readers:** `replayProposal` (`replay.ts:32-60`), `decodeDecisionInputs` (`replay.ts:78-88`).

### M14.2 Decoder, replay, comparison

- `decodeDecisionInputs` returns `null` unless the keys are exactly `version, facts, context`, `version === 2`, facts pass `checkFacts`, the context has exactly the 15 keys and state arrays exist (`replay.ts:69-87`). **Array elements are not validated** (pinned by `reviewCycle18.test.ts:1368`).
- `replayProposal` throws `replay: unsupported decision inputs version` for any other version (33), refuses malformed events (35), normalizes (36-37), resolves the owner again on `selectionState ?? state` (54-55), and throws if that does not yield exactly one unit of the recorded `eventKey` and claim kind (56-58). It then decides against `state` (59).
- `replay` returns `{outcome, ruleId, facts}` (26-29). **It takes no stored result and compares nothing.**

**What identifies the rules that produced a context:** nothing inside it. `version` names the envelope shape. `DecisionProposal` has no rules version (`types.ts:281-299`). The `Decision` record has `rulesVersion: str` (`src/records/records.ts:147`), but no `src/` code builds a `Decision` from an engine proposal. The banking calendar has a `version` string (`src/core/bankingCalendar.ts:110`) that is **not** stored in the context, although `context/CONTRACTS.md:81` and `ep-ref/08_HANDOFF.md:178-181` say every decision stores it and each deadline computed.

### M14.3 Consumers, and behavior on difference

| Consumer | Agreement | Difference |
|---|---|---|
| `replay` / `replayProposal` | returns the recomputation | **returns the new answer silently**; throws only on version, malformed evidence or unit mismatch |
| Tests `expectReplays` (`fixturesA.ts:303-314`, after every `run()`, `316-321`) | pass | fail on outcome or rule ID (facts, owner, changes not compared) |
| Tests `expectOrderFree` and `reviewCycle18` replay comparisons | pass | fail |
| Store commit | same `decisionId` and `contentDigest` → `already_applied` (`src/store/kernel.ts:200-209`) | other digest → `email_changed: identity` (206); partly stored set → throws (210). Compares supplied digests, not recomputations; no engine caller exists |
| Any application code | none in `src/` imports the engine | none |

### M14.4 Demonstration: same stored inputs, later code

`DecisionInputs` stayed at version 2 from `1e2e58c` (12-20) to `baa5d7c` (12-21) while `owner.ts`, `relate.ts`, `decide.ts` and `displace.ts` changed (`b8f1d77`, `2c14f48`, `f4aef30`, `baa5d7c`; `types.ts` and `facts.ts` did not). Observed (`probes/src/p6.test.ts`, `p5.test.ts`):

- P1 10-10; a $100.00 statement dated 10-18 (Nov); C1 failed 10-25.
  - `1e2e58c` `decide`: **`R6.open.alert`**, Nov, `link: none`, no changes.
  - Its `inputs` decode at HEAD, and HEAD replay returns **`R6.failed.reopen`**, Oct, `link: one`, `set_attempt_status` + `reverse_allocation`. No error.
  - The difference is `correctionWatchEnd` (`src/engine/relate.ts:133-146`), used at `owner.ts:642-645`.
- Over 142 small email sets, 4476 old-engine decisions replayed at HEAD: 4473 identical, 3 differ only in cards (`R6.several`). HEAD decisions replayed at HEAD: 4476 identical.

### M14.5 Shapes in history (hashes on `src/`)

| Version | Commits | Context difference |
|---|---|---|
| 1a | `d5667a3`, `41fcb67`, `27c5482`, `7f8cd93` | no `otherEvents`, `unitOwner`, `sentAt`, `eventKey`, `selectionState` |
| 1b | `728ec58` | + `otherEvents` |
| 1c | `e69c995`, `e3e2498`, `7142561` | + `unitOwner` |
| 1d | `55b9adb` … `d9f8ca0` | + `observation.sentAt` |
| 2 | `1e2e58c` … HEAD | + `eventKey`, `selectionState`; − `unitOwner` |

Fact domains also changed **while the version stayed 1**: `trust: 'mismatch'` (`41fcb67`), `ReceivedRelation` value `confirms_scheduled` and correction `ended` (`27c5482`), `link: 'same_email'` (`728ec58`), past-due `dateKnown` (`e69c995`), `paymentsHeld` (`e3e2498`), `state.reportedFailures` (`7142561`).

- **Readable now:** version 2 only. Version 1 decodes to `null` and replay throws (pinned, `reviewCycle18.test.ts:1355-1366`).
- **Stored in the repository:** none observed. The only store backend is in memory (`src/store/memory.ts`). The store-suite fixture writes `inputs: {}` (`src/testing/storeSuite.ts:149-154`), which decodes to `null`. `syntheticS71.json` holds `DecideInput` histories, not decision inputs. **All version 1 and 2 shapes are producible only**; what any device holds cannot be known from here.
- The governing notes still say `version: 1` (`ep-ref/S3-DESIGN-NOTES.md:435`, `481-484`) and describe `unitOwner` (A6, `:608`).

### M14.6 Execution, interruption, retry, re-decision

- `decide`, `replay` and `applyChanges` are synchronous and pure; no `async` or `await` in `src/engine`. An interrupted call returns nothing.
- Within one `decide`, each unit sees the state left by earlier units (`decide.ts:182-188`). Persisting those proposals is not implemented here.
- A store commit is all-or-nothing: writes go to a working copy and are passed to one `backend.commit` (`kernel.ts:530-532`).
- **Re-decision of an applied correction (observed, `p7`):** 533 corrections that had changed records, decided again from the same observation on the resulting state → all `R6.already_ended` (521 with `attach_evidence`, 12 with no change). `attach_evidence` does not duplicate an observation id (`state.ts:106-108`). This holds for the *same* observation; a *different* notice can change another payment (set 7).
- Governing text: applied, rejected, resolved and ignored decisions are never re-decided by `reevaluate` (`ep-ref/04_DECISIONS.md:101`); old decisions are never rewritten (`spec/04-Data-privacy-and-compliance.md:208`). Neither `reevaluate` nor supersession is implemented here.

### M14 reach, coverage, surprises

- **Enumerated:** writers and readers of `DecisionInputs`; version history of `types.ts` and `facts.ts`. **Observed:** the replay comparison and re-decision runs (their corpora are small). **Unresolved:** what deployed stores hold; how a proposal becomes a `Decision` record.
- **Coverage:** `src/engine/{replay,types,decide,state,index}.ts`, `src/records/records.ts`, `src/store/{kernel,memory,effects}.ts`, `src/testing/storeSuite.ts`, greps for `replay`, `decodeDecisionInputs`, `rulesVersion`, `VERSION`, engine imports outside `engine/`; `git show`/`log`/`archive` on `src/`.
- **Surprise:** replay can turn a recorded "alert, change nothing" into "reopen, reverse the allocation" with no signal.

---

## M15. Sharing of state, call counts, imports, purity (types E, B)

### M15.1 Who constructs, copies, mutates

| Holder | Made by | Lifetime | Mutation |
|---|---|---|---|
| caller's `DecideInput` | caller | caller's | not mutated; a deep-frozen input stays byte-identical (`reviewCycle18.test.ts:467-473`, `613-630`) |
| canonical input | `canonicalInput` (`canonical.ts:110-131`) | one `decide` | new sorted arrays |
| `state` | `stateOf` (`decide.ts:70-76`), then `applyChanges` | reassigned per unit (`decide.ts:183-188`) | `applyChanges` copies arrays and copies a record before writing it (`state.ts:50-73`), returns `canonicalState` (`227`) |
| trial `after` state | `correctionFacts` (`decide.ts:502`) | within facts | read only for coverage |
| `selectionState` | the `resolved` map (`decide.ts:180`, `190-196`) | one `decide` | none |
| `context.state`, `selectionState` | `contextOf` (`decide.ts:1127-1130`) | returned to caller | none |
| replay states | `canonicalContext` (`canonical.ts:133-142`) | one replay | none |

- **Not frozen** at run time. `readonly` is compile-time (`types.ts:53-68`). The only frozen engine object is the rule table (`rules.ts:211-212`).
- **Records are shared by reference** (observed, `p10`): `context.state.attempts[0] === input.attempts[0]`, same for allocations, and `context.now === input.now`; arrays, bindings and host bills are new objects. Neither side is frozen.
- No suspension points: nothing can be concurrent within a call, and nothing waits.

### M15.2 Caches, memos, indexes, identity comparisons

| Item | Key | Lifetime |
|---|---|---|
| `resolved` (`decide.ts:180`) → `{units, selectionState}` | `eventIndex` | one `decide`. **The one memo holding a state.** A primary claim's `link`, `attemptIds`, `paymentIds` and `occurrence` computed on `selectionState` are used unchanged against later `state`; only non-primary claims are resolved again (`decide.ts:563-577`, test at `571`) |
| `decided` (`181`) | `eventKey` | one `decide` |
| `selection === evaluation`, `selected === state` (`decide.ts:1129-1130`) | object identity, then `stableStringify` | one `contextOf` |
| `unit.claim === primaryClaim(...)` (`571`), `c !== claim` (`decide.ts:350`, `owner.ts:700`) | claim object identity | one call |
| `pairs` in `paymentCard` (`decide.ts:615`) | occurrence | one card |
| `sortByKey` text cache (`canonical.ts:41-42`) | element | one sort |
| lookup maps in `cycleFacts` (`combine.ts:282-300`), `heldByBilltap` (`207-210`) | ids | one call |
| `RULE_BY_ID` (`rules.ts:226`) | rule ID | module; not state |
| `closuresByYear` (`core/bankingCalendar.ts:112-119`) | year | one calendar object; not state |

Searches over `src/engine` and `src/core` for `WeakMap|WeakSet|memo|cache|Object.freeze|structuredClone` and for module-level `let`/`var`/`new Map` found nothing keyed on a state object or its arrays.

**Ordering readers assume.** `decide`, `applyChanges`, `replay` and `resolveOwner` (`owner.ts:114-119`) normalize first. Orders: bindings (id, revision), host bills, occurrences (dueDate, key), payments (paidOn, id), attempts, allocations and overlays by id (`canonical.ts:82-122`). Readers re-sort where order matters: `billAttempts` by (effectiveDate, id) (`owner.ts:382-385`), `occurrencesInOrder` and `entriesInOrder` (`relate.ts:49-61`), pairing by (date, id) (`combine.ts:218-223`). The first of several occurrences comes from attempts first, then entries (`owner.ts:688-689`).

### M15.3 How often, and on which state

Call sites: `watchEnds` — `owner.ts:627` (earlier revision), `717` (credit). `watchEndsFor` — via `watchEnds` (`relate.ts:110`), as `endpoint` (`owner.ts:642-645`), `watchedAt` (`331`), credit entries (`733`). `correctionWatchEnd` — only as `endpoint`, for `failed`/`returned`, `dateMeaning: 'payment'`, not earlier. `emailHeldByBilltap` — `owner.ts:667` and `decide.ts:375-378` (from `pairOf`, `381-385`, and `paymentCard`). The combined view uses the private `heldByBilltap` (`combine.ts:128`).

**Per correction that is its event's primary claim, per candidate binding:** `resolveCorrection` runs **twice** in `decide` (once on the starting state to order units, once on the state after earlier units) and **once** at replay (`selectionState ?? state`). As a non-primary claim: **once**, on the current state (`refineUnit`).

**Per `resolveCorrection` run:**
- `watchEnds`: one per pool attempt, only for an earlier revision.
- endpoint function: N_a + N_h, where N_a = attempts with equal amount, no conflicting number, gone out, dated on or before the claim; N_h = host entries of equal amount dated on or before it (zero if an identifier matched or a scheduled cancellation fits).
- `emailHeldByBilltap`: one per occurrence of the bill, under the same conditions as N_h. `pairOf` adds up to 2 per decision when the attempt has no `linkedPaymentId` (facts and changes); a several-card adds one per allocation occurrence.

**Observed per `decide` (`p8`, k occurrences, a attempts, h entries):**

| Case | resolveCorrection | endpoint | emailHeld | state |
|---|---|---|---|---|
| k3 a0 h0 | 2 | 0 | 6 | start |
| k3 a1 h0 | 2 | 2 | 8 | start |
| k3 a4 h0 | 2 | 8 | 7 | start |
| k3 a0 h3 | 2 | 6 | 6 | start |
| k3 a2 h3 (also k1, k6) | 2 | 10 | 7 (3, 13) | start |
| identifier match | 2 | 0 | 2 | start |
| two correction events, a1 | 4 | 4 | 15 | 3 on start, 1 after first unit |
| statement + failure in one event, a2 h3 | 1 | 5 | 4 | **after** the statement unit |
| receipt + failure in one event | 2 | 10 | 8 | start |

At replay the numbers are those of one resolution, on the recorded state. `watchEndsFor` replaces `correctionWatchEnd` for `cancelled` or `sent` with identical counts. Each endpoint call recomputes `combinedOf` (`relate.ts:80-96`, `140`); nothing is reused.

### M15.4 Imports and constraints

| Module | Value imports | Type-only |
|---|---|---|
| `owner.ts` | `combine`, `relate`, `canonical`, `claimOrder`, `core/civilDate` | `facts`, `types`, records, host, calendar |
| `relate.ts` (watch functions) | `allocation`, `combine`, `core/civilDate` | `facts`, `types` |
| `combine.ts` (pairing) | `allocation`, `core/civilDate`, `core/emailDerived` | `types`, `app/types` |
| `canonical.ts` | `claimOrder`, `core/digest` | `types`, **`displace`** |
| `claimOrder.ts` | none | records |
| `state.ts` | `canonical` | `types` |
| `decide.ts` | `owner`, `relate`, `combine`, `allocation`, `canonical`, `claimOrder`, `state`, `rules` | `facts`, `types` |
| `replay.ts` | `decide`, `owner`, `canonical`, `claimOrder`, `facts`, `core/bankingCalendar` | `types` |
| `displace.ts` | `canonical`, `allocation` | `types` |

No value-level cycle. `combine` imports neither `relate` nor `owner`; `relate` does not import `owner`. `relate.ts:98` re-exports two allocation functions. Public exports include `watchEnds`, `emailHeldByBilltap`, `resolveOwner` but not `watchEndsFor` or `correctionWatchEnd` (`index.ts`).

**Constraints:** `scripts/check.mjs:7-31` R1 (relative imports only), R3 (no AI packages), R4 (no ambient clock or randomness), R5 (no test imports), R6 (public-API exclusions), R7 (store construction). `tsc` strict settings (`tsconfig*.json`). Purity test `reviewCycle18.test.ts:613-630`. No ESLint configuration, and no rule on import cycles or which engine module may import which.

### M15 reach, coverage, surprises

- **Enumerated:** call sites, caches (by the searches named), imports of the listed modules. **Derived:** the count formulas. **Observed:** the table and aliasing.
- **Coverage:** `src/engine/*.ts`, `src/core/*.ts` (searches), `scripts/check.mjs` (rule header and greps), `package.json`, `tsconfig*.json`, `jest.config.js`.
- **Surprises:** resolution is cached across a state change while facts are recomputed; a failure sharing an event with a statement is resolved only once, after the statement; the context aliases caller records.

---

## M16. Governing text and tests (types B, C)

"Evaluated when/from what" records whether the text says so.

### M16.1 Start and end of a payment's watch

| Rule | Location | As of / from which records |
|---|---|---|
| Watch follows any paid mark (Auto, assumed, recorded, manual); lasts to the later of the next window opening and mark+14, at most 35 days | `spec/03-Decisions-and-scheduling.md:155` | silent |
| End = `min(M+35, max(nextWindowOpen, M+14))`, M = effective date; S3 decides whether a claim's date is inside, S4 when checks stop | `ep-ref/S3-DESIGN-NOTES.md:28-31` | silent |
| No next occurrence in the read → M+35 | same, A7 (`:492`) | "in the read" (the host read) |
| Window opens at the verified statement date, else the later of the day after the previous paid mark and D−21 (monthly) or D−round(0.7×cycle) | `spec/03:141`; `ep-ref/04_DECISIONS.md:128` (DD-31) | depends on statement and previous mark; silent on as-of |
| Earlier sender is read for corrections until the watch ends | `spec/03:133`; notes `:297-299` | silent |
| Watch end is a protection-removing deadline, anchored time; "still watched" otherwise | `ep-ref/08_HANDOFF.md:453` | anchored time |
| Deadlines and calendar version are stored, never recomputed by newer code | `ep-ref/08_HANDOFF.md:178-181`, `context/CONTRACTS.md:81` | stored with the decision |

- **Silence:** none of the permitted texts mentions a provisional-opening extension for corrections; the code has one (`relate.ts:133-146`, comment only). Searched `provisional`, `correction range`, `watch period`.
- **Silence:** none says whether the watch is computed from current records or as they stood at the mark.
- No difference between texts on the formula.

### M16.2 Eligibility for an amount match

| Rule | Location | As of / records |
|---|---|---|
| Failed/returned matched by confirmation number, or amount and date "when exactly one **accepted** payment fits" | `spec/03:157` | silent; "date" not defined there |
| More than one fit → Reconcile; also none on a closed cycle | `spec/03:158`, `:69` | silent |
| Matched against existing attempts and allocations in any cycle, open or closed, including earlier revisions | `spec/03:122` | existing records |
| Original: identifier, else accepted (or scheduled, for cancel/fail) equal amount, dated on or before, **within 35 days**, no conflicting number | notes `:297-303` | state the claim saw (§8, `:435-438`) |
| Scheduled: within 35 days **either side** | notes A19(1) `:601-602` | |
| Accepted email or user payment: within **that payment's watch period** ("replacing the flat 35-day lookback"); entry and attempt count once; known set = stored attempts, entries, same-email payments and failures, earlier unmatched failures | notes A21 `:623-647` | the known payments listed |
| Already failed or cancelled payments are matched as before they ended | notes A22(1) `:648-653` | |
| A return reaches only a payment whose date has come | notes A23(2) `:659-666` | |
| A claim's number that names no email payment rules out no entry | notes A22(2) | |
| An entry is matched at its amount and date after the user's correction | notes A23(4) `:668-670` | current overlays |

**Differences:** (a) `spec/03:157` speaks of accepted payments only; A19 adds scheduled and A22 adds ended ones. (b) notes §4 says 35 days; A21 in the same file replaces it. (c) Whether an ended payment counts toward "exactly one fits": the spec is silent. (d) **No text puts a date bound on an identifier match**, and none says there is none.

### M16.3 Finality of a failed payment

| Rule | Location |
|---|---|
| Failed and cancelled are final and keep the date they took effect | `spec/03:15`, `:157`; `spec/04:111` |
| A later receipt tied to it (number, or amount within 5 days) is evidence if dated on or before the failure; after it, asks | `spec/03:157`; notes E2 `:221-224`; A21(2) |
| A second notice is kept as evidence | A22(1) |
| A notice naming a failed or cancelled payment never restores it | A21(3) `:642-643` |
| Scenarios | `spec/05:343` SEQ-02, `:376` SEQ-35, `:380` SEQ-39, `:381` SEQ-40 |

**Silence:** which date stands when two notices of one failure give different dates. The code keeps the one read first (set 7). "Effective date" is kept, not the date of reading.

### M16.4 Arrival order

| Rule | Location |
|---|---|
| "Arrival order never decides what happened to the money." Claims keep effective, sent and observed times | `spec/03:21` |
| Same effective date: return/failure wins over receipt, whichever arrived last | `spec/03:159` |
| Which search found an email never changes the owner | `spec/03:130` |
| A notice never changes a schedule if sent before the notice it rests on | A22(3) |
| Failure and receipt relation uses the stored-payment watch rule so reading order decides nothing | A23(3) |
| Older statement evidence changes nothing about a balance | A27(1) |
| Host order of entries never decides | A30, A31 |
| A payment effective on or before a $0.00 statement and failed after it is owed whichever order statement and failure are read | `ep-ref/D-014.md:13-14` |
| A return dated only by sent time, after the statement, goes to Reconcile | `spec/03:161` |

**Differences:** D-014 (a proposed rule) states that `spec/03`'s Statement row closes on an explicit $0.00 without its condition. `spec/03:161`'s sent-date rule is paired with a test that "retains the pinned order dependence" (`reviewCycle18.test.ts:2289-2299`), against the general statement at `:21`. The texts do not say what `reportedFailures` retention means for `:21`; the only "35 days" for it is a code comment (`types.ts:61-67`).

### M16.5 Entries that are one transfer

| Rule | Location | As of / records |
|---|---|---|
| One attempt per transfer; a manual mark is an attempt | `spec/03:15` | |
| Receipt for same cycle and amount within 5 days of a mark attaches | `spec/03:33` | the mark |
| A BillTap payment landing later is linked (`linkedPaymentId`, `mergedAt`, confirming overlay) by `reevaluate` | `ep-ref/04_DECISIONS.md:102` (DD-27) | at re-evaluation |
| Linked pair: a correction resolved to A (number or same-payment test) fails A and overlays P; count once **whether or not the link is recorded** | `04_DECISIONS.md:105` (DD-30); `08_HANDOFF.md:486` | same-payment test before the link |
| The failure records `linkedPaymentId` and the failed overlay | notes A4 `:478-480` | at failure |
| Pairing order (date, id), earliest eligible | notes A7 `:488-491` | |
| `i_paid` payments are never merged or counted once with what was counted then | `04_DECISIONS.md:136` (DD-34) | as of that decision |

**Silence:** whether an **unlinked** pair remains one transfer after one half has ended. The code counts two (M13.5). `mergedAt` has no writer in `src/` (DD-27 linking is not built here).

### M16.6 Tests, fixtures, property checks

**Fixtures:** `fixturesA.ts`, `fixturesB.ts`, `syntheticS71.json` (used at `reviewCycle18.test.ts:985`).

**Property checks:**
- `expectReplays` (`fixturesA.ts:303-314`): each proposal replays, directly and after JSON and decode, to the same outcome and rule ID. Run after every `run()` (`316-321`).
- `expectOrderFree` with `permute.ts`: **supply order** of every collection does not change decisions or replay. It does not vary **arrival order** of emails.
- `outcomeTable.test.ts:198-222` with `oracle.ts`: enumerates every facts combination (corrections included): exactly one first-match outcome satisfying its row or a recorded exception; overlaps equal the recorded list; no stale exception; every claim rule reachable; settlement-end row only from its facts.

Few tests vary arrival order across separate emails: `reviewCycle18.test.ts:2278` (same result both ways), `2289` (pins a difference), and `reviewCycle7.test.ts:48` (a receipt after its return, via `reportedFailures`, records no payment).

**Enumeration method.** The suite was run with flags on the engine; a test is listed if `resolveCorrection` ran (**c**), a watch function ran (**w**), or a failed/cancelled attempt or failed overlay was in a state read (**e**). 308 of 1128 tests. "e" alone is broader than "pairing with an ended payment". The list is in the Appendix: test line, flags, title, asserted literals (expected values only; the asserted expressions, per line, are in `probes/m16/tests-with-source-lines.txt`), and the rules emitted for correction claims. Parameterized tests repeat their line. All passed.

### M16 reach, coverage, surprises

- **Enumerated:** tests that reached the instrumented functions. **Read:** rules from the files below; only the passages matching the topics were read, not every document end to end.
- **Coverage:** `spec/01` to `05` (grep and passages), `context/{CONTRACTS,MODULE,SCOPE,HOST-REFERENCE,SETUP}.md` (grep), `ep-ref/{S3-DESIGN-NOTES,08_HANDOFF,04_DECISIONS,D-014}.md` (grep and passages), `src/engine/__tests__/`.
- **Surprises:** no test found that permutes email arrival for corrections of equal payments; the flat 35-day rule still stands in notes §4.

---

## Cross-mission discoveries

1. **Order dependence starts at storage.** Whether an attempt exists at all depends on receipt order and on who supplies `reportedFailures` (M13), which no code here does.
2. **The same inputs give different decisions across revisions at one version** (M14), through the newest watch rule, which no permitted text describes (M16).
3. **Resolution is taken from an earlier state than facts** (M15), and replay reproduces that through `selectionState` (M14).
4. **Producibility of the state shapes** (the shared table), from the change sites above:

| Shape | Producible here? By what |
|---|---|
| S1 | yes, Auto receipt |
| S2, S3 | yes, correction |
| S4 (several allocations, one `reversedAt`) | no change set produces two unreversed allocations of one attempt (allocate sites `decide.ts:854, 877, 973, 985`, each on a new or emptied attempt). Would need separate decisions with identical device instants. A test builds a live + suspended pair by hand (`reviewCycle18.test.ts:358-377`) |
| S5 | yes, reschedule then correction (`p9`) |
| S6 | `suspendedAt` + `reversedAt`: yes by `displace` then correction. `mergedAt`: **no writer** |
| S7 | "no allocation": no. "none reversed by the correction": yes, after a reschedule that placed none. "none with `reversedAt`": no |
| S8 | scheduled live, failed, cancelled: yes |
| S9 | **no writer** of `withdrawn` (type and schema only, `records.ts:115`) |
| S10, S11 | yes (`R9.user_payment`; correction of an entry or pair) |
| S12 | unlinked: yes. Explicit link before any failure: no writer. Link set at failure: yes (A4) |
| S13 | yes |

## Partial or trail-cold missions

None is cold. Stated limits, with what would settle each:

- **M13** is observed over one bill and chosen dates. Not settled: other worlds; set 6 at every bound; answered cards; `reportedFailures` expiry. A caller that answers cards and supplies `reportedFailures` (not in this repository) would settle what is reachable.
- **M14**: what stored data exists, and how proposals become `Decision` records, cannot be observed here. A store adapter or device data would settle it.

## Appendix: M16 test list

Format: `line [flags] title => asserted literals {emits rules}`.


#### src/engine/__tests__/combined.test.ts (31)
121 [e] [S-41][CYC-41][EX-29] base X, C1 returned Oct 28 (already in the balance): owe => {owed:10000,rem:1000,settled:false,counted:{att-; {status:failed,endedOn:2026-10-28}
121 [e] [S-41][CYC-41][EX-29] base X, C2 returned Nov 4 (adds $50.00 back): owes 6000 => {owed:10000,rem:6000,settled:false,counted:{att-; {status:failed,endedOn:2026-11-04}
121 [e] [S-41][CYC-41][EX-29] base X, C3 returned on the statement date itself: owes 1 => {owed:10000,rem:1000,settled:false,counted:{att-; {status:failed,endedOn:2026-11-01}
121 [e] [S-41][CYC-41][EX-29] base Y, C1 returned Oct 28 (already in the balance): owe => {owed:10000,rem:0,settled:true,counted:{att-2:50; {status:failed,endedOn:2026-10-28}
121 [e] [S-41][CYC-41][EX-29] base Y, C2 returned Nov 4 (adds $50.00 back): owes 5000 => {owed:10000,rem:5000,settled:false,counted:{att-; {status:failed,endedOn:2026-11-04}
121 [e] [S-41][CYC-41][EX-29] base Y, C3 returned on the statement date itself: owes 0 => {owed:10000,rem:0,settled:true,counted:{att-2:50; {status:failed,endedOn:2026-11-01}
196 [e] [S-43][EX-33] before Disconnect: $70.00 due; the failed payment keeps Nov 4 wi => {owed:10000,rem:7000,settled:false,counted:{att-; {status:failed,endedOn:2026-11-04,amountCents:50
204 [e] [S-43][EX-33] after Disconnect: still $70.00 due, deep-equal to before => {owed:10000,rem:7000,settled:false,counted:{att-; {owedCents:10000,remainingCents:7000,settled:fal; {status:failed,endedOn:2026-11-04,amountCents:50
224 [e] [S-44][EX-34][DD-30] the failed overlay on the user's entry leaves $50.00 due, => {owed:10000,rem:5000,settled:false,counted:{pay-; {sample:{paymentId:pay-2,status:failed,failedOn:; {status:failed,endedOn:2026-11-04,linkedTo:pay-2
272 [e] [S-45][EX-34] D: "It didn't go through" keeps $50.00 due => {owed:10000,rem:5000,settled:false,counted:{pay-
378 [e] [S-49][DD-45] C: pay-2 failed: owes 5000 => {owed:10000,rem:5000,settled:false,counted:{pay-; 10000
378 [e] [S-49][DD-45] E: both: owes 7000 => {owed:10000,rem:7000,settled:false,counted:{pay-; 10000
378 [e] [S-49][DD-45] F: remaining 9000 with pay-1 failed, capped at owed: owes 10000 => {owed:10000,rem:10000,settled:false,counted:{pay; 10000
394 [e] [S-50][C4a] A: a failed $100.00 settling payment: $100.00 due; it stays in his => {owed:10000,rem:10000,settled:false,counted:{},f; {sample:{paymentId:pay-1,status:failed,failedOn:
400 [e] [S-50][C4a] B: a failed $60.00 settling payment with a $40.00 email payment: $ => {owed:10000,rem:6000,settled:false,counted:{att-
501 [e] [S-53][C4a] A: a failed overlay on P: $40.00 due => {owed:10000,rem:4000,settled:false,counted:{att-
506 [e] [S-53][C4a][DD-30] B: its linked pair failed and the failed overlay written: $ => {owed:10000,rem:4000,settled:false,counted:{att-
511 [e] [S-53][C4a][DD-30] C: its linked pair failed, no overlay yet: $40.00 due => {owed:10000,rem:4000,settled:false,counted:{att-
540 [e] [S-54][C4a] A: the $60.00 returned: $60.00 due; att-1 shown failed, endedOn Oc => {owed:10000,rem:6000,settled:false,counted:{pay-; {status:failed,endedOn:2026-10-20}
562 [e] [S-54][C4a] D: the $60.00 dated P's own day, returned: $60.00 due => {owed:10000,rem:6000,settled:false,counted:{pay-
570 [e] [S-54][C4a] undo and return give the same figure => 6000
586 [e] [S-55][C4a] A: an earlier $60.00 cancelled: $60.00 due => {owed:10000,flagged:[],basis:billtap,rem:6000,se
639 [e] [S-56][C4a] A: a later email payment failed: $0.00 => {owed:10000,rem:0,settled:true,flagged:[],notYet
647 [e] [S-56][C4a] B: a later BillTap payment failed: $0.00 => {owed:10000,rem:0,settled:true,flagged:[],notYet
678 [e] [S-57][C4a] A: a $60.00 dated before P, failed before P was entered: $60.00 du => {owed:10000,rem:6000,settled:false,counted:{pay-
688 [e] [S-57][C4a] B: control, the failed payment dated after P: $0.00 => {rem:0,settled:true,counted:{pay-1:4000},notYet:
856 [e] [S-65][C7] O1's rows: att-1 at its allocation, att-2 failed, att-6 linked; no  => {ref:att-1,amountCents:3000,paidOn:2026-10-05,st; {ref:att-2,amountCents:3000,paidOn:2026-10-08,st; {ref:att-6,amountCents:4000,paidOn:2026-10-10,st
868 [e] [S-65][C7] O1: withdrawnPayments, needsPlacing and scheduled => [{ref:att-4,amountCents:1500,effectiveDate:2026-; [{ref:att-5,amountCents:6000,paidOn:2026-10-02,s; {amountCents:3500,on:2026-10-25}
880 [e] [S-65][C7] O1 combined: $30.00 due, counted pay-9 and att-1 at $30.00 => {owed:10000,rem:3000,settled:false,counted:{pay-
887 [e] [S-65][C7] O2: att-1's $20.00 row, att-5 to place, nothing scheduled; combined => {ref:att-1,amountCents:2000,paidOn:2026-10-05,st; [{ref:att-5,amountCents:6000,paidOn:2026-10-02,s
899 [e] [S-65][C7] a payment's rows across occurrences never sum above its amount => 5000

#### src/engine/__tests__/decideCombined.test.ts (17)
84 [ce] [S-67][DD-30] A: the return of att-1 is reopen (R6.failed.reopen), coverage un => R6.failed.reopen; {role:returned,link:one,cycle:closed,dateKnown:t; reopen; [[payment_reopened,high]]  {emits R6.failed.reopen}
84 [ce] [S-67][DD-30] B: the return of att-1 is reopen (R6.failed.reopen), coverage un => R6.failed.reopen; {role:returned,link:one,cycle:closed,dateKnown:t; reopen; [[payment_reopened,high]]  {emits R6.failed.reopen}
84 [ce] [S-67][DD-30] C-A: the return of att-1 is correct (R6.failed.correct), coverag => R6.failed.correct; {role:returned,link:one,cycle:closed,dateKnown:t; correct; [[payment_corrected,medium]]  {emits R6.failed.correct}
84 [ce] [S-67][DD-30] C-B: the return of att-1 is correct (R6.failed.correct), coverag => R6.failed.correct; {role:returned,link:one,cycle:closed,dateKnown:t; correct; [[payment_corrected,medium]]  {emits R6.failed.correct}
84 [ce] [S-67][DD-30] D: the return of att-1 is correct (R6.failed.correct), coverage  => R6.failed.correct; {role:returned,link:one,cycle:closed,dateKnown:t; correct; [[payment_corrected,medium]]  {emits R6.failed.correct}
99 [ce] [S-67][DD-30] A: att-1 failed on Oct 20, al-1 reversed; pay-1's overlay reads  => {sample:{kind:set_attempt_status,attempt:{id:att; {sample:{kind:reverse_allocation,allocationId:al; {sample:{status:failed,failedOn:2026-10-20},inve  {emits R6.failed.reopen}
99 [ce] [S-67][DD-30] B: att-1 failed on Oct 20, al-1 reversed; pay-1's overlay reads  => {sample:{kind:set_attempt_status,attempt:{id:att; {sample:{kind:reverse_allocation,allocationId:al; {sample:{status:failed,failedOn:2026-10-20},inve  {emits R6.failed.reopen}
99 [ce] [S-67][DD-30] C-A: att-1 failed on Oct 20, al-1 reversed; pay-1's overlay read => {sample:{kind:set_attempt_status,attempt:{id:att; {sample:{kind:reverse_allocation,allocationId:al; {sample:{status:failed,failedOn:2026-10-20},inve  {emits R6.failed.correct}
99 [ce] [S-67][DD-30] C-B: att-1 failed on Oct 20, al-1 reversed; pay-1's overlay read => {sample:{kind:set_attempt_status,attempt:{id:att; {sample:{kind:reverse_allocation,allocationId:al; {sample:{status:failed,failedOn:2026-10-20},inve  {emits R6.failed.correct}
99 [ce] [S-67][DD-30] D: att-1 failed on Oct 20, al-1 reversed; no overlay on pay-1 (n => {sample:{kind:set_attempt_status,attempt:{id:att; {sample:{kind:reverse_allocation,allocationId:al  {emits R6.failed.correct}
110 [ce] [S-67][DD-30] A: the combined view after owes 4000 => {rem:4000,settled:false,counted:{att-2:6000},tot  {emits R6.failed.reopen}
110 [ce] [S-67][DD-30] B: the combined view after owes 4000 => {rem:4000,settled:false,counted:{att-2:6000},tot  {emits R6.failed.reopen}
110 [ce] [S-67][DD-30] C-A: the combined view after owes 0 => {rem:0,settled:true,counted:{att-2:6000,att-3:45  {emits R6.failed.correct}
110 [ce] [S-67][DD-30] C-B: the combined view after owes 0 => {rem:0,settled:true,counted:{att-2:6000,att-3:45  {emits R6.failed.correct}
110 [ce] [S-67][DD-30] D: the combined view after owes 0 => {rem:0,settled:true,counted:{pay-1:4000,att-2:60  {emits R6.failed.correct}
117 [ce] [S-67][DD-30] A and B: the same outcome and post-state figures with or without => {outcome:reopen,ruleId:R6.failed.reopen,figures:  {emits R6.failed.reopen}
117 [ce] [S-67][DD-30] C-A and C-B: the same outcome and post-state figures with or wit => {outcome:correct,ruleId:R6.failed.correct,figure  {emits R6.failed.correct}

#### src/engine/__tests__/decideCorrections.test.ts (12)
34 [ce] [S-07][CYC-13][MN-57][MN-03] a verified return in spam tied by C-101 reopens O => {outcome:reopen,result:applied,ruleId:R6.failed.; 0:returned; {billId:bill-A,occurrence:bill-A@2026-10-07}; {sample:{attempt:{id:att-1},lifecycle:fail  {emits R6.failed.reopen}
57 [cwe] [S-08][CYC-14][MN-01][MN-57] a verified failure of the scheduled payment alert => {outcome:alert,result:applied,ruleId:R6.open.ale; 0:failed; {billId:bill-A,occurrence:bill-A@2026-10-07}; {sample:{occurrence:bill-A@2026-10-07},inver  {emits R6.open.alert}
96 [ce] [S-09][CYC-15][MN-07][MN-02] A: an unverified return in spam is ignored and ch => {outcome:ignore,result:ignored,ruleId:R2.spam}  {emits R2.spam}
117 [ce] [S-09][CYC-15][MN-02] C: an unverified return in the inbox goes to Review with => {outcome:review,result:reviewed,ruleId:R5.review; {billId:bill-A,occurrence:bill-A@2026-10-07}; {kind:failure_unverified,priority:medium,verifie  {emits R5.review}
137 [cwe] [S-10][CYC-16][MN-57] a verified return reopens October and demotes nothing => {outcome:reopen,result:applied,ruleId:R6.failed.; 0:returned; {billId:bill-A,occurrence:bill-A@2026-10-07}; {sample:{attempt:{id:att-1},lifecycle:fail  {emits R6.failed.reopen}
202 [ce] [S-16][CYC-31][MN-57] cancelling the assumed payment by schedule ID reopens Oc => {outcome:reopen,result:applied,ruleId:R6.cancell; 0:cancelled; {billId:bill-A,occurrence:bill-A@2026-10-07}; {sample:{attempt:{id:att-1},lifecycle:can  {emits R6.cancelled.reopen}
224 [c] [S-17][CYC-33][MN-57] a return tied to no payment on a closed cycle reconciles => {outcome:reconcile,result:asked,ruleId:R6.failed; 0:returned; {kind:owner,binding:{bindingId:bnd-A1,revision:1; {kind:which_payment_failed,priority:me  {emits R6.failed.reconcile}
252 [ce] [S-21][CYC-38][MN-57] A: the return reopens October and leaves November untouc => {outcome:reopen,result:applied,ruleId:R6.failed.; 0:returned; {billId:bill-A,occurrence:bill-A@2026-10-07}; {sample:{attempt:{id:att-1},lifecycle:fail  {emits R6.failed.reopen}
303 [ce] [S-24][SEQ-01][MN-03][MN-57] A: the return is evaluated on its own and reopens => {outcome:reopen,result:applied,ruleId:R6.failed.; 0:returned; {billId:bill-A,occurrence:bill-A@2026-10-07}; {sample:{attempt:{id:att-1},lifecycle:fail  {emits R6.failed.reopen}
321 [ce] [S-24][SEQ-01] B: the same return email seen again is a copy and changes nothi => {outcome:ignore,result:ignored,ruleId:R1.copy}  {emits R1.copy}
343 [ce] [S-25][SEQ-02][MN-04][MN-57] the late failure corrects A and the bill stays pa => {outcome:correct,result:applied,ruleId:R6.failed; 0:failed; {billId:bill-A,occurrence:bill-A@2026-10-07}; {sample:{attempt:{id:att-A},lifecycle:failed  {emits R6.failed.correct}
373 [ce] [S-35][SEQ-40][MN-57] the return is decided first and reopens October; the new => {outcome:reopen,result:applied,ruleId:R6.failed.; 1:returned; {billId:bill-A,occurrence:bill-A@2026-10-07}; {sample:{attempt:{id:att-1},lifecycle:fail  {emits R6.failed.reopen}

#### src/engine/__tests__/decideOutcomes.test.ts (7)
673 [e] [S-33][SEQ-35][MN-67] the late receipt is kept as evidence and writes no chang => {outcome:ignore,result:ignored,ruleId:R9.kept_as; {billId:bill-A,occurrence:bill-A@2026-10-07}
710 [e] [S-34][SEQ-39][MN-67] A: a receipt dated 2026-10-01, on or before the failure, => {outcome:ignore,result:ignored,ruleId:R9.kept_as; {billId:bill-A,occurrence:bill-A@2026-10-07}
710 [e] [S-34][SEQ-39][MN-67] B: a receipt dated 2026-10-03, on or before the failure, => {outcome:ignore,result:ignored,ruleId:R9.kept_as; {billId:bill-A,occurrence:bill-A@2026-10-07}
720 [e] [S-34][SEQ-39][MN-67] C: a receipt naming C-1 dated after the failure asks whe => {outcome:ask,result:asked,ruleId:R9.ask}; {billId:bill-A,occurrence:bill-A@2026-10-07}; {kind:receipt_after_return,priority:medium,verif; 8999; 2026-1
752 [w] [S-39][MN-13][MN-01] A: a verified credit matching att-1 asks whether October  => {outcome:ask,result:asked,ruleId:R4.credit.ask}; {billId:bill-A,occurrence:bill-A@2026-10-07}; {kind:refund_matches,priority:medium,verified:tr
766 [w] [S-39][MN-13][MN-01][MN-02] C: a credit that does not match, or is not verifie => {outcome:ignore,result:ignored,ruleId:R4.credit.
766 [w] [S-39][MN-13][MN-01][MN-02] E: a credit that does not match, or is not verifie => {outcome:ignore,result:ignored,ruleId:R4.credit.

#### src/engine/__tests__/reviewCycle1.test.ts (5)
95 [e] [03 "Watch period"][E19] a receipt after the user's own payment failed asks, a => receipt_after_return
125 [ce] [SEQ-35][03 "Same day"] a return and a receipt for the same payment in one eve => 10000  {emits R6.failed.reopen}
143 [ce] [03 "Failed and cancelled are final"] a second notice for a payment already fa => (no literal value; see source)  {emits R6.already_ended}
172 [c] [04 "Three replay promises"] another bill's cancellation in the same email nev => (no literal value; see source)  {emits R6.open.alert}
187 [w] [S3 notes item 16] a later proposal refers to a record an earlier one created  => false

#### src/engine/__tests__/reviewCycle10.test.ts (1)
26 [cwe] [03 "Failed and cancelled are final"] a second notice of its failure is kept a => false  {emits R6.failed.reopen,R6.already_ended}

#### src/engine/__tests__/reviewCycle15.test.ts (2)
69 [e] [03 "Balance as of the statement": "a return dated after the statement adds it => 20000
114 [e] [03 Auto row: "the cycle has no other accepted payment"] a failed entry is no  => false; true

#### src/engine/__tests__/reviewCycle16.test.ts (6)
54 [cwe] [03 "Balance as of the statement": "a return dated after the statement adds it => true; reopen; {settled:false,remainingCents:10000}  {emits R6.failed.reopen}
62 [cwe] [03 "Balance as of the statement": "one dated on or before it is already in th => true; correct; {settled:true,remainingCents:0}  {emits R6.failed.correct}
69 [cwe] [03 "Balance as of the statement": "sent later, its date can't be told, and it => true; reconcile  {emits R6.date_unknown}
74 [cwe] [03 "Failed and cancelled are final"; E5; Reopen row] a cancellation of the ac => true; reopen; {settled:false,remainingCents:10000}  {emits R6.cancelled.accepted}
81 [cwe] [03 "Balance as of the statement": a date that can't be told goes to Reconcile => true; reconcile  {emits R6.date_unknown}
134 [e] [03 "Balance as of the statement"; DD-06: one row per payment] it is one row,  => 10000

#### src/engine/__tests__/reviewCycle17.test.ts (10)
48 [cwe] [03 "Balance as of the statement": a date that can't be told goes to Reconcile => reconcile  {emits R6.date_unknown}
54 [cwe] [03 "Balance as of the statement": "sent later, its date can't be told, and it => reconcile  {emits R6.date_unknown}
58 [ce] [03 Reopen row: "a cancellation of a scheduled or assumed payment on a closed  => !R6.date_unknown  {emits R6.cancelled.correct}
86 [e] [03 "Possible match": "Ask when it could belong to more than one payment"] it  => false
93 [e] [principle 3: "The same email, rules and stored verdict always give the same r => {outcome:ask,ruleId:R9.ask,changes:[],cards:[{ki
99 [e] [03 "Watch period": a receipt dated on or before the failure is kept as eviden => R9.kept_as_evidence
107 [cwe] [03 Reconcile row: "nothing changes until answered"] a cancellation sent to Re => reconcile; false; true  {emits R6.date_unknown}
145 [w] [principle 3] a credit that could refund either entry is decided the same in e => {outcome:ask,ruleId:R4.credit.ask,changes:[],car
149 [w] [03 rule 4: a verified credit matching a payment asks; "Possible match"] a cre => (no literal value; see source)
155 [w] [03 rule 4] a credit that could refund one entry only asks about that one => (no literal value; see source)

#### src/engine/__tests__/reviewCycle18.test.ts (189)
111 [cwe] [C18-1a][DD-09 "the open email state of a replaced key moves to the replacing  => reopen; {settled:false,remainingCents:10000}; {from:bill-A@2026-11-15,to:bill-A@2026-11-16}; {kind:reallocate,allocationId:d1-0:1,occurrence:; [{ref:d  {emits R6.failed.reopen}
144 [e] [C18-1b][DD-09; HANDOFF C4a settle table] a replaced key whose only email stat => {settled:false,remainingCents:6000}; {from:bill-A@2026-11-05,to:bill-A@2026-11-06}
319 [e] the decision's occurrence and the failed row are B, reversed last (ids al-a/al => bill-A@2026-11-12; [{ref:att-1,status:failed,amountCents:10000}]
319 [e] the decision's occurrence and the failed row are B, reversed last (ids al-a/al => bill-A@2026-11-12; [{ref:att-1,status:failed,amountCents:10000}]
319 [e] the decision's occurrence and the failed row are B, reversed last (ids al-z/al => bill-A@2026-11-12; [{ref:att-1,status:failed,amountCents:10000}]
319 [e] the decision's occurrence and the failed row are B, reversed last (ids al-z/al => bill-A@2026-11-12; [{ref:att-1,status:failed,amountCents:10000}]
358 [ce] the allocation never suspended holds the failed row (S id above L's, L first) => 2026-11-03T15:00:00.000Z; reversed; [{ref:att-1,status:failed,amountCents:6000}]; bill-A@2026-10-15  {emits R6.open.alert}
358 [ce] the allocation never suspended holds the failed row (S id above L's, S first) => 2026-11-03T15:00:00.000Z; reversed; [{ref:att-1,status:failed,amountCents:6000}]; bill-A@2026-10-15  {emits R6.open.alert}
358 [ce] the allocation never suspended holds the failed row (S id below L's, L first) => 2026-11-03T15:00:00.000Z; reversed; [{ref:att-1,status:failed,amountCents:6000}]; bill-A@2026-10-15  {emits R6.open.alert}
358 [ce] the allocation never suspended holds the failed row (S id below L's, S first) => 2026-11-03T15:00:00.000Z; reversed; [{ref:att-1,status:failed,amountCents:6000}]; bill-A@2026-10-15  {emits R6.open.alert}
503 [cwe] [C18-3c][03 "A failure tied to a payment"; claimAmount] a failure stating a ba => [{subject:{kind:claim,eventKey:0:failed,observat  {emits R6.failed.reopen}
530 [w] [C18-3e][03 "Credits"; claimAmount] a credit stating a paid and a credit amoun => 10000; [{subject:{kind:claim,eventKey:0:credit,observat
541 [cwe] [C18-3f][B2: of a failure and a return in one interpretation the earlier-dated => [failed,returned]; 2026-10-12; [{subject:{kind:claim,eventKey:0:failed,observat  {emits R6.failed.reopen,R6.already_ended}
570 [c] [C18-3h][04 "Three replay promises"] a stored decision replays to its recorded => {outcome:ignore,ruleId:R6.same_email,facts:{trig; {outcome:ask,ruleId:R9.ask,facts:{trigger:claim,; {outcome:notice,ruleId:R8.notice,facts:{trigger:  {emits R6.same_email}
935 [w] C4 credit requires the credit meaning or independent named payment => R4.credit.ask; {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ask,ruleId:R4.credit.ask,facts:{trigger; {subject:{kind:claim,eventKey:0:cre
952 [cwe] F1 correction cardinality and identifier precedence => R6.failed.reopen; {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reopen,ruleId:R6.failed.reopen,facts:{t; {subject:{kind:claim,eventKey:0:  {emits R6.failed.reopen}
952 [cwe] F2 correction cardinality and identifier precedence => R6.failed.reopen; {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reopen,ruleId:R6.failed.reopen,facts:{t; {subject:{kind:claim,eventKey:0:  {emits R6.failed.reopen}
952 [cwe] F2z correction cardinality and identifier precedence => R6.open.alert; {version:2,facts:{trigger:claim,trust:verified_a; {outcome:alert,ruleId:R6.open.alert,facts:{trigg; {subject:{kind:claim,eventKey:0:fai  {emits R6.open.alert}
952 [c] F3 correction cardinality and identifier precedence => R6.failed.reconcile; {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reconcile,ruleId:R6.failed.reconcile,fa; {subject:{kind:claim,eventKey  {emits R6.failed.reconcile}
952 [c] F4 correction cardinality and identifier precedence => R6.failed.reconcile; {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reconcile,ruleId:R6.failed.reconcile,fa; {subject:{kind:claim,eventKey  {emits R6.failed.reconcile}
952 [cwe] F5 correction cardinality and identifier precedence => R6.failed.reopen; {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reopen,ruleId:R6.failed.reopen,facts:{t; {subject:{kind:claim,eventKey:0:  {emits R6.failed.reopen}
952 [cwe] F6 correction cardinality and identifier precedence => R6.failed.reopen; {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reopen,ruleId:R6.failed.reopen,facts:{t; {subject:{kind:claim,eventKey:0:  {emits R6.failed.reopen}
952 [ce] F7 correction cardinality and identifier precedence => R6.failed.reopen; {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reopen,ruleId:R6.failed.reopen,facts:{t; {subject:{kind:claim,eventKey:0:  {emits R6.failed.reopen}
952 [ce] F8 correction cardinality and identifier precedence => R6.failed.reopen; {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reopen,ruleId:R6.failed.reopen,facts:{t; {subject:{kind:claim,eventKey:0:  {emits R6.failed.reopen}
952 [c] F9 correction cardinality and identifier precedence => R6.failed.reconcile; {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reconcile,ruleId:R6.failed.reconcile,fa; {subject:{kind:claim,eventKey  {emits R6.failed.reconcile}
952 [ce] F10 correction cardinality and identifier precedence => R6.open.alert; {version:2,facts:{trigger:claim,trust:verified_a; {outcome:alert,ruleId:R6.open.alert,facts:{trigg; {subject:{kind:claim,eventKey:0:can  {emits R6.open.alert}
1012 [ce] O1 correction rank, then date and kind, preserves the first ending => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reopen,ruleId:R6.failed.reopen,facts:{t; {subject:{kind:claim,eventKey:0:failed,observati;   {emits R6.failed.reopen,R6.already_ended}
1012 [ce] O6 correction rank, then date and kind, preserves the first ending => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reopen,ruleId:R6.failed.reopen,facts:{t; {subject:{kind:claim,eventKey:0:failed,observati;   {emits R6.failed.reopen,R6.already_ended}
1100 [ce] [C18-11b/c] first actual resolution includes earlier provisional writes; a gai => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:auto,ruleId:R9.auto,facts:{trigger:clai; {subject:{kind:claim,eventKey:0:received,observa;   {emits R6.failed.reopen}
1123 [cwe] [C18-11c–e] exact S-71 I invocation identity => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reconcile,ruleId:R6.date_unknown,facts:; {subject:{kind:claim,eventKey:0:failed,observati;   {emits R6.date_unknown}
1123 [ce] [C18-11c–e] exact S-71 I invocation primary => R6.already_ended; {version:2,facts:{trigger:claim,trust:verified_a; {outcome:statement,ruleId:R7.statement,facts:{tr; {subject:{kind:claim,eventKey:0:  {emits R6.failed.reopen,R6.already_ended}
1270 [e] [C18-11g] global joins cross preserve every competitor and duplicate => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ignore,ruleId:R9.kept_as_evidence,facts; {subject:{kind:claim,eventKey:0:received,observa; 
1270 [e] [C18-11g] global joins key preserve every competitor and duplicate => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:auto,ruleId:R9.user_payment,facts:{trig; {subject:{kind:claim,eventKey:0:received,observa; 
1270 [e] [C18-11g] global joins kind preserve every competitor and duplicate => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:auto,ruleId:R9.user_payment,facts:{trig; {subject:{kind:claim,eventKey:0:received,observa; 
1270 [e] [C18-11g] global joins occ preserve every competitor and duplicate => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ignore,ruleId:R9.kept_as_evidence,facts; {subject:{kind:claim,eventKey:0:received,observa; 
1270 [e] [C18-11g] global joins pending preserve every competitor and duplicate => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ignore,ruleId:R9.kept_as_evidence,facts; {subject:{kind:claim,eventKey:0:received,observa; 
1270 [e] [C18-11g] global joins attempt preserve every competitor and duplicate => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ignore,ruleId:R9.kept_as_evidence,facts; {subject:{kind:claim,eventKey:0:received,observa; 
1270 [e] [C18-11g] global joins holder preserve every competitor and duplicate => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ignore,ruleId:R9.kept_as_evidence,facts; {subject:{kind:claim,eventKey:0:received,observa; 
1270 [ce] [C18-11g] global joins linked preserve every competitor and duplicate => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:alert,ruleId:R6.open.alert,facts:{trigg; {subject:{kind:claim,eventKey:0:failed,observati;   {emits R6.open.alert}
1625 [e] E: exact ended receipt excludes the withdrawn amount tie => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ask,ruleId:R9.ask,facts:{trigger:claim,; {subject:{kind:claim,eventKey:0:received,observa; 
1631 [e] F: the inclusive five-day ended tie joins the withdrawn group => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ask,ruleId:R9.ask,facts:{trigger:claim,; {subject:{kind:claim,eventKey:0:received,observa; 
1634 [e] G2: only exactly numbered ended/withdrawn members join => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ask,ruleId:R9.ask,facts:{trigger:claim,; {subject:{kind:claim,eventKey:0:received,observa; 
1691 [w] A: all report dates count, with no invented payment IDs => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ask,ruleId:R9.ask,facts:{trigger:claim,; {subject:{kind:claim,eventKey:0:received,observa; 
1691 [w] B: all report dates count, with no invented payment IDs => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ignore,ruleId:R9.kept_as_evidence,facts; {subject:{kind:claim,eventKey:0:received,observa; 
1699 [e] C: ended number group includes both dates (att-a, att-b) => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ask,ruleId:R9.ask,facts:{trigger:claim,; {subject:{kind:claim,eventKey:0:received,observa; 
1699 [e] C: ended number group includes both dates (aa, zz) => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ask,ruleId:R9.ask,facts:{trigger:claim,; {subject:{kind:claim,eventKey:0:received,observa; 
1699 [e] C: ended number group includes both dates (zz, aa) => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ask,ruleId:R9.ask,facts:{trigger:claim,; {subject:{kind:claim,eventKey:0:received,observa; 
1705 [we] D/D2: Oct 3 reported return contributes a date beside a single attempt ended O => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ask,ruleId:R9.ask,facts:{trigger:claim,; {subject:{kind:claim,eventKey:0:received,observa; 
1705 [we] D/D2: Oct 3 reported return contributes a date beside a single attempt ended O => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ask,ruleId:R9.ask,facts:{trigger:claim,; {subject:{kind:claim,eventKey:0:received,observa; 
1709 [cwe] E: return first, one linked transfer and one reversal (one event) => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reopen,ruleId:R6.failed.reopen,facts:{t; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.failed.reopen}
1709 [cwe] E: return first, one linked transfer and one reversal (separate events) => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reopen,ruleId:R6.failed.reopen,facts:{t; {subject:{kind:claim,eventKey:1:returned,observa;   {emits R6.failed.reopen}
1732 [c] F2: named receipt/return, all supply orders (one event) => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ignore,ruleId:R6.same_email,facts:{trig; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.same_email}
1732 [c] F2: named receipt/return, all supply orders (separate events) => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ignore,ruleId:R6.same_email,facts:{trig; {subject:{kind:claim,eventKey:1:returned,observa;   {emits R6.same_email}
1746 [c] F2: independently permute both event and claim arrays with stable roles and id => [[R6.same_email,bill-A@2026-10-07],[R9.kept_as_e; {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ignore,ruleId:R6.same_email,facts:{trig;   {emits R6.same_email}
1768 [e] F3/F4: exact report number and amount-only failed attempt both count (Oct 8) => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ask,ruleId:R9.ask,facts:{trigger:claim,; {subject:{kind:claim,eventKey:0:received,observa; 
1768 [e] F3/F4: exact report number and amount-only failed attempt both count (Oct 14) => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ignore,ruleId:R9.kept_as_evidence,facts; {subject:{kind:claim,eventKey:0:received,observa; 
1792 [e] G1: keyless members and missing end dates survive selection => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ask,ruleId:R9.ask,facts:{trigger:claim,; {subject:{kind:claim,eventKey:0:received,observa; 
1792 [e] G2: keyless members and missing end dates survive selection => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ask,ruleId:R9.ask,facts:{trigger:claim,; {subject:{kind:claim,eventKey:0:received,observa; 
1792 [e] G1 no host: keyless members and missing end dates survive selection => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ask,ruleId:R9.ask,facts:{trigger:claim,; {subject:{kind:claim,eventKey:0:received,observa; 
1792 [e] G2 no host: keyless members and missing end dates survive selection => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ask,ruleId:R9.ask,facts:{trigger:claim,; {subject:{kind:claim,eventKey:0:received,observa; 
1792 [e] G3: keyless members and missing end dates survive selection => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ignore,ruleId:R9.no_owner,facts:{trigge; {subject:{kind:claim,eventKey:0:owner,observatio; 
1792 [e] G4: keyless members and missing end dates survive selection => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ask,ruleId:R9.ask,facts:{trigger:claim,; {subject:{kind:claim,eventKey:0:received,observa; 
1792 [e] G4 no host: keyless members and missing end dates survive selection => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ask,ruleId:R9.ask,facts:{trigger:claim,; {subject:{kind:claim,eventKey:0:received,observa; 
1826 [w] A: whole selected group retained, anchor may be the second payment => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ask,ruleId:R4.credit.ask,facts:{trigger; {subject:{kind:claim,eventKey:0:credit,observati; 
1826 [w] B: whole selected group retained, anchor may be the second payment => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ask,ruleId:R4.credit.ask,facts:{trigger; {subject:{kind:claim,eventKey:0:credit,observati; 
1832 [w] D1: single email fit, other amounts and host entries excluded => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ask,ruleId:R4.credit.ask,facts:{trigger; {subject:{kind:claim,eventKey:0:credit,observati; 
1838 [w] L: home-only credit ignore, no writes => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ignore,ruleId:R4.credit.ignore,facts:{t; {subject:{kind:claim,eventKey:0:credit,observati; 
1853 [w] H1: all exact members keyless, matching host transfer wins over the unrelated  => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ask,ruleId:R4.credit.ask,facts:{trigger; {subject:{kind:claim,eventKey:0:credit,observati; 
1870 [w] J: two binding interpretations of one bill still Ignore (original) => several; [bill-A@2026-10-07,bill-A@2026-10-07]; {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ignore,ruleId:R4.credit.ignore,facts:{t; {s
1870 [w] J: two binding interpretations of one bill still Ignore (home-only second read => several; [bill-A@2026-10-07,bill-A@2026-11-07]; {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ignore,ruleId:R4.credit.ignore,facts:{t; {s
1891 [cw] P1: link-several correction, both named payments and owner options (verified) => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reconcile,ruleId:R6.several,facts:{trig; {subject:{kind:claim,eventKey:0:failed,observati;   {emits R6.several}
1891 [cw] P1: link-several correction, both named payments and owner options (unsigned) => {version:2,facts:{trigger:claim,trust:unverified; {outcome:review,ruleId:R5.review,facts:{trigger:; {subject:{kind:claim,eventKey:0:failed,observati;   {emits R5.review}
1902 [c] P2: distinct bindings render a single selectable bill/cycle (failed) => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reconcile,ruleId:R6.several,facts:{trig; {subject:{kind:claim,eventKey:0:owner,observatio;   {emits R6.several}
1902 [c] P2: distinct bindings render a single selectable bill/cycle (unverified failur => {version:2,facts:{trigger:claim,trust:unverified; {outcome:review,ruleId:R5.review,facts:{trigger:; {subject:{kind:claim,eventKey:0:owner,observatio;   {emits R5.review}
1919 [w] P5: two host entries project both cycles, preserving dated O ownership and sor => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ask,ruleId:R4.credit.ask,facts:{trigger; {subject:{kind:claim,eventKey:0:credit,observati; 
1931 [cw] P6: same host identity on both rows contributes two cycles and one payment ID => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reconcile,ruleId:R6.several,facts:{trig; {subject:{kind:claim,eventKey:0:failed,observati;   {emits R6.several}
2046 [ce] A: replacement balances, both arrival orders and original transfers => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reopen,ruleId:R6.failed.reopen,facts:{t; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.failed.reopen,R6.open.alert}
2046 [ce] B: replacement balances, both arrival orders and original transfers => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reopen,ruleId:R6.failed.reopen,facts:{t; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.failed.reopen,R6.open.alert}
2046 [ce] C: replacement balances, both arrival orders and original transfers => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:correct,ruleId:R6.failed.correct,facts:; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.failed.correct,R6.open.alert}
2046 [ce] D: replacement balances, both arrival orders and original transfers => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reopen,ruleId:R6.failed.reopen,facts:{t; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.failed.reopen,R6.open.alert}
2069 [ce] E: repeating a reopened zero keeps its add-back => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reopen,ruleId:R6.failed.reopen,facts:{t; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.failed.reopen}
2084 [ce] G: older statement preserves the balance date and original end => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:alert,ruleId:R6.open.alert,facts:{trigg; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.open.alert}
2084 [ce] G: newer amountless statement preserves the balance date and original end => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:alert,ruleId:R6.open.alert,facts:{trigg; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.open.alert}
2135 [cwe] H: dated zero and the same transfer ending on Oct 23 or Oct 25 in either order => [0,10000,true]; {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reopen,ruleId:R6.failed.reopen,facts:{t; {subject:{kind:claim,eventKey:0:re  {emits R6.failed.reopen}
2135 [cwe] E: dated zero and the same transfer ending on Oct 23 or Oct 25 in either order => [0,10000,true]; {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reopen,ruleId:R6.failed.reopen,facts:{t; {subject:{kind:claim,eventKey:0:re  {emits R6.failed.reopen}
2135 [cwe] P: dated zero and the same transfer ending on Oct 23 or Oct 25 in either order => [0,10000,true]; {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reopen,ruleId:R6.failed.reopen,facts:{t; {subject:{kind:claim,eventKey:0:re  {emits R6.failed.reopen}
2135 [cwe] I: dated zero and the same transfer ending on Oct 23 or Oct 25 in either order => [0,10000,true]; {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reopen,ruleId:R6.failed.reopen,facts:{t; {subject:{kind:claim,eventKey:0:re  {emits R6.failed.reopen}
2170 [cwe] P-before: inclusive payment and strict end cutoffs => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reopen,ruleId:R6.failed.reopen,facts:{t; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.failed.reopen}
2170 [cwe] P-on: inclusive payment and strict end cutoffs => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reopen,ruleId:R6.failed.reopen,facts:{t; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.failed.reopen}
2170 [cwe] P-after: inclusive payment and strict end cutoffs => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reopen,ruleId:R6.failed.reopen,facts:{t; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.failed.reopen,R6.failed.correct}
2170 [cwe] F-before: inclusive payment and strict end cutoffs => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reopen,ruleId:R6.failed.reopen,facts:{t; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.failed.reopen,R6.failed.correct}
2170 [cwe] F-on: inclusive payment and strict end cutoffs => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reopen,ruleId:R6.failed.reopen,facts:{t; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.failed.reopen,R6.failed.correct}
2170 [cwe] F-after: inclusive payment and strict end cutoffs => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reopen,ruleId:R6.failed.reopen,facts:{t; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.failed.reopen}
2246 [ce] both orders, dated statement first=false => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reopen,ruleId:R6.failed.reopen,facts:{t; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.failed.reopen}
2246 [ce] both orders, dated statement first=true => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:statement,ruleId:R7.statement,facts:{tr; {subject:{kind:claim,eventKey:0:statement,observ;   {emits R6.failed.reopen}
2272 [e] existing hold ends exactly when remaining is zero, return already applied=true => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:statement,ruleId:R7.statement,facts:{tr; {subject:{kind:claim,eventKey:0:statement,observ; 
2278 [cwe] an older closed date cannot cover a newer zero after a return, statement first => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:correct,ruleId:R6.failed.correct,facts:; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.failed.correct}
2278 [cwe] an older closed date cannot cover a newer zero after a return, statement first => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:statement,ruleId:R7.statement,facts:{tr; {subject:{kind:claim,eventKey:0:statement,observ;   {emits R6.failed.reopen}
2289 [ce] a sent-date return retains the pinned order dependence, statement first=false => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reopen,ruleId:R6.failed.reopen,facts:{t; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.failed.reopen}
2289 [ce] a sent-date return retains the pinned order dependence, statement first=true => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:statement,ruleId:R7.statement,facts:{tr; {subject:{kind:claim,eventKey:0:statement,observ;   {emits R6.date_unknown}
2304 [e] Q-statement-after-end: use admitted date independently of observation time => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:statement,ruleId:R7.statement,facts:{tr; {subject:{kind:claim,eventKey:0:statement,observ; 
2304 [e] Q-sent-after-end: use admitted date independently of observation time => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:statement,ruleId:R7.statement,facts:{tr; {subject:{kind:claim,eventKey:0:statement,observ; 
2304 [e] Q-due-only-after-end: use admitted date independently of observation time => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:statement,ruleId:R7.statement,facts:{tr; {subject:{kind:claim,eventKey:0:statement,observ; 
2304 [e] Q-statement-before-end: use admitted date independently of observation time => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:statement,ruleId:R7.statement,facts:{tr; {subject:{kind:claim,eventKey:0:statement,observ; 
2304 [e] Q-sent-before-end: use admitted date independently of observation time => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:statement,ruleId:R7.statement,facts:{tr; {subject:{kind:claim,eventKey:0:statement,observ; 
2304 [e] Q-sent-prior-basis: use admitted date independently of observation time => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:statement,ruleId:R7.statement,facts:{tr; {subject:{kind:claim,eventKey:0:statement,observ; 
2304 [e] Q-due-prior-basis: use admitted date independently of observation time => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:statement,ruleId:R7.statement,facts:{tr; {subject:{kind:claim,eventKey:0:statement,observ; 
2398 [w] M endpoint arithmetic for ordinary and correction watch => 2026-10-24; 2026-10-25
2398 [w] W-later endpoint arithmetic for ordinary and correction watch => 2026-11-05
2398 [w] minimum14 endpoint arithmetic for ordinary and correction watch => 2026-10-24
2398 [w] cap35 endpoint arithmetic for ordinary and correction watch => 2026-10-24; 2026-11-14
2398 [w] nonmonthly-down endpoint arithmetic for ordinary and correction watch => 2026-10-24; 2026-10-28
2398 [w] nonmonthly-up endpoint arithmetic for ordinary and correction watch => 2026-10-24; 2026-10-28
2398 [w] canceled-next endpoint arithmetic for ordinary and correction watch => 2026-10-24
2398 [w] no-next endpoint arithmetic for ordinary and correction watch => 2026-11-14
2403 [w] missing K or bill endpoint arithmetic preserves the ordinary 35-day cap => 2026-11-14
2411 [cwe] M inclusive/exclusive dates through decide and replay => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reopen,ruleId:R6.failed.reopen,facts:{t; {subject:{kind:claim,eventKey:0:failed,observati;   {emits R6.failed.reopen,R6.failed.reconcile,R6.open.alert}
2411 [cwe] W-later inclusive/exclusive dates through decide and replay => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reopen,ruleId:R6.failed.reopen,facts:{t; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.failed.reopen,R6.open.alert}
2411 [cwe] minimum14 inclusive/exclusive dates through decide and replay => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reopen,ruleId:R6.failed.reopen,facts:{t; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.failed.reopen,R6.open.alert}
2411 [cwe] cap35 inclusive/exclusive dates through decide and replay => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reopen,ruleId:R6.failed.reopen,facts:{t; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.failed.reopen,R6.open.alert}
2411 [cwe] nonmonthly-down inclusive/exclusive dates through decide and replay => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reopen,ruleId:R6.failed.reopen,facts:{t; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.failed.reopen,R6.open.alert}
2411 [cwe] nonmonthly-up inclusive/exclusive dates through decide and replay => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reopen,ruleId:R6.failed.reopen,facts:{t; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.failed.reopen,R6.open.alert}
2411 [cwe] canceled-next inclusive/exclusive dates through decide and replay => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reopen,ruleId:R6.failed.reopen,facts:{t; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.failed.reopen,R6.open.alert}
2411 [cwe] no-next inclusive/exclusive dates through decide and replay => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reopen,ruleId:R6.failed.reopen,facts:{t; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.failed.reopen,R6.failed.reconcile}
2421 [cwe] M inclusive Oct 25, exclusive Oct 26, one H transfer => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reopen,ruleId:R6.failed.reopen,facts:{t; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.failed.reopen,R6.open.alert}
2421 [cwe] M inclusive Oct 25, exclusive Oct 26, one E transfer => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reopen,ruleId:R6.failed.reopen,facts:{t; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.failed.reopen,R6.open.alert}
2421 [cwe] M inclusive Oct 25, exclusive Oct 26, one P transfer => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reopen,ruleId:R6.failed.reopen,facts:{t; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.failed.reopen,R6.open.alert}
2421 [cwe] M inclusive Oct 25, exclusive Oct 26, one I transfer => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reopen,ruleId:R6.failed.reopen,facts:{t; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.failed.reopen,R6.open.alert}
2444 [cwe] floor-open: Nov 01 counted payment raises the cutoff to Nov 02 => [5000,15000,false]; {version:2,facts:{trigger:claim,trust:verified_a; {outcome:alert,ruleId:R6.open.alert,facts:{trigg; {subject:{kind:claim,eventKey:  {emits R6.open.alert}
2444 [cwe] floor-settled: Nov 01 counted payment raises the cutoff to Nov 02 => [0,15000,true]; {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reopen,ruleId:R6.failed.reopen,facts:{t; {subject:{kind:claim,eventKey:0:re  {emits R6.failed.reopen,R6.open.alert}
2444 [cwe] floor-pair: Nov 01 counted payment raises the cutoff to Nov 02 => [5000,15000,false]; {version:2,facts:{trigger:claim,trust:verified_a; {outcome:alert,ruleId:R6.open.alert,facts:{trigg; {subject:{kind:claim,eventKey:  {emits R6.open.alert}
2454 [cw] rivals: reconcile the ordinary plus extra match in either array order => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reconcile,ruleId:R6.several,facts:{trig; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.several}
2454 [cw] rival-pair: reconcile the ordinary plus extra match in either array order => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reconcile,ruleId:R6.several,facts:{trig; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.several}
2466 [ce] id-extra: exact ID precedence and conflict preservation => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:alert,ruleId:R6.open.alert,facts:{trigg; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.open.alert}
2466 [ce] id-outside: exact ID precedence and conflict preservation => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:alert,ruleId:R6.open.alert,facts:{trigg; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.open.alert}
2466 [ce] id-no-amount: exact ID precedence and conflict preservation => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:alert,ruleId:R6.open.alert,facts:{trigg; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.open.alert}
2466 [c] conflicting: exact ID precedence and conflict preservation => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:alert,ruleId:R6.open.alert,facts:{trigg; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.open.alert}
2478 [cwe] earlier revision retains its ordinary Oct 24 watch: Oct 24 => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reopen,ruleId:R6.failed.reopen,facts:{t; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.failed.reopen}
2478 [cw] earlier revision retains its ordinary Oct 24 watch: Oct 25 => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ignore,ruleId:R6.no_owner,facts:{trigge; {subject:{kind:claim,eventKey:0:owner,observatio;   {emits R6.no_owner}
2486 [cw] canceled-kind: preserve date, kind, authority and operand boundaries => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:alert,ruleId:R6.open.alert,facts:{trigg; {subject:{kind:claim,eventKey:0:cancelled,observ;   {emits R6.open.alert}
2486 [cw] sent: preserve date, kind, authority and operand boundaries => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:alert,ruleId:R6.open.alert,facts:{trigg; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.open.alert}
2486 [cw] due: preserve date, kind, authority and operand boundaries => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:alert,ruleId:R6.open.alert,facts:{trigg; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.open.alert}
2486 [cw] scheduled: preserve date, kind, authority and operand boundaries => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:alert,ruleId:R6.open.alert,facts:{trigg; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.open.alert}
2486 [cwe] unsigned: preserve date, kind, authority and operand boundaries => {version:2,facts:{trigger:claim,trust:unverified; {outcome:review,ruleId:R5.review,facts:{trigger:; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R5.review}
2486 [cwe] probation: preserve date, kind, authority and operand boundaries => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:review,ruleId:R5.review,facts:{trigger:; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R5.review}
2486 [c] number-conflict: preserve date, kind, authority and operand boundaries => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:alert,ruleId:R6.open.alert,facts:{trigg; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.open.alert}
2486 [w] credit: preserve date, kind, authority and operand boundaries => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ignore,ruleId:R4.credit.ignore,facts:{t; {subject:{kind:claim,eventKey:0:credit,observati; 
2501 [cwe] a stored host correction sets both the money operand and the effective mark => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:alert,ruleId:R6.open.alert,facts:{trigg; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.open.alert}
2511 [ce] ordinary scheduled matching retains 35 days either side, previously ended=fals => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:alert,ruleId:R6.open.alert,facts:{trigg; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.open.alert}
2511 [ce] ordinary scheduled matching retains 35 days either side, previously ended=true => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ignore,ruleId:R6.already_ended,facts:{t; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.already_ended}
2522 [cwe] already-ended went-out transfer retains exact evidence and a single end/revers => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reopen,ruleId:R6.failed.reopen,facts:{t; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.failed.reopen,R6.already_ended}
2530 [cw] same-email hypothetical evidence alone is outside the new payment watch => !R6.same_email; {version:2,facts:{trigger:claim,trust:verified_a; {outcome:alert,ruleId:R6.open.alert,facts:{trigg; {subject:{kind:claim,eventKey:0:re  {emits R6.open.alert}
2530 [c] reported hypothetical evidence alone is outside the new payment watch => !R6.same_email; {version:2,facts:{trigger:claim,trust:verified_a; {outcome:alert,ruleId:R6.open.alert,facts:{trigg; {subject:{kind:claim,eventKey:0:re  {emits R6.open.alert}
2637 [cwe] G-U / G-A: independent C2 holder bill-A@2026-10-07 and complete split coverage => {version:2,facts:{trigger:claim,trust:unverified; {outcome:review,ruleId:R5.review,facts:{trigger:; {subject:{kind:claim,eventKey:0:failed,observati;   {emits R5.review,R6.several}
2637 [cwe] G-U / G-A: independent C2 holder bill-A@2026-11-07 and complete split coverage => {version:2,facts:{trigger:claim,trust:unverified; {outcome:review,ruleId:R5.review,facts:{trigger:; {subject:{kind:claim,eventKey:0:failed,observati;   {emits R5.review,R6.several}
2678 [ce] H-repeat: coverage and counted amounts are independent => {version:2,facts:{trigger:claim,trust:unverified; {outcome:review,ruleId:R5.review,facts:{trigger:; {subject:{kind:claim,eventKey:0:failed,observati;   {emits R5.review}
2678 [ce] H-absent: coverage and counted amounts are independent => {version:2,facts:{trigger:claim,trust:unverified; {outcome:review,ruleId:R5.review,facts:{trigger:; {subject:{kind:claim,eventKey:0:failed,observati;   {emits R5.review}
2678 [ce] H-suspended: coverage and counted amounts are independent => {version:2,facts:{trigger:claim,trust:unverified; {outcome:review,ruleId:R5.review,facts:{trigger:; {subject:{kind:claim,eventKey:0:failed,observati;   {emits R5.review}
2678 [ce] H-merged: coverage and counted amounts are independent => {version:2,facts:{trigger:claim,trust:unverified; {outcome:review,ruleId:R5.review,facts:{trigger:; {subject:{kind:claim,eventKey:0:failed,observati;   {emits R5.review}
2678 [ce] H-mixed: coverage and counted amounts are independent => {version:2,facts:{trigger:claim,trust:unverified; {outcome:review,ruleId:R5.review,facts:{trigger:; {subject:{kind:claim,eventKey:0:failed,observati;   {emits R5.review}
2678 [ce] H-reversed: coverage and counted amounts are independent => {version:2,facts:{trigger:claim,trust:unverified; {outcome:review,ruleId:R5.review,facts:{trigger:; {subject:{kind:claim,eventKey:0:failed,observati;   {emits R5.review}
2678 [ce] H-reversed-mixed: coverage and counted amounts are independent => {version:2,facts:{trigger:claim,trust:unverified; {outcome:review,ruleId:R5.review,facts:{trigger:; {subject:{kind:claim,eventKey:0:failed,observati;   {emits R5.review}
2678 [ce] H-only-reversed-O: coverage and counted amounts are independent => {version:2,facts:{trigger:claim,trust:unverified; {outcome:review,ruleId:R5.review,facts:{trigger:; {subject:{kind:claim,eventKey:0:failed,observati;   {emits R5.review}
2678 [ce] H-only-reversed-N: coverage and counted amounts are independent => {version:2,facts:{trigger:claim,trust:unverified; {outcome:review,ruleId:R5.review,facts:{trigger:; {subject:{kind:claim,eventKey:0:failed,observati;   {emits R5.review}
2678 [ce] H-no-live: coverage and counted amounts are independent => {version:2,facts:{trigger:claim,trust:unverified; {outcome:review,ruleId:R5.review,facts:{trigger:; {subject:{kind:claim,eventKey:0:failed,observati;   {emits R5.review}
2705 [ce] I-secondary, J-codec and J-secondary-guard: move, reverse or re-version only t => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ask,ruleId:R4.credit.ask,facts:{trigger; {subject:{kind:claim,eventKey:0:credit,observati;   {emits R5.review}
2776 [c] J-row and J-no-attempt: independent history rows and a failure question naming => [{sample:{ref:a1,amountCents:6000,status:accepte; [{sample:{ref:a1,amountCents:4000,status:accepte; {version:2,facts:{trigger:claim,trust:unverified;   {emits R5.review}
2819 [ce] K-link unsigned: keep partner coverage and the original transfer identity => {version:2,facts:{trigger:claim,trust:unverified; {outcome:review,ruleId:R5.review,facts:{trigger:; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R5.review}
2819 [ce] K-missing unsigned: keep partner coverage and the original transfer identity => {version:2,facts:{trigger:claim,trust:unverified; {outcome:review,ruleId:R5.review,facts:{trigger:; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R5.review}
2819 [ce] K-competitor unsigned: keep partner coverage and the original transfer identit => {version:2,facts:{trigger:claim,trust:unverified; {outcome:review,ruleId:R5.review,facts:{trigger:; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R5.review}
2819 [ce] K-no-link unsigned: keep partner coverage and the original transfer identity => {version:2,facts:{trigger:claim,trust:unverified; {outcome:review,ruleId:R5.review,facts:{trigger:; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R5.review}
2884 [e] L-overlay-failed: only selected payment identities expand the question => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ask,ruleId:R4.credit.ask,facts:{trigger; {subject:{kind:claim,eventKey:0:credit,observati; 
2893 [w] L-direct-user: one named host identity across two supplied keys => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ask,ruleId:R4.credit.ask,facts:{trigger; {subject:{kind:claim,eventKey:0:credit,observati; 
2923 [ce] G-T: an already open bill-A@2026-10-07 remains open after both allocations rev => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:alert,ruleId:R6.open.alert,facts:{trigg; {subject:{kind:claim,eventKey:0:failed,observati;   {emits R6.open.alert}
2923 [ce] G-T: an already open bill-A@2026-11-07 remains open after both allocations rev => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:alert,ruleId:R6.open.alert,facts:{trigg; {subject:{kind:claim,eventKey:0:failed,observati;   {emits R6.open.alert}
2958 [ce] K-link, extra competing host key false: correction affects exactly its selecte => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:alert,ruleId:R6.open.alert,facts:{trigg; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.open.alert}
2958 [ce] K-missing, extra competing host key false: correction affects exactly its sele => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:correct,ruleId:R6.failed.correct,facts:; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.failed.correct}
2958 [ce] K-competitor, extra competing host key false: correction affects exactly its s => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:correct,ruleId:R6.failed.correct,facts:; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.failed.correct}
2958 [ce] K-no-link, extra competing host key false: correction affects exactly its sele => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reopen,ruleId:R6.failed.reopen,facts:{t; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R6.failed.reopen}
2958 [ce] K-missing, extra competing host key true: correction affects exactly its selec => {version:2,facts:{trigger:claim,trust:unverified; {outcome:review,ruleId:R5.review,facts:{trigger:; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R5.review,R6.failed.correct}
2958 [ce] K-competitor, extra competing host key true: correction affects exactly its se => {version:2,facts:{trigger:claim,trust:unverified; {outcome:review,ruleId:R5.review,facts:{trigger:; {subject:{kind:claim,eventKey:0:returned,observa;   {emits R5.review,R6.failed.correct}
3021 [cw] L negative / P positive, second binding transfer present false => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ask,ruleId:R4.credit.ask,facts:{trigger; {subject:{kind:claim,eventKey:1:credit,observati;   {emits R6.open.alert}
3021 [ce] L negative / P positive, second binding transfer present true => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:ask,ruleId:R4.credit.ask,facts:{trigger; {subject:{kind:claim,eventKey:1:credit,observati;   {emits R6.open.alert}
3078 [c] failure keeps both moved parts and names the transfer once => [[bill-A@2026-10-18,bill-A@2026-10-20,[{kind:rea; [{id:part-1,billId:bill-A,attemptId:a1,occurrenc; {version:2,facts:{trigger:claim,trust:verified_a;   {emits R6.failed.reconcile}
3116 [c] retains first encounter and all distinct email and host identities => R6.failed.reconcile; {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reconcile,ruleId:R6.failed.reconcile,fa; {subject:{kind:claim,eventKey  {emits R6.failed.reconcile}
3132 [c] keeps two same-date, same-amount transfers independently selectable => R6.failed.reconcile; {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reconcile,ruleId:R6.failed.reconcile,fa; {subject:{kind:claim,eventKey  {emits R6.failed.reconcile}
3143 [c] names an attempt with one accepted row once, reversed secondary false => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reconcile,ruleId:R6.failed.reconcile,fa; {subject:{kind:claim,eventKey:0:failed,observati;   {emits R6.failed.reconcile}
3143 [c] names an attempt with one accepted row once, reversed secondary true => {version:2,facts:{trigger:claim,trust:verified_a; {outcome:reconcile,ruleId:R6.failed.reconcile,fa; {subject:{kind:claim,eventKey:0:failed,observati;   {emits R6.failed.reconcile}
3153 [ce] preserves empty choices, payment-row locality and both trusted reversals => R5.review; R9.auto; R6.failed.reopen; {version:2,facts:{trigger:claim,trust:unverified; {outcome:review,ruleId:R5.review,facts:{trigger: (+14)  {emits R5.review,R6.failed.reopen}

#### src/engine/__tests__/reviewCycle2.test.ts (4)
65 [e] [03 "Watch period"] a receipt after the user's entry failed names that entry o => (no literal value; see source)
107 [cwe] [BND-18] the old sender's return naming its own payment still corrects it => true  {emits R6.failed.reopen}
112 [c] [MN-51][03 "An earlier sender"] the old sender's return never touches a paymen => false  {emits R6.no_owner}
119 [ce] [03 "Balance as of the statement"] a return dated after the $0.00 statement th => 0; reopen; 4000  {emits R6.failed.reopen}

#### src/engine/__tests__/reviewCycle3.test.ts (4)
39 [c] [03 "The reminder-hold rule": still current] in two events => (no literal value; see source)  {emits R6.same_email}
42 [c] [03 "The reminder-hold rule": still current] in one event => (no literal value; see source)  {emits R6.same_email}
48 [ce] [03 "A newer statement replaces the assertion"] a statement-settled cycle stay => !reopen; 0  {emits R6.failed.correct}
92 [ce] [03 "Old open cycles": Skip] cancelling a scheduled payment keeps the user's s => (no literal value; see source)  {emits R6.cancelled.correct}

#### src/engine/__tests__/reviewCycle4.test.ts (3)
57 [cwe] [03 "Watch period"] a return of the user's payment with a retry scheduled for  => 10000  {emits R6.failed.reopen}
81 [c] [03 "The reminder-hold rule": still current] a scheduled payment the same emai => (no literal value; see source)  {emits R6.same_email}
93 [c] [04 "Three replay promises"] two bindings of one bill reading different events => (no literal value; see source)  {emits R6.same_email}

#### src/engine/__tests__/reviewCycle5.test.ts (3)
23 [ce] [05 ROLE-09][MN-05] a cancellation sent before the scheduled date, with no ref => true  {emits R6.open.alert}
67 [w] [03 rule 4][05 ROLE-14] a verified refund equal to the user's own payment asks => (no literal value; see source)
79 [cwe] [04 "Three replay promises"] an earlier sender's event with two corrections de => (no literal value; see source)  {emits R6.failed.reopen,R6.already_ended}

#### src/engine/__tests__/reviewCycle7.test.ts (7)
36 [c] [03 "Watch period", "Same day": a late receipt never brings a returned attempt => false  {emits R6.same_email}
59 [cwe] [03 "A payment the user marks by hand is an attempt too"; "Who owns a claim":  => bill-A@2026-10-15; false  {emits R6.failed.reopen}
87 [ce] [03 "Balance as of the statement": sent after the statement, "its date can't b => reconcile  {emits R6.date_unknown}
91 [ce] [03 "counts as on or before the statement when it was sent then"] read against => !reconcile  {emits R6.failed.correct}
109 [ce] [03 "A failure tied to a payment": "That payment is marked failed ... and its  => true  {emits R6.open.alert}
115 [e] [03 "Failed and cancelled are final"] a notice naming a cancelled payment neve => (no literal value; see source)
136 [w] [03 rule 4: "an accepted payment still in its watch period"] a refund after th => (no literal value; see source)

#### src/engine/__tests__/reviewCycle8.test.ts (3)
31 [cwe] [03 "Failed and cancelled are final"] on an open cycle, it changes nothing and => false  {emits R6.already_ended}
42 [cwe] [03 "Failed and cancelled are final"; principle 5] on a covered cycle, it neve => (no literal value; see source)  {emits R6.already_ended}
59 [cwe] [03 "A payment the user marks by hand is an attempt too"; "no conflicting conf => bill-A@2026-10-15; false  {emits R6.failed.reopen}

#### src/engine/__tests__/reviewCycle9.test.ts (4)
60 [ce] [03 rule 6: a cancellation tied to exactly one payment] a cancellation of it c => !reconcile; true  {emits R6.open.alert}
68 [cw] [03 "A failure tied to a payment"; principle 7] a return never marks failed a  => false  {emits R6.open.alert}
86 [w] [03 "Arrival order never decides what happened to the money"; "Watch period"]  => (no literal value; see source)
118 [cwe] [03 "A failure tied to a payment"] a return of the corrected amount ties to th => true; !reconcile; bill-A@2026-11-15; false  {emits R6.failed.reopen}
