# REPORT: group 6, the combined view (M14, M15, M16)

Revision read: `f91b06bc17197723cd85dcfa5470a7666c38262e` for `/home/claude/billtap---emailpayments-src/src` and `.../context`;
the `-design` copies are from the same revision. All `path:line` below are at that revision. Cited lines in the missions
(`combine.ts` 139-156, 249-261, 288-325) hold the symbols named. Types: `CombinedCycle` and `Change` live in
`src/engine/types.ts` (303, 170-200); `CycleState` is `RecordOf<'CycleState'>` from `src/records/records.ts` (237; fields
185-201); `EmailCycleView` is in `src/app/types.ts` (96 for `closed`); `HostOccurrence` is in `src/ports/host.ts` (8-38).
There are three `types.ts` (`app/`, `core/`, `engine/`).

Reproduction: in a disposable copy `/tmp/repro-g6` (src copied, `npm ci --ignore-scripts`, `npx jest`). The roots and their
Git state were not touched. Three scratch test files there (`src/engine/__tests__/reproG6.test.ts`, `reproG6b.test.ts`,
`reproG6c.test.ts`) drive `decide` and `applyChanges` in sequence and print the cycle record after each step. Where I say
"reproduced" below, I ran it there. Existing suites `combined.test.ts`, `reviewCycle3.test.ts`, `reviewCycle7.test.ts` pass in
the copy (125 tests).

Confidence tiers: **High** = read in code and, where marked, reproduced; **Medium** = read in code, not run; **Low** = inference.

---------------------------------------------------------------------------------------------------------

## M14 · A · path trace: `remainingCents`, `settled`, basis

**Reach: enumerated** for the branch structure of `combineFacts` (one function, 95-180; every branch read). **Observed** for
the input-by-branch effects (read, and probed by running `combineFacts` through `evaluate`/`world` helpers, `reproG6b.test.ts`).

### M14.1 Path from records to facts (`cycleFacts`, combine.ts:280-382)

1. `findOccurrence` finds the host occurrence in `state.host` (271-277); `cs` is the stored `CycleState` for the key (282).
2. Email rows (288-328). `lastHeld` (293-298) picks, per attempt, the allocation that last held it (live beats any reversed;
   among reversed, the latest `reversedAt ?? mergedAt`; ties by allocation id). Loop 299-328 skips allocations of other cycles
   or suspended ones (300). Per attempt lifecycle:
   - `withdrawn` (305-307): one row in `withdrawnPayments` (`oneRow` only); never an `emailPayments` row.
   - `scheduled` (308-312): live allocations sum into `scheduled`; no row.
   - `source !== 'scheduled'` (313): `accepted` (315-320) is a row only if not reversed and not (merged without a linked
     payment); `failed`/`cancelled` (321-326) is one row (`oneRow`) with `endedOn = att.endedOn ?? null`.
   - A row carries `linkedTo` when `att.linkedPaymentId` is set.
3. Rows sorted by date then ref (329). Overlays are those whose payment is on this occurrence (330-341); `status` defaults to
   `'confirmed'` (335); `failedOn` is the overlay's.
4. `expected` (350-357): `cs.settledAmount` first (basis `user` becomes `whole_bill`, else `assumed_from_range`), else
   `cs.expected`. `balanceAsOf` (358-360) from `cs.balanceAssertion` (`statementDate` becomes `asOf`). `closed` (361-362):
   `closedRedacted === true` gives `details_removed` and wins over `closedBy` (pinned `combined.test.ts:1007`); else `closedBy`
   (including `skipped`). `toCheck` = `cs.openRedacted.paymentsToCheck` (347). `needsPlacing` (366-376): suspended allocations
   of the same bill on other cycles, accepted attempts only, only when this occurrence is `open`. `manualPayments` (377-380):
   pending payments in state `recorded` with a payment id.
5. `combinedOf` (385-389) = `combineFacts(host occurrence, cycleFacts)`. `combineCycle` (267-269) is the boxed wrapper.

### M14.2 `combineFacts` in order (combine.ts:95-180)

