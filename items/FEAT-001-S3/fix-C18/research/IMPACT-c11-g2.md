# Group 2: records of payments that have ended (M05–M08)

Source read: `/home/claude/ep-src` at `baa5d7c9a2d40520cb320217923307745d285579` (clean). Paths below are relative to `src/` there.
Reach words: **observed** (read or reproduced), **enumerated** (finite population fully examined), **derived** (source invariant), **excluded**, **unresolved**.

## Read this first: what the source contains

- The only code that changes payment records is the pure function `applyChanges` (`engine/state.ts:86-225`). Its `Change` lists come from `decide` (`engine/decide.ts`) and `displace` (`engine/displace.ts:51`).
- There is **no application layer**: no `src/app/` implementation beyond types (`app/types.ts`), no `src/index.ts`, no caller of `decide` or `displace` outside tests. User actions, deadlines, merges, withdrawals, re-decisions and the mapping of `Change`s to store writes do not exist as code. **Enumerated.**
- The store validates shape only. `put` accepts any lifecycle change, and any set or cleared mark (`store/kernel.ts` `put`, around line 345; `records/records.ts:112-126`). So "producible" below means **by the engine**; a stored record from any other writer could have any schema-valid shape.
- Probes: `out/probes/probe.test.ts`, `probe2.test.ts` with `probe.out`, `probe2.out`, run with jest on a disposable copy. "Probe X" below refers to the `== X` section in those outputs.

---

## M05. Writers of `lifecycle`, `source`, `endedOn`

### Transition table (enumerated)

| # | Writer → apply | Trigger (entry: a claim in `decide`) | Before → after (lifecycle / source) | Fields touched |
|---|---|---|---|---|
| T1 | `autoChanges` `decide.ts:873-877` → `state.ts:86-97` | received, rule `R9.auto` | none → accepted / reported | creates: amount, effectiveDate = claim date, evidence, confirmationNumber if claimed; one allocation |
| T2 | `scheduledChanges` `decide.ts:975-989` | scheduled, `R8.pending`/`R8.notice`; verified, one or early owner, amount, not cancelled in the same reading | none → scheduled / scheduled | creates: amount, date, confirmationNumber, scheduleId, noticeSentAt; one allocation |
| T3 | `autoChanges` `decide.ts:840-855` → `state.ts:106-114` | received, `R9.same_payment` with relation `confirms_scheduled` | scheduled / scheduled → accepted / reported. Also (stored records only) accepted / assumed → accepted / reported (`owner.ts:423-424`) | lifecycle, source, evidence, confirmationNumber if absent; may add an allocation (`decide.ts:853-855`); ends a hold |
| T4 | `correctionChanges` `decide.ts:387-408` → `state.ts:116-122` | failed or returned claim; `R6.failed.reopen`, `R6.failed.correct`, `R6.open.alert` | scheduled or accepted → **failed**; source unchanged | lifecycle, `endedOn` = claim.effectiveDate, evidence, `linkedPaymentId` if paired; reverses allocations; may write a failed overlay |
| T5 | same | cancelled claim; `R6.cancelled.reopen`, `.accepted`, `.correct`, `R6.open.alert` | scheduled or accepted → **cancelled**; source unchanged | same as T4 |
| (R) | `scheduledChanges` `decide.ts:960-974` → `state.ts:98-105` | later verified notice changing a scheduled payment's amount or date (`owner.ts:585-588`) | scheduled → scheduled (no change to the three fields) | **amountCents, effectiveDate**, noticeSentAt, evidence; allocations |
| (E) | `decide.ts:697-701`; `decide.ts:846-849` | `R8.same_payment`, `R6.already_ended` (verified); non-upgrading `R9.same_payment` | none | evidence only; the `R9` form can also add a missing confirmationNumber |