**Step 0, computed for every branch (98-135).**
- `pairEnded` (98-101): payment id to `endedOn` for every non-accepted email row with `linkedTo`.
- Each host payment becomes a `BilltapRow` (102-122): amount and date take the user's correction from any overlay
  (`correctionFor`, 47-57); `failed` = a failed overlay (`overlayFor`, 60-70: a failed one wins whatever its position) OR its
  linked pair ended; `failedOn` = the overlay's `failedOn ?? null` when the overlay failed, else the pair's `endedOn`, else
  null (116: an overlay failure with no date does not fall back to the pair's date); `flagged` = id in `toCheck`;
  `amountChanged` = overlay amount differs from the host amount (120).
- A BillTap row counts iff not failed and not flagged (123).
- `heldBy` (127; `heldByBilltap`, 201-232): accepted linked rows are held; unlinked accepted non-manual rows pair greedily
  (date then id) with a no-overlay counting BillTap row of equal amount within 5 days unless `manualPayments.notLinkableTo` bars it.
- `countedEmail` = accepted rows not held (127); `countedPayments` = counting BillTap rows then `countedEmail` (130-133);
  `flaggedPayments` (134).

**Branch 1, closed (139-144).** If `f.closed` (any reason): `owedCents 0`, `remainingCents 0`, `settled true` (flagged payments
do not stop it: probe P8), `notYetScheduledCents 0`, `totalsCents` = 0 for `details_removed` else `sum(countedPayments)`,
`basis 'closed'`. Nothing after this is read: balance assertion and expected are ignored (probe P9). Pinned by
`combined.test.ts:446` (S-51 E), `:931` `:937` (S-66 3, 4), `:1007` (S-66 11).

**Branch 2, balance assertion (148-159)**, when `f.balanceAsOf` is present and not closed:
`remaining = floor0(balance + addBack - sum(after))`, `basis 'balance'`.
- `addBack` (151-156) = amounts (as corrected) of BillTap rows that are `failed`, `paidOn <= asOf`, `failedOn !== null`,
  `failedOn > asOf`; plus unlinked non-accepted email rows with `paidOn <= asOf`, `endedOn !== null`, `endedOn > asOf`.
  Linked ended rows are not added (the BillTap row carries the failure via `pairEnded`).
- `after` (157) = `countedPayments` with `paidOn > asOf` (both sides; held email rows are not in `countedPayments`).
- Not read here: `expected`, `host.owedCents`, `host.remainingCents`, `host.reconciled`, `payments[].intent`, `stillSettles`.
- Pinned: S-40..S-43 (`combined.test.ts:37-221`), S-45 (`:250`), S-66 6 (`:952`).

**Branch 3, expected (160-163)**, when no balance and `f.expected`: `remaining = floor0(expected - sum(countedPayments))`,
`basis 'expected'`. `expected` is the settled amount when `cs.settledAmount` exists (350), else `cs.expected`. Intent,
host figures and ended rows are not read. Pinned: S-51 A-D (`:415-445`), S-59 (`:781`), S-66 1, 2, 10.

**Branch 4, no expected amount and no balance figure (164-167):** `remaining = floor0(billtapSide(...) - sum(countedEmail))`,
`basis 'billtap'`. `billtapSide` (235-264):
- 4a `host.reconciled` (241-248): `extra` = for each BillTap row, `originalCents` if it does not count, else
  `originalCents - amountCents` if reduced (a raised amount adds nothing); `side = min(host.owedCents, host.remainingCents + extra)`.
  `stillSettles` is not consulted. Pinned S-49 (`:349-387`).
- 4b not reconciled: if any row satisfies `stillSettles` (249-261), `side = 0`; else `side = max(0, host.owedCents - sum(counting BillTap amounts))`
  (262-263). `host.remainingCents` and `host.state` are not read in this sub-branch (probe P1: a host occurrence with
  `state 'settled'`, `remainingCents 0`, no payments, no email, no expected, no balance, no closure gives `remaining = owedCents`, `settled false`).
- `stillSettles(p)` is true only when all hold: `p.intent === 'settled'`; `p` counts; `!p.amountChanged`; for every other
  BillTap row `r` with `r.originalOn <= p.originalOn` (host dates, not corrected dates): `r` counts and `r.amountCents >= r.originalCents`;
  no email row with `paidOn <= p.originalOn` has status other than `accepted` (any ended row, linked or not, whatever `endedOn`); no
  `withdrawnPayments` entry with `effectiveDate <= p.originalOn`; no `needsPlacing` entry with `paidOn <= p.originalOn` (250-259).
  Rows dated after `p` are never read (254 skips them, 256-258 compare `<=`).
- When a settling payment exists the result is `0 - sum(countedEmail)` floored to 0, so email payments cannot change it.

**Tail (169-179).** `owedCents = f.expected?.amountCents ?? host.owedCents` (so a balance-basis cycle reports the host's owed unless an
expected amount is also stored; probe P10: owed 8000, remaining 2000, basis balance). `settled = remaining === 0 && flaggedPayments.length === 0`.
`notYetScheduledCents = floor0(remaining - (scheduled ?? 0))`. `totalsCents = sum(countedPayments)`.

### M14.3 Table: input x branch (effect on `remainingCents` / `settled`)

| Input | closed | balance | expected | billtap, reconciled | billtap, not reconciled |
|---|---|---|---|---|---|
| Closure (any reason) | decides: 0, settled | n/a (branch unreachable) | n/a | n/a | n/a |
| `closedRedacted` | as closure; `totalsCents` 0 | n/a | n/a | n/a | n/a |
| Balance assertion | ignored | sets base amount | ignored | ignored | ignored |
| Expected / settled amount | ignored | ignored (only changes `owedCents`) | sets base | ignored | ignored |
| Live email row, not held by BillTap | in `countedPayments`/totals only | subtracted only if `paidOn > asOf` | subtracted | subtracted (after side) | subtracted after side (no effect when a settling payment exists) |
| Live email row held by BillTap (linked or paired) | not counted | not counted | not counted | not counted | not counted |
| Manual email row (`source 'manual'`) | totals | as live row | as live row | as live row | as live row, never paired |
| Ended email row (failed/cancelled), unlinked | none | adds amount back iff `paidOn <= asOf < endedOn` | none | none | none, except it makes every `settled` payment dated on or after the row's `paidOn` stop settling |
| Ended email row, linked to BillTap payment `Q` | none | `Q` becomes failed (date = row's `endedOn`); `Q` added back iff `Q.paidOn <= asOf < endedOn` | `Q` stops counting | `Q` stops counting (`extra` += original) | `Q` stops counting and stops settling; also blocks other settled payments dated on or after the row's `paidOn` |
| Withdrawn (undo/remove) email payment | none | none | none | none | blocks `settled` payments dated on or after its `effectiveDate` |
| `needsPlacing` (displaced) | none | none | none | none | same blocking as withdrawn |
| BillTap entry, intent `settled` | counts (if live) | counts only if `paidOn > asOf`; intent ignored | counts; intent ignored | counts/not by overlay; intent ignored | 0 owed while it still settles; else counts at its amount |
| BillTap entry, intent `partial` | as above | as above | as above | as above | counts at its amount; never settles |
| Any other intent | none exists: `intent` is `'settled' \| 'partial'` at `ports/host.ts:26`, `combine.ts:83`; the only other intent field is `PendingManualPayment.settlementIntent` with the same two values (`records.ts:130`, `host.ts:69`), never read by `combineFacts` | | | | |
| Overlay `failed` on an entry | stops counting (totals); added back iff `paidOn <= asOf < failedOn` (undated failure: never added) | n/a | stops counting | `extra` += original | stops counting, stops settling; also blocks other settled payments dated on or after it |
| Overlay amount/date change | corrected value used | corrected value used | corrected value used | reduced amounts add to `extra` | `amountChanged` (amount only) ends that payment's own settle; reduction also blocks later settled payments |
| `toCheck` flag | `settled` stays true; flagged ids listed | stops counting; blocks `settled` flag | same | same | same; also blocks settle |
| `stillSettles` | not read | not read | not read | not read | read |
| `scheduled` | none | `notYetScheduledCents` only | same | same | same |

Rows that read "n/a" are unreachable because the earlier branch returns. Reach: derived from the single function.

### M14.4 No expected amount and no balance figure (attention item)

Order of reading: closure (139) is tested first and, when absent, balance (148) then expected (160) are tested and found absent;
`basis 'billtap'` (166). Then what counts is read only from the host row and email rows:
- Host figures read: `owedCents` always; `remainingCents` only when `reconciled`; `state`, `deferred`, `cancelling`, `uncertain`,
  `blockedBy` never (combine.ts has no read of them; `HostOccurrence` fields at `ports/host.ts:11-37`).
- With no BillTap payment and no closure, remaining = `owedCents - sum(countedEmail)` floored at 0 (probes P1, P2: 10000, then 6000 after one accepted 4000 email).
- A live email row that equals a BillTap payment's amount within 5 days is held (not subtracted) while that payment has no overlay and counts.
- An ended email row alone changes nothing in this branch (nothing counted, no BillTap payment to unsettle).
- Stored `closedBy 'skipped'` and `closedRedacted` leave the branch via 139 before this.
- Tests that pin the branch: S-46..S-50, S-52..S-58 (`combined.test.ts:279-780`), S-66 5, 7, 8, 9 (`:943-998`), S-45, S-67/S-68 through coverage and scheduling (`decideCombined.test.ts:77`, `:157`).

### M14.5 Interactions between the user's entries, ended email rows and the `settled` intent (probes, `reproG6b.test.ts`)

All with owed 10000, no expected, no balance, not reconciled:
- P3/P7 (settled 6000 on 10-10 plus an email row dated after it): remaining 0 (settles; email rows dated after the entry never read by `stillSettles`). Note in P3 the email row is also paired with the BillTap entry (6000, 2 days); S-56 (`combined.test.ts:633-675`) pins the unpaired cases.
- P5 (settled 6000 on 10-10; email 4000 dated 10-05 failed, ended 10-08): remaining 4000, settled false. Pinned S-54 A, S-57 A (`:540`, `:678`).
- P6 (same with intent `partial`): remaining 4000. The result is the same, by a different route (never settles, counted 6000).
- P4 (partial 6000 alone): remaining 4000. Pinned S-48 (`:324`).

### M14.6 Surprises and gaps

- `combineFacts` reads `balanceAsOf` before `expected` (148 before 160) with no date comparison between them; spec 07 lists expected (step 4) before balance (step 5), and DD-38/handoff say each outranks BillTap's default.
- Closed branch ignores `toCheck`: `settled` is true with `flaggedPayments` non-empty (probe P8). No test pins closed plus flagged (searched `closedBy` with `openRedacted` across `src/engine/__tests__`: none).
- A balance-basis cycle with an undated failure (overlay failed without `failedOn`, or ended row with `endedOn null`) is neither counted nor added back (probe P14; tests searched for balance plus undated failure: none).
- `owedCents` is 0 when closed (141), the expected amount when one is stored (even when the balance branch decides), else the host's.
- `BilltapRow.failedOn` ignores the pair's date once an overlay failure exists (116).

Coverage line (M14): read `src/engine/combine.ts` in full; `src/ports/host.ts:1-80`; `src/engine/types.ts:170-319`;
`src/engine/relate.ts:60-185`; grep `intent|settlementIntent` over `src` (non-test); `src/engine/__tests__/combined.test.ts` (headers 1-36, 86-134,
250-460, 906-1012 in full; describe/it index for the rest), `decideCombined.test.ts` index; ran probes P1-P16 (`reproG6b.test.ts`).

---------------------------------------------------------------------------------------------------------

## M15 · B · contract: what the governing texts say a cycle owes

Locations: `S` = `/home/claude/billtap---emailpayments-src/context/specs/BillTap-Email-Payment-Detection/`;
`H` = `/home/claude/billtap---emailpayments-design/FEAT-001-design-08_HANDOFF.md`; `D` = `.../FEAT-001-design-04_DECISIONS.md`;
`N` = `.../FEAT-001-S3-DESIGN-NOTES.md`. No figure below is taken from engine output. Claims are marked
**specified** (spec text), **design ruling** (DD/handoff, frozen FEAT-001 design) or **design note** (S3 notes amendments).
**Reach: enumerated** (the cited files were searched by keyword for each case; searches listed in the coverage line).

### Governing general rule (07 "The combined view", `S 07-BillTap-App-Integration.md:366-391`)

Steps (verbatim):
- (`:374`, step 1) "Start from BillTap's payments for the occurrence. A payment with an overlay takes the overlay's amount and date when it has them ... a failed overlay marks it failed on its failure date. A payment in `toCheck` is flagged "Check this payment". Then add the email payments: accepted ones, and failed or cancelled ones with the date they ended. A user payment with no overlay and an accepted email payment that pass the same-payment test count once, until `reevaluate` records the link."
- (`:375`, step 2) "Accepted payments count. Failed, cancelled and flagged payments stay in history and count for nothing."
- (`:376`, step 3) "A closed state owes $0 with no payment and is settled."
- (`:377`, step 4) "The expected amount when there is one: from a statement, a minimum due, "That was the whole bill", or assumed from the usual range when the user has that setting on. Otherwise BillTap's amount less its own adjustments, `owedCents − adjustmentCents`, so an overlay's amount replaces the user's entered amount without counting either twice."
- (`:378`, step 5) "When a past-due statement set one, what's still owed is that balance, plus each payment that took effect on or before the statement date and failed after it, less each counted payment that took effect after it. Earlier payments stay in history and are never subtracted again. Without one, what's still owed is step 4 less the counted payments."
- (`:379`, step 6) "What's still owed never goes below $0. The occurrence is settled when it is $0 and no payment is flagged."
- (`:381`) worked example: "Two accepted $50 payments and a statement dated Nov 1 showing $20 past due leave $20 due; a $10 payment on Nov 3 leaves $10 ... If one $50 payment is then returned Nov 4, $60 is due; returned Oct 28, it was already in the balance, and $10 stays due."

Departure flagged: 07 step 4's "BillTap's amount less its own adjustments, `owedCents − adjustmentCents`" is replaced by design ruling
DD-38 (`D:150`): "BillTap's `remainingCents` is authoritative for its own side. `combineCycle` keeps 07's arithmetic when there is an expected amount, a statement balance or a closed state ... without one it starts from BillTap's remaining, recomputed by BillTap's own law when an overlay fails or flags a BillTap payment, and subtracts the email payments BillTap does not hold. `adjustmentCents` and `pendingPayment` leave the port". Refined by DD-45 (`D:174`): "A BillTap payment with intent `settled` settles BillTap's side only while its own amount and every payment dated on or before it are unchanged (the table in C4); otherwise BillTap's side is computed from amounts." Whether `IN-FORCE.md`/`DECISIONS.md` in the workspace supersede these was not readable to me (outside my dispatch); the copies at `-design` are what I read.

Handoff C4a, combined-view bullet (`H:492-516`), verbatim in part:
- (`:492-497`) "With an expected amount, a statement balance or a closed state, 07's arithmetic over counted amounts stands: verified evidence of what was owed outranks BillTap's settle-by-date default. Without one, what's still owed is BillTap's side less the counted email payments BillTap does not hold (unlinked, never excluded by DD-34, and including DD-46's manual payments), floored at $0."
- (`:497-503`) "**BillTap's side**: when `reconciled`, `remainingCents` plus the amounts of BillTap payments that no longer count or were reduced, capped at `owedCents`; otherwise $0 if at least one BillTap payment with intent `settled` still settles by the table below, and else `owedCents` less the BillTap payments that count, at their overlaid amounts. The principle: a settle declaration rests on its own amount and on the payments that preceded it."
- Table (`:504-511`): nothing below: yes; overlay confirms at same amount or link merges: yes; overlay changes P's amount: no; "P failed or was returned (an overlay, or its linked pair, DD-30)": no, P counts for nothing; "a payment of either side dated on or before P now counts for nothing or less: failed, returned, cancelled, withdrawn by Undo or remove (`withdrawnPayments`), displaced to another cycle (`needsPlacing`), or reduced by an Update": no; "a payment of either side dated after P changed in any way": yes.
- (`:513-515`) "A payment dated on or before P that had already stopped counting when P was entered also ends P's settle; the cycle then reopens and asks, which costs a tap (principle 7)."

### Case 1: a cycle with no expected amount and no balance figure

- **Specified (07):** step 4 "Otherwise BillTap's amount less its own adjustments" and step 5 last sentence "Without one, what's still owed is step 4 less the counted payments" (`S 07:377-378`). Spec 03 `:108`: "Expected amount. The amount on a verified statement for this cycle. Without one, the bill's fixed amount, to the cent".
- **Design ruling:** DD-38, DD-45 and handoff `H:497-503` quoted above replace the `adjustmentCents` mechanism with BillTap's side (`reconciled` / settle table / `owedCents` less counting payments), less counted email payments not held.
- Design notes `N:340-370` (section 5, items 13-14) restate it: "Otherwise BillTap's side − counted email payments BillTap does not hold ... Floors at $0. Settled = $0 and nothing flagged."
- Silent: whether a host occurrence the host reports as settled, with no BillTap payment and no email payment, owes anything. Searched `S 0[0-7]`, `H`, `D`, `N` for "settled" with "no payment" and the host `state`; the contracts discuss host `state` only through `isOpen`-style matching, not in the arithmetic. (Does not matter to branch outcome in code: `host.state` is unread.)

### Case 2: a user's entry, by settlement intent, dated after an email payment that later failed

- **Specified (spec):** silent on settlement intent as a concept of the user's entry in the combined view. Searches: `settlementIntent|settlement intent|partial|whole bill` over `S 00-07`: hits only `S 01:98` ("Partial, $39.99 still due" / "That was the whole bill."), `S 03:109` (partial payments Ask), `S 05:248`, `S 07:263` (`record_partial` / `whole_bill`), none of which state how a later failure of an earlier email payment affects an entry.
- **Spec for the failure itself:** `S 03:157` "That payment is marked failed, with the date the failure took effect, and its allocations reversed; the cycle reopens only if the remaining payments no longer cover it. Failed is final: a failed or cancelled payment is never restored." and 07 step 2 (failed payments count for nothing).
- **Design ruling, entry intent `settled`:** table row "a payment of either side dated on or before P now counts for nothing or less: failed, returned, cancelled ...": "no" (`H:504-511`): P stops settling and the cycle owes `owedCents` less counting payments (`H:499-503`). The "dated after" row concerns a payment dated after P, not P dated after the failed payment; an email payment dated on or before P that failed is the "on or before" row, whatever its failure date relative to P (`H:513-515` extends it to payments that had already stopped counting when P was entered).
- **Design ruling, entry intent `partial`:** no table row; it is not a settling payment (`H:499-500` "at least one BillTap payment with intent `settled`"), so it counts at its amount against `owedCents`. DD-35 (amended) (`D:151`): "Intent is `partial` whenever the decision counted an email payment in the cycle, so a later return still reopens it against BillTap's law".
- **With an expected amount, a balance or a closure:** `H:493-496` says 07's arithmetic over counted amounts stands, so intent plays no part; the email payment's failure effect is given by step 5's add-back (failure after the statement date) or step 4's subtraction of counted amounts.
- Gap: no text states a case where the entry's date is after the failed payment's *failure* date and the entry is `partial`; the table is silent on it (the result follows from "counts at its amount" only by reading the table's complement).

### Case 3: ended (failed, returned, reversed, undone) email payments

- Failed/returned/cancelled: "stay in history and count for nothing" (`S 07:375`); step 5 add-back: "plus each payment that took effect on or before the statement date and failed after it" (`S 07:378`); `S 03:161`: "a return dated after the statement adds its amount back, and one dated on or before it is already in the balance. A return whose email gives only the date it was sent counts as on or before the statement when it was sent then; sent later, its date can't be told, and it goes to Reconcile."
- Linked pair: DD-30 (`D:105`): "(1) a verified return, failure or cancellation resolved to A ... marks A failed and writes a failed overlay on P with the same date; (2) ... `combineCycle` count A and P once ... (3) Undo or remove of A withdraws A and removes the confirming overlay, so P stands as entered".
- Undone/removed: `S 03:167-169` (Undo: "the user removes it from payment history ... Undo never deletes the evidence; it records the decision as `rejected`"); the handoff table lists "withdrawn by Undo or remove (`withdrawnPayments`)" among rows that end a settle (`H:509`). Silent: how a withdrawn email payment dated on or before a balance assertion's date is treated in the balance arithmetic (07 step 5 mentions only "failed after it"). Searched `withdrawn|undo|Undo` in `S 07`, `H` (C4a), `N` section 5 and A12, A29, A30.
- Failure with no readable date: spec says Reconcile (`S 03:161`) for the sent-later case; `S 03:159` "When the dates can't be read, Ask". The arithmetic for a failed payment whose date is absent is silent.

### Case 4: a cycle with a "nothing due" closure

- **Specified:** `S 03:63` (Statement row): "an explicit $0.00 from such a locator closes the cycle as nothing due: reminders cancelled, no re-ask, and no miss counted against the binding"; `S 05:263` (CYC-18): "Statement closes the cycle as nothing due; no re-ask at D+5". 07 step 3: "A closed state owes $0 with no payment and is settled." Step 8 (`S 07:382`): "A cycle closed with no payment, or with its details removed, adds nothing" to totals.
- **Reopen after a return:** `S 03:157` (cycle "reopens only if the remaining payments no longer cover it") plus the Reopen row; `S 05:283` (CYC-38): "October's payment is marked failed and October reopens (Reopen)". Whether a "nothing due" closure is a $0.00 balance as of the statement's date (so that a return dated after it adds the payment back, and one on or before it does not) is **design note** A30 (`N:733-738`): "A statement's closure is a $0.00 balance as of its date, whatever closed the cycle ... citing 03 Statement row, 'Balance as of the statement'". The spec text itself says "balance" only for a past-due amount (`S 03:161`); it does not state that nothing due is a $0.00 balance. This is the design note's reading, not spec text.
- **A newer statement:** `S 03:161` "A newer statement replaces the assertion."; design note A28 (1) (`N:704-706`): a newer statement setting an amount owed "lifts the "nothing due" an older statement closed the cycle with ... The user's closures stand."

### Case 5: a cycle with a balance assertion

- Definition (`S 03:19`): "Balance assertion | A statement's past-due amount, read as the remaining balance on the statement date, with the decision that read it". Rule: `S 03:161` (quoted in case 3) and 07 step 5; worked numbers at `S 07:381` and `S 05:286` (CYC-41): "Owed after each step: $0.00, $20.00, $10.00, $10.00, $0.00 ... A return dated Oct 28 is already in the balance; one dated Nov 4 adds $50.00; one with no readable date goes to Reconcile." Also `S 03:159`: "A past-due amount counts only against payments that took effect before the statement's date ... A statement never marks a payment failed".

### Case 6: closure and assertion together, or assertion and expected together

- **Specified/design:** silent on precedence between a closure and a balance assertion held together and between an assertion and an expected amount that a newer statement sets. 07 numbering puts "closed" (step 3), "expected" (step 4), "balance" (step 5) in that order, with step 5 beginning "When a past-due statement set one" (i.e. it does not say "instead of step 4"). `H:493-496` lists "an expected amount, a statement balance or a closed state" as one family in which "07's arithmetic over counted amounts stands" without ranking them. `N:340-370` item 13 orders them "Closed → $0, settled. Balance → ... Expected → ... Otherwise ...". Related text: "A newer statement replaces the assertion" (`S 03:161`; the design notes A24 (3), A25 (1), A27 (1) (`N:671-684, 692-703`) define "what a cycle's balance rests on" as newest of statement date, assertion date, closure date).
- Searches for a ruling on precedence: grep `closure|nothing due|balance assertion|balanceAsOf` over `S 03/07`, `D`, `H`, `N`; no sentence compares a closure's reading to an assertion's or an expected's.

### Silent / gap summary (M15)

1. Whether a cycle the host reports as settled with no payment and no email figure owes anything (host `state` unread).
2. Intent `partial` entry dated after an email payment that failed (no table row).
3. A withdrawn (undone) email payment dated on or before an assertion's date in the balance arithmetic.
4. A failure with no date in the balance arithmetic (Reconcile only for the sent-later return).
5. Precedence of closure vs assertion vs expected; whether "nothing due" is a $0 balance (A30 reads it so; spec does not say).
6. Equal-date statements (see M16).
7. Spec has no section titled "glossary"; the nearest are the `S 03:9-19` record table ("Settled amount", "Balance assertion") and `S 03:108` ("Expected amount"). I treated those as "03 glossary".

Coverage line (M15): read `S 07:176-216, 366-399, 540-566`; `S 03:1-70, 104-170`; `S 05:263-289, 438-506` (greps); `S 01` (greps for owed/settled/skip); `H:199-209, 289, 404, 440-516, 1163`; `D` lines 80-190 by grep for DD-06, 25, 27, 30, 34, 35, 38, 45, 46; `N` sections 5, A7, A12, A16, A24, A25, A27-A31. Greps: `glossary`, `settlementIntent`, `partial`, `adjustmentCents`, `closure`, `nothing due`, `balance assertion`, `skipped`, `withdrawn|undo` over the above. `CONTRACTS.md`, `SCOPE.md`, `HOST-REFERENCE.md`, `SETUP.md`: grepped for `combined|remaining|owes|owed`: only unrelated hits.

---------------------------------------------------------------------------------------------------------

## M16 · I · joint consistency: closures and balance assertions on one cycle

**Reach:** writers **enumerated** (grep over all of `src` non-test for `closedBy`, `closedRedacted`, `balanceAssertion`, `set_closure`, `clear_closure`,
`set_balance_assertion`, `move_cycle_state`, `'skipped'`; plus `records/`, `store/`). Sequences: **reproduced** (A, B, C, D, E, F, G, H below,
`reproG6.test.ts`) or **derived** (move onto a populated target: read and reproduced at the `applyChanges` level, `reproG6c.test.ts`;
the real-input path to a populated target is derived only).

### M16.1 Writers

Storage shape: `CycleState.closedBy?: 'nothing_due'|'settled_per_statement'|'skipped'` (`records.ts:195`), `closedAsOf?` (`:198`),
`balanceAssertion?: {amountCents, statementDate, decisionId}` (`:199`), `closedRedacted: bool` (`:200`). No cross-field validation in
the codec or schema (`records/schema.ts` has no refinement; `records.ts:185-201` fields are independent `opt`s); the store kernel
persists any combination (`store/kernel.ts:300-345` only guards plan fields). So any pair can be stored.

Writers of the closure (`closedBy`/`closedAsOf`), via `applyChanges` (`engine/state.ts`):

| # | Change | Emitter | Triggered by | Effect |
|---|---|---|---|---|
| W1 | `set_closure nothing_due` (+`asOf` = statement date when readable) | `decide.ts:901-904` in `statementChanges` | rule `R7.statement` (`rules.ts:151`), statement with an explicit qualifying `$0.00`, `sets` true, not `staleBalance` | `state.ts:157-163`: sets `closedBy`; sets `closedAsOf` or deletes it when no date |
| W2 | `set_closure settled_per_statement` (`asOf` = statement date) | `decide.ts:926` | `R7.statement` with an eligible explicit `$0.00` past due from an Auto-eligible template, for each earlier cycle `o` with `dueDate < statementDate`, `isOpen(o)`, not `olderThanBalance(o)`, card target not `statement_balance`, statement date readable (`decide.ts:906-929`) | same |
| W3 | `clear_closure` | `decide.ts:897-899` | `R7.statement` sets an `expected > 0` and the cycle's `closedBy === 'nothing_due'` | `state.ts:164-169` deletes `closedBy` and `closedAsOf` |
| W4 | `clear_closure` | `decide.ts:940` in `pastDueChanges` | rule outcome `reopen` (`R6.past_due.reopen`) and `closedBy` defined (any reason) | same; the preceding change in the same proposal is `set_balance_assertion` (939) |
| W5 | `clear_closure` (+ conditional `set_balance_assertion`) | `unclose`, `decide.ts:635-644`, called at `decide.ts:956` in `correctionOutcome` | rule outcome `reopen` on a correction unit: `R6.failed.reopen`, `R6.cancelled.reopen`, `R6.cancelled.accepted` (`rules.ts:104-134`) | clears; see assertion writer W7 |
| W6 | `move_cycle_state` | `displace.ts:65-68` (lineage move) | `displace` with a `replaces` successor | `state.ts:184-200`: for each `MOVED_FIELDS` entry (`state.ts:27-30`, includes `closedBy`, `closedAsOf`, `balanceAssertion`, `closedRedacted`) whose value on `from` is not undefined, overwrites `to`; then deletes all of them from `from` (`closedRedacted` reset to false) and marks `from` displaced |
| - | `statementClosureAsBalance` (`decide.ts:398-401`) | used only to build a hypothetical state for the coverage test (`decide.ts:429`, `applyChanges(..., -1)`) | not a persisted write | n/a |

Writers of `balanceAssertion`:

| # | Change | Emitter | Triggered by |
|---|---|---|---|
| W7 | `set_balance_assertion(amount 0, statementDate = closedAsOf)` | `unclose`, `decide.ts:639-643` | W5, only when the closure is a statement closure (`nothing_due` or `settled_per_statement`), has `closedAsOf`, and the cycle holds no assertion or one dated strictly before `closedAsOf` |
| W8 | `set_balance_assertion(past-due amount, statementDate)` | `pastDueChanges`, `decide.ts:939` | outcomes `reopen` / `alert` (and `correct` has no past-due route) with a readable statement date: `R6.past_due.reopen`, `R6.open.alert` (past due contradicts, `pastDueFacts` `decide.ts:444-472`); applied unconditionally on the cycle `pastDueCycle` names (`owner.ts:203-207`: the latest occurrence due before the claim's date) |
| W6 | `move_cycle_state` | as above | as above |

The assertion is never cleared except by W6 (from side). `apply_statement`, `set_settled_amount` (state.ts:136-148; `apply_statement` deletes `settledAmount` only), `end_hold`, `put_overlay`, allocation changes never touch it or the closure.

**Not written anywhere at this revision (specified only / unbuilt):**
- `closedBy: 'skipped'` has no emitter in `src` (grep `'skipped'`: only the record schema `records.ts:195`, view type `app/types.ts:96`, `combine.ts:34`, and fixtures `testing/storeSuite.ts:116`, tests). The card action `skip` exists as a type (`app/types.ts:35`); no handler.
- `closedRedacted: true` has no writer (only `false`, in `state.ts:40`, `:195`, fixtures); `openRedacted` (`toCheck`) none. Spec: 03 "Skip closes it as skipped by the user" (`S 03:150`); Delete email data (07 exercise 34) are unbuilt slices.
- `decideCycles`, `reevaluate`, `runDeadlines`, `act` have no implementation here (grep over `src`: only `app/types.ts`).

### M16.2 Which one `combineFacts` reads first

Closure (139-144), then balance (148-159), then expected (160-163), then billtap (164-167). With a closure and an assertion present, only the closure is read (probe P9: closed + balance 2000 + expected 8000 gives `rem 0, settled true, basis closed`). With an assertion and an expected amount, only the assertion is read (probe P10). `cycleFacts` orders `closedRedacted` before `closedBy` (361-362). The decide-side helpers read both by date instead: `balanceAsOf` (`decide.ts:364-371`) = the later of the assertion's date and a statement closure's `closedAsOf`; `balanceRestsOn` (`decide.ts:381-387`) also includes the cycle's own `statementDate`.

### M16.3 Coexistence of closure and assertion (and expected) on one cycle

All sequences use the engine: `decide` per email then `applyChanges`, each email against the previous state (helper `readInOrder`
modelled on `reviewCycle13.test.ts:26-35`). Setup: monthly bill, OCT due 10-15, NOV 11-15, DEC 12-15, $100 fixed, template-bound
binding with `autoBasis`. Statement dates are statement dates. Printed records come from the run.

| Combination | Can coexist? | Sequence | Evidence |
|---|---|---|---|
| `settled_per_statement` closure (asOf later) + assertion with older date | **Yes** | B: (1) a verified past-due notice $50 dated 10-20 on OCT (`R6.open.alert`): assertion (5000, 10-20), OCT open; (2) a verified statement dated 11-05 with explicit $0.00 past due (template locator) read 11-05 (`R7.statement`, `set_closure`): OCT `closedBy settled_per_statement`, `closedAsOf 11-05`, assertion (5000, 10-20) still present. `combineFacts` then: rem 0, settled, basis closed. | reproduced (`reproG6.test.ts` B); also stored directly in fixtures `reviewCycle3.test.ts:48-66`, `reviewCycle7.test.ts:73-80` |
| ... then a past due dated after the closure | closure cleared and assertion replaced | C (11-10 past due $70 read 11-12): `R6.past_due.reopen` writes assertion (7000, 11-10), clears closure | reproduced; pinned in kind by `reviewCycle13.test.ts:44-56` |
| ... then a past due dated between the two | no write | C' (11-01): `R6.not_contradicted`; closure and old assertion unchanged | reproduced; `reviewCycle10.test.ts:58-72` |
| ... then a return of a payment dated after the closure date | assertion replaced by (0, closure date); closure cleared | H: payment 3000 on OCT, same two statements, return dated 11-08: `R6.failed.reopen` writes `clear_closure` + `set_balance_assertion(0, 11-05)`; rem 3000, basis balance | reproduced |
| Equal-date: assertion (P, D) and `settled_per_statement` asOf D | **Yes** | F: past due $50 dated 11-05 (assertion 5000@11-05), then a $0.00 past-due statement dated 11-05 (not "older": `decide.ts:392-395` uses `<`), then a return of a 3000 payment dated 11-08: `unclose` keeps assertion because `cs.balanceAssertion.statementDate < closedAsOf` is false (`decide.ts:640`), so the closure's $0.00 is dropped and the assertion (5000, 11-05) stands: rem 8000, basis balance. | reproduced |
| `nothing_due` closure + assertion (older or equal date), nothing else on the cycle | **Yes, through an unclose** | A (zero): payment 10000 on OCT; (1) own statement dated 10-01 with $0.00 due: `nothing_due`, asOf 10-01, expected 0; (2) return of the payment dated 10-05 (`R6.failed.reopen`): closure cleared, assertion (0, 10-01), rem 10000; (3) own statement dated 10-08 with $0.00 due: `set_closure nothing_due asOf 10-08` (not stale: 10-08 >= 10-01); final record: `closedBy nothing_due`, `closedAsOf 10-08`, assertion (0, 10-01), expected 0, `statementDate 10-08`; rem 0 settled, basis closed | reproduced |
| `nothing_due` closure first, past due later on the same cycle | **No** (the same proposal clears it) | D: statement 10-01 $0.00 due, then past due $50 dated 10-20: `R6.past_due.reopen[set_balance_assertion, clear_closure]` | reproduced |
| `nothing_due` closure with an assertion dated later than the closure, produced by two ordinary statements | **None found** | derived: W8 writes an assertion only for a date later than the cycle's due date (`pastDueCycle`, `owner.ts:203-207`; the statement-owner rule `resolveStatement` `owner.ts:178-188` gives a statement to an occurrence due on or after its date, so a closure date for W1 is at most the cycle's due date); a W1 closure dated before an existing assertion is stale and skipped (`olderThanBalance`, `decide.ts:887`); W4 clears on the way in. Test E reproduces the skipped case (own statement 10-08 after assertion 10-20: no `set_closure`, `apply_statement` only). | derived + reproduced (E). Reach: derived under the `dateMeaning` readings used by `statementDateOf` (`relate.ts:151-153`); an undated statement writes no assertion and `staleBalance` is true when any date exists (`decide.ts:392-395`) |
| Closure + `closedRedacted` | closed wins (`combine.ts:361-362`) | no emitter sets `closedRedacted true`; reached only through stored records (fixtures `combined.test.ts:1007`) | observed in tests only |
| Assertion + `closedRedacted` (past due on a cycle with no `closedBy`) | would coexist: `isClosed` is true via `combinedOf(...).settled` (`decide.ts:412-418`), `R6.past_due.reopen` writes the assertion; `clear_closure` fires only when `closedBy !== undefined` (`decide.ts:940`), so `closedRedacted` stays and the closed branch still returns 0 | derived; unreachable at this revision because nothing sets `closedRedacted true` | derived |
| Assertion + expected amount, expected set by a statement dated after the assertion | **Yes** | A (pos 100) and G: after the unclose in A step 2 (assertion (0, 10-01)), own statement dated 10-08 with $100 due (A) or $80 due (G): `apply_statement` stores `expected` (10000 / 8000), no change to the assertion (`R7.statement[apply_statement, update_binding]`); `combineFacts` reads the assertion: G prints rem 10000, basis balance, expected 8000 stored | reproduced |
| Assertion + `settledAmount` | possible: `set_settled_amount` (W-other, `decide.ts:696-704`, `variableSettlement`) is written only when `facts.balanceAssertion === undefined` (`decide.ts:701-702`) so a settled amount after an assertion is not written; the other order (settled amount first, assertion later) is stored by fixture `displace.test.ts:213-217` and by W8 on a cycle holding one | derived (W8 has no guard on `settledAmount`) | derived |
| Closure moved onto a populated target | **Yes** | `move_cycle_state` copies only fields defined on `from`: from `{closedBy nothing_due}` onto a target holding `closedAsOf 10-01` and an assertion (2000, 10-02) leaves the target with `closedBy nothing_due`, stale `closedAsOf 10-01`, assertion (2000, 10-02); the source is emptied and marked displaced. Also `closedRedacted: false` from `from` overwrites a `true` on the target. Which real sequence populates the target before the move is not established. | reproduced at `applyChanges` level (`reproG6c.test.ts`); real path derived only |

### M16.4 What clears or keeps each

- Closure is cleared by W3 (only `nothing_due`, only when a new statement sets `expected > 0`), W4 (any reason, only on a past-due `reopen`), W5 (any reason, on a correction `reopen`), and moved by W6. `R6.failed.correct`/`R6.cancelled.correct` (covered cases) and `R6.open.alert` do not clear it (`decide.ts:953-960`: only `reopen` calls `unclose`). W3 does not clear `settled_per_statement`: an `expected > 0` from a statement dated not older than `closedAsOf` leaves the closure standing together with the new `expected` (derived from `decide.ts:897`; not run).
- `settled_per_statement` written by W2 only for cycles that are not already closed: `isOpen` is `combined.settled === false` (`relate.ts:67-71`) and a closed cycle is settled, so an existing closure is never overwritten by W2. `nothing_due` can overwrite an existing closure when the statement date is not older than `closedAsOf` (W1 has no check on `closedBy`); no sequence reaching that was run.
- Assertion is kept by everything except W6 (source side) and replaced by W8 (unconditionally) and by W7. W7 replaces only a strictly older assertion (or none); with an equal or newer assertion it is skipped and the closure's $0.00 is lost (sequence F).
- A closure written without a date (an undated statement `$0.00`, W1 with `statementDate === undefined`) deletes `closedAsOf` (`state.ts:160-161`); `unclose` then writes no assertion and `undatedStatementClosure` (`decide.ts:406-410`) turns a return tied to one payment into Reconcile (`correctionFacts` `decide.ts:435`).

### M16.5 Tests that pin or fail to pin

Pin: closure + older assertion stored: `reviewCycle3.test.ts:48-66`, `reviewCycle7.test.ts:73-90`; past due not replacing a newer
settle or assertion: `reviewCycle10.test.ts:58-72`; statement-vs-past-due order independence: `reviewCycle13.test.ts:44-75`;
nothing_due then a return: `reviewCycle16.test.ts:29-80`; assertion + settled amount moved: `displace.test.ts:203-239`; closed branch and
closed over balance: `combined.test.ts:446`, `:931-1010`.
No test found for: nothing_due closure with an older/equal assertion produced by a re-opened then re-closed cycle (A zero);
equal-date tie (F); an `expected` stored under an older assertion (A pos, G); closed plus `toCheck` (P8); `move_cycle_state`
onto a target that already holds closure/assertion fields. Searched `src/engine/__tests__` for `closedBy` with
`balanceAssertion`, `clear_closure`, `set_balance_assertion`, `nothing_due`, `move_cycle_state`.

Coverage line (M16): grep over all non-test `src` for the identifiers above; read `engine/state.ts:20-225`, `engine/displace.ts` in full,
`engine/decide.ts:340-470, 590-645, 700-720, 840-1007`, `engine/rules.ts:60-210`, `engine/owner.ts:140-230`, `engine/relate.ts:60-185`, `records/records.ts:185-295`,
`store/kernel.ts:292-345, 420-505`; test files `reviewCycle3/7/10/13/16`, `displace.test.ts:203-245`; ran `reproG6.test.ts` (A-H), `reproG6c.test.ts`.
Not read: `store/memory.ts`, `store/effects.ts` beyond the `CycleState` references.

---------------------------------------------------------------------------------------------------------

## Cross-mission discoveries

1. `matchAmount` treats a cycle as "statement backed" when `expected`, `settledAmount` or `balanceAssertion` exists (`relate.ts:171-172`), not when a closure exists, and reads `combined.remainingCents` (`relate.ts:173-176`), so a closed cycle without any of those is matched against remaining 0 (derived from `combine.ts:139-144`).
2. `isOpen` (`relate.ts:67-71`) and `isClosed` (`decide.ts:412-418`) both read `combined.settled`; a cycle whose payments cover its owed (no closure) is "closed" for correction rules and "not open" for W2.
3. The coverage test (`decide.ts:429`) applies `statementClosureAsBalance` to a hypothetical state, so a nothing-due cycle's coverage is computed on the basis-balance branch (assertion 0 at `closedAsOf`), not the closed branch.
4. `closedRedacted` and `closedBy 'skipped'` can be read by the combined view but are never written at this revision; the closed branch's `details_removed` totals rule (`combine.ts:142`) is exercised only by fixtures.
5. `combineFacts` ignores `host.state` and `host.remainingCents` outside `reconciled`; `isOpen` (`relate.ts:68`) reads `occurrence.state === 'canceled'` only.

## Partial or trail-cold missions

None cold. Partial inside M16: "real input path to a populated move target" (derived only; the observation that would settle it is a read of a `watchRead`/`reevaluate` sequence, unbuilt here, in which a successor key accrues email state before `displace` runs). Partial inside M15: whether workspace `decisions/IN-FORCE.md` supersedes DD-38/DD-45; those files are outside this dispatch's inputs.

Cleanliness: `/home/claude/billtap---emailpayments-src` was not modified; all runs were in `/tmp/repro-g6`.