Entry points that do **not** write these fields: `displace` (allocations and cycle state only); `set_hold` is a no-op (`state.ts:172-174`); the autopay-assumed outcome builds nothing (`decide.ts`, `case 'autopay_assumed': return out`); the store changes only `revision` (`store/kernel.ts` raise step). Values `source` = `recorded`, `assumed`, `manual` and `lifecycle` = `withdrawn` (and `withdrawnBy`) are in the schema (`records.ts:114-115`) and are read, but have **no writer**.

### Out of `failed` / `cancelled` / `withdrawn`
- No producer emits a transition out. A verified correction on an ended payment hits `R6.already_ended` (`rules.ts:95`; `ended` is computed from the state being decided, `decide.ts:510-512`). An unverified one goes to `R5.review` and writes nothing. A receipt gets `confirms_scheduled` only for accepted or scheduled attempts (`owner.ts:421-460`). A scheduled notice naming an ended payment is `same_payment` (`owner.ts:570-576`). **Derived** for corrections; for T3 derived from the resolve-time filter, since `applyChanges` itself checks no lifecycle (`state.ts:108-112`). Probe U1: later cancel and schedule after `failed` only added evidence.
- `withdrawn` is excluded from correction matching (`owner.ts:625`), from the schedule matches (`owner.ts:570-577`) and from credit (accepted only). A receipt tied to it is `other_accepted` (ask), with no write.
- The store enforces none of this.

### Ways into `failed` / `cancelled`: earlier states

| Matched by | Earlier lifecycle allowed | Date bound |
|---|---|---|
| confirmation number or scheduleId (`owner.ts:629-634`; a live match beats an ended one) | scheduled, accepted | none for a current-revision sender; an earlier revision must be within `watchEnds` (`owner.ts:626-628`) |
| amount, attempt "went out" (`owner.ts:649, 653-655`) | accepted | effectiveDate ≤ claim date ≤ watch end |
| amount, attempt "never out" (`owner.ts:650, 656-658`) | scheduled | effectiveDate within claim date −35 .. +35; for `returned`, ≤ claim date. A cancellation prefers a scheduled fit |

Amount matches also need no conflicting confirmation number. Several fits, or several owning bills, reconcile and write nothing.

- **Had it been accepted or counted?** From `accepted`: yes (counted while its allocation is live, unless a host entry holds it). From `scheduled`: never accepted or counted as a payment; it only fed the `scheduled` figure (`combine.ts:311-315`).
- **Could `source` have changed?** Yes, only `scheduled` → `reported` (T3) before the end (probe U1). A never-confirmed one ends with `source: scheduled` (probes H1–H4).
- **Kept:** amountCents, effectiveDate, source, confirmationNumber, scheduleId, noticeSentAt, bindingRevision, billId, earlier evidence. **Added:** endedOn, an evidence ID, possibly linkedPaymentId, a store revision. **Removed:** nothing. The correction's own confirmation number or amount is **not** copied to the attempt (`decide.ts:392-395`). `endedOn` is the claim's civil date, which can be a "sent" date.

**Coverage:** `engine/{decide,state,owner,rules,combine,relate,displace,facts,types,replay}.ts`, `records/records.ts`, `store/{kernel,effects,port,memory}.ts`, `app/types.ts`; greps over non-test `src/` for each Change kind and for assignments to `.source`, `.lifecycle`, `.endedOn`. Git history not used.

**Surprised:** an ended attempt with `source: scheduled` produces no email-payment row at all (`combine.ts:316`), so no combined view shows that it failed or was cancelled.

---

## M06. Allocations and their marks

### Writer table (enumerated)

| # | Operation | Allocations of the attempt touched | Instant |
|---|---|---|---|
| W1 | new accepted (`decide.ts:877`) | creates one | none |
| W2 | new scheduled (`decide.ts:985`) | creates one | none |
| W3 | receipt places a scheduled payment whose allocations are all reversed (`owner.ts:396-399`, `decide.ts:853-855`) | creates one | none |
| W4 | reschedule, only if single cycle and not cancelled (`decide.ts:972-973`) | creates one | none |
| W5 | correction (`decide.ts:397-399`) | **every** one with `reversedAt` unset (including suspended or merged) | `reversedAt` = `now.device` |
| W6 | reschedule (`decide.ts:966-968`) | same filter | `reversedAt` = `now.device` |
| W7 | displacement, no successor (`displace.ts:81-90`) | the attempt's **live** ones on that occurrence | `suspendedAt` = `DisplaceInput.now` |
| W8 | lineage move (`displace.ts:72-79`) | every one on the old key: changes `occurrence` only, marks carried | none |

`mergedAt` has **no writer**. No operation clears a mark. Apply code: `state.ts:124-138`. Stores: `put` of the whole record; no per-field rule. Replay context snapshots copy marks (`decide.ts` `contextOf`).

### 1. Different instants from one operation?
No, for W5–W7: one operation uses one value. **Enumerated.** `suspendedAt` and `reversedAt` on one row come from separate operations.

### 2. Equal instants from separate operations?
Yes. **Observed.** Every unit of one `decide` call gets the same `now.device`: probe H3b (two reschedules, two rows reversed at the same instant) and H3 (both then unallocated). Across calls nothing makes `now` unique.

### 3. Who can have written the greatest `reversedAt` of an ended attempt?
- W5, the ending itself, when something was unreversed (H1, U1).
- W6, an earlier reschedule, when the attempt held nothing at the end. A reschedule leaves nothing when its owner is `several` cycles or the new notice is not current (`decide.ts:956, 972`). The ending then writes no allocation (H2, H3).
- W6 even when the ending did reverse something, if the device clock was behind (H4: rows `10-11` from the reschedule and `10-09` from the cancel; last-held picks the reschedule's).
- A W6 and W5 writing the same instant cannot be told apart. Nothing on a row says which operation reversed it.
Nothing reverses after the end (M05). **Enumerated** over engine writers.

### 4. Unreversed at the same time; totals
- One attempt: **at most one** unreversed row under engine writers (W1–W2 create one; W3 needs all reversed; W4 follows W6). A lineage move changes keys, not counts. **Derived.**
- One occurrence: any number of attempts (probe S13; also live scheduled rows).
- No rule bounds amounts, per attempt or per occurrence, in schema, store or engine (`records.ts:123-126`). Writers set row amount = attempt amount at creation; after W6 without W4, the attempt's amount changes while the old reversed row keeps the old one. An ended row is shown with the **allocation's** amount and the **attempt's** date (`combine.ts:325-326`).

### 5. "Last-held"
One definition: `lastHeldOf`/`holdsBefore` (`engine/allocation.ts:24-55`), wrapped by `lastHeldAllocation` (:59) and `occurrenceOfAttempt` (`relate.ts:104`). Consumers: ended and withdrawn rows (`combine.ts:298-327`), correction/receipt/credit/schedule resolution, watch ends, cards (`decide.ts:608-625`), the reschedule's old cycle. **Enumerated.**

Ranking: live (2) > suspended (1) > reversed or merged (0). Among live or among suspended: **smallest** `id`. Among ended: greatest `reversedAt ?? mergedAt` as **text**; then never-suspended before suspended; then **greatest** `id`. `id` order is text order, not creation order (`…:9` beats `…:10`; probe T1).

| Shape | Producible by engine? | Last-held answer |
|---|---|---|
| S1 accepted, one row | yes (T1) | that row |
| S2 failed, one row with `reversedAt` | yes | that row |
| S3 cancelled, one row | yes | that row |
| S4 ended, several rows, one shared `reversedAt` | yes, via two reschedules at one instant with the second leaving none (H3, `source: scheduled`). For `reported`, only if separate runs happen to get equal `now` (derived) | never-suspended first, then greatest id |
| S5 ended, different `reversedAt` | yes (H1, U1, H4) | greatest instant, even if not the ending's |
| S6 ended, some row also `suspendedAt` | yes: displaced then ended (H6, U2) | all reversed: greatest instant; suspension only breaks ties |
| S6 with `mergedAt` | no writer | would rank by the same rule |
| S7 ended, no row | not produced: every creation allocates | `undefined`; correction matching then drops the candidate (`owner.ts:680`) |
| S7 ended, no `reversedAt` | not produced: W5 reverses all unreversed (derived) | rows would rank as live/suspended/merged |
| S8 scheduled: live / failed / cancelled | yes. Live: `{}`, `{susp}`, `{rev}` only, `{rev, live}`, `{susp+rev, live}`. Ended: all rows reversed, some also suspended | same rule; no email-payment row once ended |
| S9 withdrawn | **no writer**; marks a withdrawal leaves are unknown (unresolved; nothing to read) | same rule; `combine.ts:308-310` would list it as withdrawn on that cycle |

### Literal rows per distinct history (`rev`, `susp` = instants)
| History | Rows | Probe |
|---|---|---|
| created | a1{} | H1 (first step) |
| ended while held | a1{rev Te} | P |
| rescheduled | a1{rev T1}, a2{} | H1 |
| rescheduled, then ended | a1{rev 10-11}, a2{rev 10-12} | H1 |
| reschedule leaves none, then ended | a1{rev 10-11}, unchanged by the end | H2 |
| two reschedules in one run, second leaves none, ended | a1{rev 10-11}, a2{rev 10-11} | H3 |
| clock behind at the end | a1{rev 10-11}, a2{rev 10-09} | H4 |
| reschedule, receipt upgrade, return | a1{rev 10-11}, a2{rev 10-23} | U1 |
| displaced | a1{susp} | H6 |
| displaced, ended | a1{susp 10-11, rev 10-12} | H6 |
| displaced, rescheduled, cancelled | a1{susp 10-11, rev 10-12}, a2{rev 10-13} | U2 |
| lineage move | same marks, new occurrence | read only |

**Coverage:** as M05 plus `allocation.ts`, `canonical.ts`; greps for `reversedAt|suspendedAt|mergedAt|reallocate|allocate|lastHeld`. W3 was read, not reproduced (probe H5's receipt asked instead because two cycles were open).

**Surprised:** a payment displaced and then failed keeps its only row on an occurrence the host no longer lists; the new occurrence's view shows no email payment (H6). The correction was judged on the absent occurrence as `open`, because `isClosed` finds no combined view for it (`decide.ts` `isClosed`).

---

## M07. Overlays and reported failures

### Record
`Overlay` (`records.ts:119-122`): `id`, `billId`, `paymentId` (required); `evidenceIds`; `decisionId` (string or null; engine writes null); optional `amountCents`, `effectiveDate`, `status` (`confirmed`|`failed`), `failedOn`. No occurrence, no timestamp, no revision. The schema allows `failed` without `failedOn`, and no status (read as `confirmed`, `combine.ts:338`).

### Writers (enumerated): one change kind, `put_overlay` (`state.ts:202-220`)
| Producer | Status | Carries |
|---|---|---|
| `R9.user_payment` (`decide.ts:862-866`): verified receipt matching a standing entry, with Auto evidence conditions | confirmed | evidence |
| correction tied to a user entry (`decide.ts:410-415`) | failed | `failedOn` = claim date |
| correction tied to an attempt that has a partner: `linkedPaymentId`, else same-test pairing on its last-held occurrence (`decide.ts:381-385, 401-406`) | failed | `failedOn` |

No producer writes `amountCents`/`effectiveDate` (the user's own correction; unbuilt). `applyChanges` copies them from any earlier overlay of the same payment (`state.ts:212-215`; probe P2). No change kind removes an overlay except the replacement below.

### Transitions
Replacement rule (`state.ts:216-218`): a new overlay removes earlier ones of the same payment in the **same class** (failed vs not failed).
| From → to | Engine | Result |
|---|---|---|
| none → confirmed | yes | one record |
| confirmed → confirmed | yes (O1) | replaced; only the new evidence ID remains |
| none → failed (created directly) | yes (P, P2) | one record |
| confirmed → failed | yes (O1) | **both** kept; `overlayFor` returns the failed one (`combine.ts:62-72`) |
| failed → confirmed | no: step 4 treats a failed entry as failed (`owner.ts:486-540`) | would keep both, failed wins |
| failed → failed | no engine path: `R6.already_ended` (O1), and failed entries are not paired (`combine.ts:195`). A stored link could reach it | replaced, `failedOn` overwritten |

Amount and date are **not** always present on a failed overlay: they exist only if inherited. `failedOn` is always set by engine producers. In store, `Overlay` changes raise the bill's revision only, not an occurrence's (`store/effects.ts:119-124`). How replacement becomes store writes is unbuilt.

An attempt with no partner at the time it ends writes no overlay; a host entry for the same transfer added later is not marked. An entry on a neighboring occurrence is not paired (pairing is per occurrence).

### Readers and combining rules (enumerated by identifier search)
Two shared rules: `overlayFor` (any failed wins, else last by list order) and `correctionFor` (latest `amountCents`/`paidOn` across all overlays of the payment, each independently) (`combine.ts:49-72`). "Last" is canonical `id` order (`canonical.ts:118`). `cycleFacts` takes only overlays whose `paymentId` is on that occurrence now (`combine.ts:333-346`).

| Reader | Rule | Failed entry |
|---|---|---|
| `combineFacts` rows (`combine.ts:98-126`) | corrected ?? host amount/date | failed if overlay failed **or** linked ended attempt on this occurrence; not counted; added back to a statement balance if `paidOn ≤ asOf < failedOn` (:153-156) |
| `billtapSide` (:237) | used without balance/expected | reconciled occurrence: adds back the **host** amount of non-counting entries; otherwise sums only counting ones |
| `emailHeldByBilltap`/`heldByBilltap` (:189-235) | corrected values; a confirmed overlay without fields does not block pairing | never paired; a linked attempt is still "held" by it |
| `entryNow` (`owner.ts:320`) | corrected values for all matching | does not itself test failure |
| `entryEnded` (`owner.ts:335-340`) | overlay failed, else linked/paired ended attempt | returns date, `undefined`, or `null` |
| `liveEntries`, `heldPayment`, `receiptCycle` (`owner.ts:216-365`) | via `entryEnded` | excluded |
| receipt step 4 (`owner.ts:486-550`) | equal amount within 5 days | relation failed_on_or_before / failed_after |
| scheduled matching (`owner.ts:597-606`) | equal amount within 5 days | **not excluded**: a new notice is `same_payment` (O1b, `R8.same_payment`) |
| correction entry matching (`owner.ts:660-674`) | amount + watch; skips paired | included, then `R6.already_ended` (O1) |
| credit (`owner.ts:728-745`) | amount + watch | **not excluded**: refund card (O1b) |
| watch/window ends (`relate.ts`) | counted payments only | excluded |
| `entriesOn` card list (`decide.ts:762`) | host payments, no overlay read | listed |

### What happens to the overlay when the host row changes (no code writes to it)
- **Edited:** inherited corrections keep overriding; otherwise new host values flow through; failure stays. Probe P: editing 10000 → 4000 changed the add-back to 4000.
- **Removed:** the record stays but no reader selects it.
- **Moved to another occurrence:** follows the `paymentId`. A linked ended attempt's effect (`pairEnded`) stays with the attempt's occurrence, where the row no longer is.
- **Linked to an attempt later:** no writer links except the ending itself. A stored link is applied as above.
- **Occurrence displaced:** `displace` does not touch overlays.
- Whether `paymentId` survives host edits or moves is **unresolved** (host not in this source; `ports/host.ts` states no rule).

**Observed (probe P, engine-written link and overlay; statement balance 0 as of 10-10, paid 10-08, returned 10-12):**
| Host row | Its cycle: remaining / settled |
|---|---|
| unchanged | 10000 / no |
| removed | **0 / yes** |
| moved to next cycle | **0 / yes**; the next cycle shows 10000 open, no add-back there |

Cause read in source: the email-side add-back skips attempts with `linkedTo` (`combine.ts:157`), and the host-side add-back needs the row (`:154`).

### Reported failures
`EngineState.reportedFailures` = `{billId, claim, observationId}` (`types.ts:62-75`). It is an input only: not a record kind, **no producer** in the source (the 35-day rule is a comment). Readers: receipt step 3 (`owner.ts:308-314, 474-483`) and the scheduled "current" test (`decide.ts:346-351`). Corrections and the combined view do not read it, so it never marks a host entry. Step 3 runs before the user's entries: a receipt equal to a standing entry became `R9.kept_as_evidence`, no overlay, entry still counted (probe O2).

### States S10–S13 (probes "views"; fixed bill, two monthly cycles, no statement unless said)
S10 (confirmed, no `failedOn`): producible; counts at host/corrected figures. S11 (failed, `failedOn`): producible; not counted.

S12, host row and attempt on one cycle ("counted" = what that cycle counts):
| | unlinked | linked (`linkedPaymentId`) |
|---|---|---|
| neither ended | host once | host once |
| email half ended | host | **nothing** (even with no overlay) |
| host half ended | email | **nothing** |
| both ended | nothing | nothing |

Producibility: linked states with a **live** email half have no producer (the link is written only at the ending). The engine's usual linked state is "both ended". "Linked, email ended, no overlay" needs a record the engine does not write. "Unlinked, one half ended" has no single engine step that creates it for a pair already on the same cycle; it can arise when the other half or host row appears later (derived).
Host row on the other cycle: unlinked → **both** cycles count one transfer each; linked live → email counted nowhere, host counts on its cycle; linked email ended without overlay → host still counts.

S13: two email payments on one cycle: neither ended both count; one ended, the other counts; both ended, nothing. On neighboring cycles each cycle reflects only its own. Two accepted email payments on one cycle are not created by `R9.auto` (a held cycle asks, `owner.ts:349-365`); two scheduled ones can be, and a lineage move could bring two together (derived). Neighboring cycles: ordinary.

**Coverage:** `combine.ts`, `owner.ts`, `decide.ts`, `state.ts`, `canonical.ts`, `displace.ts`, `ports/host.ts`, `records.ts`, `store/effects.ts`; greps for `overlay|Overlay|reportedFailures|failedOn|linkedPaymentId|linkedTo`. `context/HOST-REFERENCE.md` was only searched by keyword, with no hit used.

**Surprised:** the removed-or-moved-row result above; and that scheduled and credit matching do not skip failed entries.

---

## M08. Where the instants come from

### Paths
| Mark | Path | Clock |
|---|---|---|
| `reversedAt` | `DecideInput.now.device` (`types.ts:87-88`) → `envOf` (`decide.ts:57-70`) → `decide.ts:398` / `:967` → `state.ts:130-132` | caller-supplied device time |
| `suspendedAt` | `DisplaceInput.now` → `displace.ts:90` → `state.ts:133-135` | caller-supplied |
| `displacedAt` (cycle) | same → `displace.ts:92, 112, 77` → `state.ts:183-200` | caller-supplied |
| `mergedAt` | none | — |
| `noticeSentAt` | `observation.sentAt` → `decide.ts:964, 983` → `state.ts:94, 102`; compared at `owner.ts:585` | the email's sent time |
| `endedOn`, `failedOn` | `claim.effectiveDate` (civil date, not an instant) | the email's content/date |
| `holdEndsAt`, `backupReminderAt` | no writer | — |

The `Clock` port (`core/types.ts:34`) and `systemClock` (`core/systemClock.ts:15`, `Date.now()`, milliseconds) exist, but **nothing connects them** to `DecideInput` or `DisplaceInput`. `now.anchored` (server-anchored time) is carried but no engine writer or rule reads it for a mark.

### Precision
Canonical form `YYYY-MM-DDTHH:MM:SS.sssZ` is applied only by the record codec (`records/schema.ts:67-69`, `core/time.ts`). The engine does not validate or canonicalize `now.device` or `input.now`, and compares instants as text. Probe T1: `…10:00:00Z` ranked **later** than `…10:00:00.500Z`; the raw spelling stays in engine state until a store write. For `noticeSentAt`, a stored canonical value against a differently spelled `sentAt` is likewise a text comparison (derived).

### Sharing and order
- Claims of one email, and units of one run: **always share** `now.device` (one input; H3, H3b).
- A run and a displacement, or two runs: separate inputs; equality neither prevented nor required. User actions: no writer.
- A later-applied decision can carry an **earlier or equal** instant; nothing checks (H4).
- Replay uses the recorded `context.now` (`replay.ts:32-52`), so the same instants; new record IDs differ (`@0:…`). Derived.
- Retry: `transact` returns `already_applied` when the stored decisions' `contentDigest`s match, without writing (`store/kernel.ts:200-209`). Who computes the digest, and whether it covers instants, is **unresolved** (unbuilt). A fresh `decide` with a new `now` yields new instants.
- Re-decision and rebuild: no code (`Decision.revision`/`supersedes` are fields only).
- The store runs transactions one at a time (`kernel.ts:111`), but marks carry the caller's time, not commit order. `eventSeq` is not put on them.

| Property | Status |
|---|---|
| canonical format at rest | **enforced** (codec) |
| canonical format inside the engine | **absent** (caller's convention) |
| monotonic across operations | **absent** |
| unique per operation or per attempt | **absent** |
| one value within one run | follows from the single input (derived) |
| mark written once | **conventional**: producers filter (`decide.ts:398, 967`; `displace.ts:71`); `applyChanges` and the store would overwrite |
| instant order = event order | **assumed** by `holdsBefore` (`allocation.ts:41`) |
| equal instant = same operation | not tested by any code; not true (H3b vs separate runs) |

Code that orders or compares instants: `allocation.ts:41` and `owner.ts:585` only; `compareInstants` is exported and unused by the engine. **Enumerated.**

**Coverage:** `decide.ts`, `displace.ts`, `state.ts`, `owner.ts`, `allocation.ts`, `replay.ts`, `canonical.ts`, `core/{time,types,systemClock,index}.ts`, `records/{schema,records}.ts`, `store/kernel.ts`; greps for `now.`, `anchored`, `.now()`, `systemClock`, `sentAt`, `decidedAt`, `monotonicMs`, `eventSeq`, `rebuild|retry|supersedes|contentDigest|compareInstants`.

**Surprised:** an anchored time is available on every decision, and the marks use the device time.

---

## Cross-mission discoveries
1. Ended payments can be invisible: `source: scheduled` ones everywhere (`combine.ts:316`); displaced-then-ended ones on every current occurrence (H6).
2. A linked, ended payment whose host row leaves the cycle drops out of that cycle's balance add-back (probe P).
3. `reversedAt` marks both "rescheduled" and "failed or cancelled", with no field that tells them apart.
4. Overlay changes do not raise an occurrence's revision (`store/effects.ts:119-124`).

## Partial or cold
None cold. Unresolved only where code does not exist or the host is outside the source: withdrawal and merge marks; `Change` → store mapping and retry digest; host `paymentId` stability.

## Procedure notes
- No `ep-ref` reference and nothing under any `items/` folder other than this dispatch was opened. However, two broad listing commands run at the application root printed `items/` file **names** (`git ls-files`) and recent commit **subjects** (unfiltered `git log --oneline`), some of which mention earlier reviews and repairs. No such file or diff was read, and no finding rests on them.
- A search of `AGENTS.md` for the Workers section also printed some neighboring sections.
- Registered roots were left unchanged; probes ran in `/tmp`.
