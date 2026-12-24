# REPORT: payment-received and payment-failure readings of one bill (MISSIONS-v16, M01–M16)

## 0. How to read this report

**Revision read.** `/home/claude/ep-cur` at `f982b898c2077fac6a09f3163da507efb5014435`, detached and clean. Comparison copy `/home/claude/ep-src` (`baa5d7c9a2d40520cb320217923307745d285579`). No web access, no `items/` content other than this dispatch, no forbidden path.

**Paths.** A bare file name (`owner.ts:420`) means `/home/claude/ep-cur/src/engine/<file>`. `old:` means the same file under `/home/claude/ep-src/src/engine/`. `spec/NN:L` means line L of `/home/claude/ep-cur/context/specs/BillTap-Email-Payment-Detection/NN-*.md`. `ref/` means `/home/claude/ep-ref/`.

**Words.** *Receipt* = claim of kind `received`. *Return* = claim of kind `returned` (`failed` and `cancelled` are named where they differ). *Event* = one `EngineEvent` (an `eventIndex` with one *interpretation*, i.e. claim list, per binding). *Read* = one `decide` call, one email. *Kept* = rule `R9.kept_as_evidence` (ignore, no change). *Carried return* = an entry of `EngineState.reportedFailures`. All dates are 2026, written mm-dd.

**What "observed" means here.** Probe scripts ran `decide` in disposable copies under `/tmp/r208/` (`npm ci --ignore-scripts`, `npx jest`). The registered roots were not touched. The probes live in `/tmp/r208/cur/src/zz/` (`kit.ts`, `m01/m02/m06/m08/m13/m14*.test.ts`); they are temporary and will not survive the workspace.

**The harness stands in for a caller that does not exist in this repository.** No production code calls `decide`, persists its changes, or produces `reportedFailures` (searched `src`; the only callers are tests and `replay.ts`). `kit.ts` therefore: (a) applies each proposal's changes with `applyChanges` and gives each read's provisional IDs a unique prefix; (b) supplies `reportedFailures` from earlier reads by the conditions written at `types.ts:61-70` (single owner, current revision, `verified_accepted`, not probation, `link` `none` or `same_email`, inbox or spam), **without** the 35-day filter; (c) never changes the host rows and never answers a card. Every cross-read result below depends on (a)–(c).

**Base fixture (chosen values are marked ◦).** Bill `bill-A`, monthly ◦(`cycleDays` 30, `lastPaid` $100 09-04), occurrences due 10-15 and 11-15, each owing $100, no payments. Binding `bnd-A1` revision 1, current, active, `autoLevel 'auto'`, `statementSeen false`, no probation, no `accountSuffix`. November cycle row: `statementDate` 10-20; no October cycle row. ◦Time zone America/New_York; ◦verified signer `acmepower.example`; ◦stamp freshness `{sequence 7, fresh}`; inbox; amounts meaning `paid` from a locator; no confirmation numbers, no suffix identifiers. ◦Email A is read and sent 10-13 (13:00Z), email B 10-26; each read's `now` is its own email's date whatever the order. ◦Same-email runs are dated 10-26 or 10-27.

**Short facts used throughout**
- Within one email, units are decided by kind rank (returns before receipts), then event index, then claim date, kind, canonical JSON (`decide.ts:96-111`, `claimOrder.ts`).
- `claimAmount` of a return = its `paid` or `scheduled` amount, else its only usable amount, else none (`relate.ts:216-228`). Only a `paid` amount of a receipt ties anything (`owner.ts:421-422`).

---

## Group 1

### M01 · path trace: the two emails in both orders

**Path.** `decide(input)` `decide.ts:168` → refuse malformed evidence `:169` → canonical order `:171` → provisional owners and units `:176-179` → per-unit loop `:190-201` (owner resolved once per event, against the state at that moment, `:191-196`; `decideUnit` `:589-614`; `applyChanges` `:188`) → returns `DecisionProposal[]` (changes, effects, cards, inputs). **The end of the path inside this repository is that array.** Nothing here consumes it: card actions are only declared (`app/types.ts:20-41,188`), with no implementation.

**Date limits evaluated**

| Limit | Value | Where |
|---|---|---|
| October window opens (no statement, monthly: due − 21) | 09-24 | `relate.ts:67-70,80-96` |
| November window opens (its statement) | 10-20 | `relate.ts:81-82` |
| Receipt's paid-cycle window closes (Oct due + 5) | 10-20 | `owner.ts:251` |
| Watch floor / cap for a 10-10 payment (mark + 14 / + 35) | 10-24 / 11-14 | `relate.ts:127-131` |
| Ordinary watch end | **10-24** | `relate.ts:114-118` |
| Provisional opening of November (11-15 − 21) | 10-25 | `relate.ts:140` |
| Correction watch end (later of the two) | **10-25** | `relate.ts:136-142` |
| "≤5 days after the failure" alternative in order BA | (10-25, 10-30]; 10-10 is outside | `owner.ts:514` |

The return of 10-25 is inside the correction end and one day past the ordinary end.

#### Order A then B (observed)

Read A. State before: no attempts, allocations, overlays or carried returns. Both October and November open.

| Unit | Resolution | Facts → rule | Changes, card, effect |
|---|---|---|---|
| event 0, $100 10-10 | no number (`owner.ts:473` skipped); no failed, tied or carried match (`:487-520`); no user entries (`:528-556`); `assignReceipt` → only October's window has opened → Oct (`:560,579-586`); nothing held (`:568`) → `relation new` | `match equal` → **R9.auto** (`rules.ts:191-197`) | `create_attempt` accepted $100 10-10, `allocate` Oct (`decide.ts:880-888`); `payment_row` card (undo/remove); `payment_confirmed` silent |
| event 1, $40 10-12 | amount differs from the new attempt (`relate.ts:167`); October now settled; November not open on 10-12; `receiptCycle` → Oct (`owner.ts:248-254`); `heldPayment` finds the accepted $100 (`:382-394`) → `other_accepted` | **R9.ask** | card `another_payment_email` (`same_payment` / `separate_payment`, `decide.ts:928-930`); no change |

State after A: attempt accepted $100 10-10; allocation on Oct; Oct settled. Carried returns: none. **Passed to the next read:** the attempt, the allocation, the cycle rows.

Read B, return $100 10-25, `dateMeaning payment`. `resolveCorrection` (`owner.ts:659`): pool = the attempt; no number or schedule ID; amount route: equal $100, `mark 10-10 ≤ 10-25 ≤ correction end 10-25` (`:677-691`) → one → `link one`, owner `existing_attempt` (`:710-716`). Facts: cycle closed, coverage uncovered (`decide.ts:502-525`) → **R6.failed.reopen** (`rules.ts:105-106`). Changes: `set_attempt_status failed`, `endedOn 10-25` (`decide.ts:397-409`, `state.ts:116-121`), `reverse_allocation` (`state.ts:130-131`). Effect `payment_reopened` high. No cycle closure or hold to undo.

#### Order B then A (observed)

Read B. No attempt, no entry: nothing linked; no receipt in this email, so `here` is false (`owner.ts:733-735`); `homeCycle(10-25)` = latest window opened = **November** (`:286-291`) → `link none`, cycle open → **R6.open.alert** (`rules.ts:140-145`). No change; effect `payment_failed` high **on November** (`decide.ts:1126-1134`). **Passed to the next read:** one carried return `{billId 'bill-A', observationId 'B', claim: returned $100 10-25}` (supplied by the harness); nothing else.

Read A.

| Unit | Resolution | Facts → rule | Changes, card |
|---|---|---|---|
| event 0, $100 10-10 | carried return passes the filter (`owner.ts:509-514`): equal amount, neither numbered, `watchedAt` true (`:362-365`: cycle of 10-10 = Oct; correction end 10-25 because `acted`). `failedRelation`: 10-10 ≤ 10-25 → `failed_on_or_before` (`:452-453,516`); cycle from `assignReceipt` = Oct (`:518`) | **R9.kept_as_evidence** (`rules.ts:180-183`) | none: an ignore writes evidence only for `R8.same_payment` / `R6.already_ended` (`decide.ts:707-711`) |
| event 1, $40 10-12 | carried amount differs; Oct still open (nothing was recorded) → `new`, `match below` | **R9.ask** | card `partial` (`record_partial` / `whole_bill`, `decide.ts:948`) |

#### Final state

| | A then B | B then A |
|---|---|---|
| October owed / remaining / settled | $100 / $100 / no | $100 / $100 / no |
| October recorded payments | $100 10-10 **failed**, allocation reversed | **none** |
| November | $100 owed, unsettled, no payment | same |
| Alerts | `payment_reopened` high, **October** | `payment_failed` high, **November** |
| Questions | `another_payment_email` $40 (Oct) | `partial` $40 (Oct) |
| Kept receipt | none | $100 10-10 |

**Variations (observed).** $40 at index 0: in A-then-B the $40 is decided first (partial card, records nothing), then $100 auto-records; everything else as above. $40 removed: same records and alerts, no question. November row with statement only, with statement + expected $100, with + `balanceAssertion`, or with no statement: identical finals. **B-then-A without supplying the carried return:** $100 auto-records, October settled, `another_payment_email` for $40, alert on November.

**Branches/tests pinning this shape:** `reviewCycle18.test.ts:3884` (S-80) and `:3439` (S-79); see M16.

**Disconfirming checks:** runs with four November rows, both index orders, and without the carried return (the receipt then records, so the carried entry is what keeps it).
**Surprise:** a one-day margin (ordinary end 10-24, return 10-25) decides how the receipt is treated; in order B-A the alert lands on November although the money in question is October's.

**Reach.** Observed: all runs above. Derived: line attribution. Excluded: what a host shows or does with cards and effects (no code). Unresolved: how a real caller would build `reportedFailures`.
**Coverage:** `decide.ts`, `owner.ts`, `relate.ts`, `rules.ts`, `state.ts`, `combine.ts`, `types.ts`, `canonical.ts`, `claimOrder.ts`; `__tests__/fixturesA.ts`; probe `m01.test.ts`; grep of `src` for callers of `decide` and `act(`.

### M02 · path trace: the matrix

**Dimensions run** (all **observed**; 586 separate-email runs and 874 same-email runs per revision; no run threw).
- Second receipt: absent; $40 10-12; no paid amount 10-12; $100 10-12; $100 10-01. The first is always $100 10-10 on `bnd-A1`. The return is always $100 10-25 on `bnd-A1`.
- Sender of the second receipt: `cur` (same binding); `earlier` (binding with `current false`); `paused`; `broken`; `unacc` (binding whose `signingDomains` do not include the signer); `prob` (probation).
- Return number: `nonum` (no numbers anywhere); `m1` (C-1, receipts C-1/C-2, matches the first); `m2` (matches the second); `mnone` (C-9, matches neither); `retonly` (return numbered, receipts not); `rcptonly` (receipts numbered, return not).
- Receipt index order `r1first` / `r2first`; reading order AB / BA; same-email placement `own` (return in its own event), `with1` / `with2` (in the same event as receipt 1 / 2; if receipt 2 is on another binding, `with2` gives that event a second interpretation, on `bnd-A1`, that carries the return).

**Cannot be constructed**
- Two receipts in one interpretation: two claims of one kind are refused `repeated_key` (`decide.ts:130-165`). So two receipts in one *event* needs two bindings' interpretations, which makes the event's owner `several`.
- A repeated `eventIndex` is refused (`decide.ts:132-134`).
- Receipts of one email with different verdicts or mail locations: `verdict` and `location` belong to the observation, not the claim. "Sender state" can differ only through the binding view each interpretation names.
- Not varied: the return's event index relative to the receipts. By `compareUnits` kind rank precedes index (**derived**, not run).

**How to read the cells.** Each cell is a code; the legends follow. `O`: October (`U` = owed $100, remaining $100, unsettled, nothing counted; `P(d)` = owed $100, remaining $0, settled by the $100 of date d). November was "owed $100, unsettled, nothing counted" in **every** run. `R`: stored records (`F` failed with allocation reversed, `A` accepted). `A`: alerts (`RO` = reopened, Oct; `FN` = failed, Nov; `NR` = needs review). `Q`: questions (`APE` another_payment_email; `PART` partial; `ASK` ask; `WPF`/`WPF2` which_payment_failed on Oct / Oct+Nov; `FU`/`FU2` failure_unverified). `K`: receipts kept or ignored (`k` kept; `sp` same_payment; `ue` unverified evidence; `earlier`, `unbound` ignored by R4; `ret:silent` the return was `R6.same_email`: no alert, no card). "=" means every one of O, R, A, Q, K is equal; otherwise the differing fields are listed (`owed` means O differs).

#### M02 table 1: separate emails (rows with identical results merged)

| second receipt | return number × sender of 2nd receipt | r1first AB | r1first BA | r2first AB | r2first BA | AB vs BA (r1first) | AB vs BA (r2first) | index (AB) | index (BA) |
|---|---|---|---|---|---|---|---|---|---|
| absent | nonum/m1/retonly/rcptonly × cur | P1 | P2 | — | — | records+alerts+kept | — | — | — |
| absent | mnone × cur | P3 | P3 | — | — | = | — | — | — |
| $40@10-12 | nonum/m1/retonly/rcptonly × cur,broken,unacc,prob | P4 | P5 | P6 | P5 | records+alerts+questions+kept | records+alerts+kept | questions | = |
| $40@10-12 | m2 × cur,broken,unacc,prob | P7 | P8 | P9 | P8 | questions+kept | questions+kept | questions | = |
| $40@10-12 | mnone × cur,broken,unacc,prob | P7 | P7 | P9 | P9 | = | = | questions | questions |
| $40@10-12 | nonum/m1/retonly/rcptonly × earlier | P10 | P11 | P10 | P11 | records+alerts+kept | records+alerts+kept | = | = |
| $40@10-12 | m2/mnone × earlier | P12 | P12 | P12 | P12 | = | = | = | = |
| $40@10-12 | nonum/m1/retonly/rcptonly × paused | P13 | P14 | P13 | P14 | records+alerts+kept | records+alerts+kept | = | = |
| $40@10-12 | m2/mnone × paused | P15 | P15 | P15 | P15 | = | = | = | = |
| noamt@10-12 | nonum/m1/retonly/rcptonly × cur,broken,unacc,prob | P16 | P17 | P18 | P17 | records+alerts+questions+kept | records+alerts+kept | questions | = |
| noamt@10-12 | m2 × cur,broken,unacc,prob | P19 | P20 | P21 | P20 | questions+kept | questions+kept | questions | = |
| noamt@10-12 | mnone × cur,broken,unacc,prob | P19 | P19 | P21 | P21 | = | = | questions | questions |
| noamt@10-12 | nonum/m1/retonly/rcptonly × earlier | P22 | P23 | P22 | P23 | records+alerts+kept | records+alerts+kept | = | = |
| noamt@10-12 | m2/mnone × earlier | P24 | P24 | P24 | P24 | = | = | = | = |
| noamt@10-12 | nonum/m1/retonly/rcptonly × paused | P13 | P14 | P13 | P14 | records+alerts+kept | records+alerts+kept | = | = |
| noamt@10-12 | m2/mnone × paused | P15 | P15 | P15 | P15 | = | = | = | = |
| $100@10-12 | nonum/retonly × cur,broken,prob | P25 | P26 | P27 | P26 | records+alerts+kept | records+alerts+kept | records+kept | = |
| $100@10-12 | m1 × cur,broken,prob | P28 | P29 | P30 | P29 | owed+records+alerts+questions+kept | questions+kept | owed+records+alerts+questions | = |
| $100@10-12 | m2 × cur,broken,prob | P31 | P32 | P33 | P32 | questions+kept | owed+records+alerts+questions+kept | owed+records+alerts+questions | = |
| $100@10-12 | mnone × cur,broken,prob | P31 | P31 | P30 | P30 | = | = | owed+records+questions | owed+records+questions |
| $100@10-12 | rcptonly × cur,broken,prob | P28 | P26 | P33 | P26 | records+alerts+questions+kept | records+alerts+questions+kept | records+questions | = |
| $100@10-12 | nonum/m1/retonly/rcptonly × earlier | P34 | P35 | P34 | P35 | records+alerts+kept | records+alerts+kept | = | = |
| $100@10-12 | m2/mnone × earlier | P36 | P36 | P36 | P36 | = | = | = | = |
| $100@10-12 | nonum/m1/retonly/rcptonly × paused | P13 | P14 | P13 | P14 | records+alerts+kept | records+alerts+kept | = | = |
| $100@10-12 | m2/mnone × paused | P15 | P15 | P15 | P15 | = | = | = | = |
| $100@10-12 | nonum/retonly × unacc | P37 | P26 | P38 | P26 | records+alerts+kept | records+alerts+questions+kept | questions+kept | = |
| $100@10-12 | m1 × unacc | P28 | P39 | P38 | P39 | records+alerts+questions+kept | records+alerts+kept | questions | = |
| $100@10-12 | m2 × unacc | P31 | P32 | P40 | P32 | questions+kept | questions+kept | questions | = |
| $100@10-12 | mnone × unacc | P31 | P31 | P40 | P40 | = | = | questions | questions |
| $100@10-12 | rcptonly × unacc | P28 | P26 | P38 | P26 | records+alerts+questions+kept | records+alerts+questions+kept | questions | = |
| $100@10-01 | nonum/retonly/rcptonly × cur,broken,prob | P41 | P42 | P43 | P42 | records+alerts+questions+kept | records+alerts+questions+kept | records+questions | = |
| $100@10-01 | m1 × cur,broken,prob | P41 | P44 | P45 | P44 | owed+records+alerts+questions+kept | questions+kept | owed+records+alerts+questions | = |
| $100@10-01 | m2 × cur,broken,prob | P46 | P47 | P43 | P47 | questions+kept | owed+records+alerts+questions+kept | owed+records+alerts+questions | = |
| $100@10-01 | mnone × cur,broken,prob | P46 | P46 | P45 | P45 | = | = | owed+records+questions | owed+records+questions |
| $100@10-01 | nonum/m1/retonly/rcptonly × earlier | P48 | P49 | P48 | P49 | records+alerts+kept | records+alerts+kept | = | = |
| $100@10-01 | m2/mnone × earlier | P50 | P50 | P50 | P50 | = | = | = | = |
| $100@10-01 | nonum/m1/retonly/rcptonly × paused | P13 | P14 | P13 | P14 | records+alerts+kept | records+alerts+kept | = | = |
| $100@10-01 | m2/mnone × paused | P15 | P15 | P15 | P15 | = | = | = | = |
| $100@10-01 | nonum/retonly/rcptonly × unacc | P41 | P42 | P51 | P42 | records+alerts+questions+kept | records+alerts+questions+kept | questions | = |
| $100@10-01 | m1 × unacc | P41 | P52 | P51 | P52 | records+alerts+questions+kept | records+alerts+kept | questions | = |
| $100@10-01 | m2 × unacc | P46 | P47 | P53 | P47 | questions+kept | questions+kept | questions | = |
| $100@10-01 | mnone × unacc | P46 | P46 | P53 | P53 | = | = | questions | questions |

- P1: O=U · R=10-10 F · A=RO · Q=- · K=-
- P2: O=U · R=- · A=FN · Q=- · K=$100 10-10:k
- P3: O=P(10-10) · R=10-10 A · A=FN · Q=- · K=-
- P4: O=U · R=10-10 F · A=RO · Q=APE $40 10-12 · K=-
- P5: O=U · R=- · A=FN · Q=PART $40 10-12 · K=$100 10-10:k
- P6: O=U · R=10-10 F · A=RO · Q=PART $40 10-12 · K=-
- P7: O=P(10-10) · R=10-10 A · A=FN · Q=APE $40 10-12 · K=-
- P8: O=P(10-10) · R=10-10 A · A=FN · Q=- · K=$40 10-12:k
- P9: O=P(10-10) · R=10-10 A · A=FN · Q=PART $40 10-12 · K=-
- P10: O=U · R=10-10 F · A=RO · Q=- · K=$40 10-12:earlier
- P11: O=U · R=- · A=FN · Q=- · K=$100 10-10:k | $40 10-12:earlier
- P12: O=P(10-10) · R=10-10 A · A=FN · Q=- · K=$40 10-12:earlier
- P13: O=U · R=10-10 F · A=RO · Q=- · K=unbound
- P14: O=U · R=- · A=FN · Q=- · K=$100 10-10:k | unbound
- P15: O=P(10-10) · R=10-10 A · A=FN · Q=- · K=unbound
- P16: O=U · R=10-10 F · A=RO · Q=APE - 10-12 · K=-
- P17: O=U · R=- · A=FN · Q=ASK - 10-12 · K=$100 10-10:k
- P18: O=U · R=10-10 F · A=RO · Q=ASK - 10-12 · K=-
- P19: O=P(10-10) · R=10-10 A · A=FN · Q=APE - 10-12 · K=-
- P20: O=P(10-10) · R=10-10 A · A=FN · Q=- · K=no-amount 10-12:k
- P21: O=P(10-10) · R=10-10 A · A=FN · Q=ASK - 10-12 · K=-
- P22: O=U · R=10-10 F · A=RO · Q=- · K=no-amount 10-12:earlier
- P23: O=U · R=- · A=FN · Q=- · K=$100 10-10:k | no-amount 10-12:earlier
- P24: O=P(10-10) · R=10-10 A · A=FN · Q=- · K=no-amount 10-12:earlier
- P25: O=U · R=10-10 F · A=RO · Q=- · K=$100 10-12:sp
- P26: O=U · R=- · A=FN · Q=- · K=$100 10-10:k; $100 10-12:k
- P27: O=U · R=10-12 F · A=RO · Q=- · K=$100 10-10:sp
- P28: O=U · R=10-10 F · A=RO · Q=APE $100 10-12 · K=-
- P29: O=P(10-12) · R=10-12 A · A=FN · Q=- · K=$100 10-10:k
- P30: O=P(10-12) · R=10-12 A · A=FN · Q=APE $100 10-10 · K=-
- P31: O=P(10-10) · R=10-10 A · A=FN · Q=APE $100 10-12 · K=-
- P32: O=P(10-10) · R=10-10 A · A=FN · Q=- · K=$100 10-12:k
- P33: O=U · R=10-12 F · A=RO · Q=APE $100 10-10 · K=-
- P34: O=U · R=10-10 F · A=RO · Q=- · K=$100 10-12:earlier
- P35: O=U · R=- · A=FN · Q=- · K=$100 10-10:k | $100 10-12:earlier
- P36: O=P(10-10) · R=10-10 A · A=FN · Q=- · K=$100 10-12:earlier
- P37: O=U · R=10-10 F · A=RO · Q=- · K=$100 10-12:ue
- P38: O=U · R=10-10 F · A=RO · Q=ASK $100 10-12 · K=-
- P39: O=U · R=- · A=FN · Q=ASK $100 10-12 · K=$100 10-10:k
- P40: O=P(10-10) · R=10-10 A · A=FN · Q=ASK $100 10-12 · K=-
- P41: O=U · R=10-10 F · A=RO · Q=APE $100 10-01 · K=-
- P42: O=U · R=- · A=FN · Q=- · K=$100 10-01:k; $100 10-10:k
- P43: O=U · R=10-01 F · A=RO · Q=APE $100 10-10 · K=-
- P44: O=P(10-01) · R=10-01 A · A=FN · Q=- · K=$100 10-10:k
- P45: O=P(10-01) · R=10-01 A · A=FN · Q=APE $100 10-10 · K=-
- P46: O=P(10-10) · R=10-10 A · A=FN · Q=APE $100 10-01 · K=-
- P47: O=P(10-10) · R=10-10 A · A=FN · Q=- · K=$100 10-01:k
- P48: O=U · R=10-10 F · A=RO · Q=- · K=$100 10-01:earlier
- P49: O=U · R=- · A=FN · Q=- · K=$100 10-10:k | $100 10-01:earlier
- P50: O=P(10-10) · R=10-10 A · A=FN · Q=- · K=$100 10-01:earlier
- P51: O=U · R=10-10 F · A=RO · Q=ASK $100 10-01 · K=-
- P52: O=U · R=- · A=FN · Q=ASK $100 10-01 · K=$100 10-10:k
- P53: O=P(10-10) · R=10-10 A · A=FN · Q=ASK $100 10-01 · K=-

#### M02 table 2: return in the same email as the receipt(s)

| second receipt | return number × sender of 2nd receipt | r1 own | r1 with1 | r1 with2 | r2 own | r2 with1 | r2 with2 | index order differs in | placement differs from `own` in |
|---|---|---|---|---|---|---|---|---|---|
| absent | nonum/m1/retonly/rcptonly × cur | S1 | S1 | — | — | — | — | = | = |
| absent | mnone × cur | P3 | P3 | — | — | — | — | = | = |
| $40@10-12 | nonum/m1/retonly/rcptonly × cur | S2 | S2 | S2 | S2 | S2 | S2 | = | = |
| $40@10-12 | m2 × cur | S3 | S3 | S3 | S3 | S3 | S3 | = | = |
| $40@10-12 | mnone × cur | P7 | P7 | P7 | P9 | P9 | P9 | own:questions; with1:questions; with2:questions | = |
| $40@10-12 | nonum/retonly/rcptonly × earlier | S4 | S4 | S5 | S4 | S4 | S5 | = | r1first with2:owed+records+alerts+questions+kept; r2first with2:owed+records+alerts+questions+kept |
| $40@10-12 | m1 × earlier | S4 | S4 | S6 | S4 | S4 | S6 | = | r1first with2:alerts+questions+kept; r2first with2:alerts+questions+kept |
| $40@10-12 | m2 × earlier | S7 | S7 | S5 | S7 | S7 | S5 | = | r1first with2:alerts+questions+kept; r2first with2:alerts+questions+kept |
| $40@10-12 | mnone × earlier | P12 | P12 | S5 | P12 | P12 | S5 | = | r1first with2:alerts+questions+kept; r2first with2:alerts+questions+kept |
| $40@10-12 | nonum/m1/retonly/rcptonly × paused | S8 | S8 | S1 | S8 | S8 | S1 | = | r1first with2:kept; r2first with2:kept |
| $40@10-12 | m2 × paused | S9 | S9 | P3 | S9 | S9 | P3 | = | r1first with2:alerts+kept; r2first with2:alerts+kept |
| $40@10-12 | mnone × paused | P15 | P15 | P3 | P15 | P15 | P3 | = | r1first with2:kept; r2first with2:kept |
| $40@10-12 | nonum/retonly/rcptonly × broken,prob | S2 | S2 | S5 | S2 | S2 | S5 | = | r1first with2:owed+records+alerts+questions+kept; r2first with2:owed+records+alerts+questions+kept |
| $40@10-12 | m1 × broken,prob | S2 | S2 | S6 | S2 | S2 | S6 | = | r1first with2:alerts+questions+kept; r2first with2:alerts+questions+kept |
| $40@10-12 | m2 × broken,prob | S3 | S3 | S5 | S3 | S3 | S5 | = | r1first with2:alerts+questions+kept; r2first with2:alerts+questions+kept |
| $40@10-12 | mnone × broken,prob | P7 | P7 | S5 | P9 | P9 | S5 | own:questions; with1:questions | r1first with2:alerts+questions; r2first with2:alerts+questions |
| $40@10-12 | nonum/retonly/rcptonly × unacc | S2 | S2 | S10 | S2 | S2 | S10 | = | r1first with2:owed+records+alerts+questions+kept; r2first with2:owed+records+alerts+questions+kept |
| $40@10-12 | m1 × unacc | S2 | S2 | S11 | S2 | S2 | S11 | = | r1first with2:alerts+questions+kept; r2first with2:alerts+questions+kept |
| $40@10-12 | m2 × unacc | S3 | S3 | S10 | S3 | S3 | S10 | = | r1first with2:alerts+questions+kept; r2first with2:alerts+questions+kept |
| $40@10-12 | mnone × unacc | P7 | P7 | S10 | P9 | P9 | S10 | own:questions; with1:questions | r1first with2:alerts+questions; r2first with2:alerts+questions |
| noamt@10-12 | nonum/m1/retonly/rcptonly × cur | S12 | S12 | S12 | S12 | S12 | S12 | = | = |
| noamt@10-12 | m2 × cur | S13 | S13 | S13 | S13 | S13 | S13 | = | = |
| noamt@10-12 | mnone × cur | P19 | P19 | P19 | P21 | P21 | P21 | own:questions; with1:questions; with2:questions | = |
| noamt@10-12 | nonum/retonly/rcptonly × earlier | S14 | S14 | S5 | S14 | S14 | S5 | = | r1first with2:owed+records+alerts+questions+kept; r2first with2:owed+records+alerts+questions+kept |
| noamt@10-12 | m1 × earlier | S14 | S14 | S6 | S14 | S14 | S6 | = | r1first with2:alerts+questions+kept; r2first with2:alerts+questions+kept |
| noamt@10-12 | m2 × earlier | S15 | S15 | S5 | S15 | S15 | S5 | = | r1first with2:alerts+questions+kept; r2first with2:alerts+questions+kept |
| noamt@10-12 | mnone × earlier | P24 | P24 | S5 | P24 | P24 | S5 | = | r1first with2:alerts+questions+kept; r2first with2:alerts+questions+kept |
| noamt@10-12 | nonum/m1/retonly/rcptonly × paused | S8 | S8 | S1 | S8 | S8 | S1 | = | r1first with2:kept; r2first with2:kept |
| noamt@10-12 | m2 × paused | S9 | S9 | P3 | S9 | S9 | P3 | = | r1first with2:alerts+kept; r2first with2:alerts+kept |
| noamt@10-12 | mnone × paused | P15 | P15 | P3 | P15 | P15 | P3 | = | r1first with2:kept; r2first with2:kept |
| noamt@10-12 | nonum/retonly/rcptonly × broken,prob | S12 | S12 | S5 | S12 | S12 | S5 | = | r1first with2:owed+records+alerts+questions+kept; r2first with2:owed+records+alerts+questions+kept |
| noamt@10-12 | m1 × broken,prob | S12 | S12 | S6 | S12 | S12 | S6 | = | r1first with2:alerts+questions+kept; r2first with2:alerts+questions+kept |
| noamt@10-12 | m2 × broken,prob | S13 | S13 | S5 | S13 | S13 | S5 | = | r1first with2:alerts+questions+kept; r2first with2:alerts+questions+kept |
| noamt@10-12 | mnone × broken,prob | P19 | P19 | S5 | P21 | P21 | S5 | own:questions; with1:questions | r1first with2:alerts+questions; r2first with2:alerts+questions |
| noamt@10-12 | nonum/retonly/rcptonly × unacc | S12 | S12 | S10 | S12 | S12 | S10 | = | r1first with2:owed+records+alerts+questions+kept; r2first with2:owed+records+alerts+questions+kept |
| noamt@10-12 | m1 × unacc | S12 | S12 | S11 | S12 | S12 | S11 | = | r1first with2:alerts+questions+kept; r2first with2:alerts+questions+kept |
| noamt@10-12 | m2 × unacc | S13 | S13 | S10 | S13 | S13 | S10 | = | r1first with2:alerts+questions+kept; r2first with2:alerts+questions+kept |
| noamt@10-12 | mnone × unacc | P19 | P19 | S10 | P21 | P21 | S10 | own:questions; with1:questions | r1first with2:alerts+questions; r2first with2:alerts+questions |
| $100@10-12 | nonum/retonly/rcptonly × cur | S16 | S16 | S16 | S16 | S16 | S16 | = | = |
| $100@10-12 | m1 × cur | S17 | S17 | S17 | S17 | S17 | S17 | = | = |
| $100@10-12 | m2 × cur | S18 | S18 | S18 | S18 | S18 | S18 | = | = |
| $100@10-12 | mnone × cur | P31 | P31 | P31 | P30 | P30 | P30 | own:owed+records+questions; with1:owed+records+questions; with2:owed+records+questions | = |
| $100@10-12 | nonum/retonly/rcptonly × earlier | S19 | S19 | S5 | S19 | S19 | S5 | = | r1first with2:owed+records+alerts+questions+kept; r2first with2:owed+records+alerts+questions+kept |
| $100@10-12 | m1 × earlier | S19 | S19 | S6 | S19 | S19 | S6 | = | r1first with2:alerts+questions+kept; r2first with2:alerts+questions+kept |
| $100@10-12 | m2 × earlier | S20 | S20 | S5 | S20 | S20 | S5 | = | r1first with2:alerts+questions+kept; r2first with2:alerts+questions+kept |
| $100@10-12 | mnone × earlier | P36 | P36 | S5 | P36 | P36 | S5 | = | r1first with2:alerts+questions+kept; r2first with2:alerts+questions+kept |
| $100@10-12 | nonum/m1/retonly/rcptonly × paused | S8 | S8 | S1 | S8 | S8 | S1 | = | r1first with2:kept; r2first with2:kept |
| $100@10-12 | m2 × paused | S9 | S9 | P3 | S9 | S9 | P3 | = | r1first with2:alerts+kept; r2first with2:alerts+kept |
| $100@10-12 | mnone × paused | P15 | P15 | P3 | P15 | P15 | P3 | = | r1first with2:kept; r2first with2:kept |
| $100@10-12 | nonum/retonly/rcptonly × broken,prob | S16 | S16 | S5 | S16 | S16 | S5 | = | r1first with2:owed+records+alerts+questions+kept; r2first with2:owed+records+alerts+questions+kept |
| $100@10-12 | m1 × broken,prob | S17 | S17 | S6 | S17 | S17 | S6 | = | r1first with2:owed+records+alerts+questions+kept; r2first with2:owed+records+alerts+questions+kept |
| $100@10-12 | m2 × broken,prob | S18 | S18 | S5 | S18 | S18 | S5 | = | r1first with2:alerts+questions+kept; r2first with2:alerts+questions+kept |
| $100@10-12 | mnone × broken,prob | P31 | P31 | S5 | P30 | P30 | S5 | own:owed+records+questions; with1:owed+records+questions | r1first with2:alerts+questions; r2first with2:owed+records+alerts+questions |
| $100@10-12 | nonum/retonly/rcptonly × unacc | S16 | S16 | S10 | S16 | S16 | S10 | = | r1first with2:owed+records+alerts+questions+kept; r2first with2:owed+records+alerts+questions+kept |
| $100@10-12 | m1 × unacc | S21 | S21 | S11 | S21 | S21 | S11 | = | r1first with2:alerts+questions+kept; r2first with2:alerts+questions+kept |
| $100@10-12 | m2 × unacc | S18 | S18 | S10 | S18 | S18 | S10 | = | r1first with2:alerts+questions+kept; r2first with2:alerts+questions+kept |
| $100@10-12 | mnone × unacc | P31 | P31 | S10 | P40 | P40 | S10 | own:questions; with1:questions | r1first with2:alerts+questions; r2first with2:alerts+questions |
| $100@10-01 | nonum/retonly/rcptonly × cur | S22 | S22 | S22 | S22 | S22 | S22 | = | = |
| $100@10-01 | m1 × cur | S23 | S23 | S23 | S23 | S23 | S23 | = | = |
| $100@10-01 | m2 × cur | S24 | S24 | S24 | S24 | S24 | S24 | = | = |
| $100@10-01 | mnone × cur | P46 | P46 | P46 | P45 | P45 | P45 | own:owed+records+questions; with1:owed+records+questions; with2:owed+records+questions | = |
| $100@10-01 | nonum/retonly/rcptonly × earlier | S25 | S25 | S5 | S25 | S25 | S5 | = | r1first with2:owed+records+alerts+questions+kept; r2first with2:owed+records+alerts+questions+kept |
| $100@10-01 | m1 × earlier | S25 | S25 | S6 | S25 | S25 | S6 | = | r1first with2:alerts+questions+kept; r2first with2:alerts+questions+kept |
| $100@10-01 | m2 × earlier | S26 | S26 | S5 | S26 | S26 | S5 | = | r1first with2:alerts+questions+kept; r2first with2:alerts+questions+kept |
| $100@10-01 | mnone × earlier | P50 | P50 | S5 | P50 | P50 | S5 | = | r1first with2:alerts+questions+kept; r2first with2:alerts+questions+kept |
| $100@10-01 | nonum/m1/retonly/rcptonly × paused | S8 | S8 | S1 | S8 | S8 | S1 | = | r1first with2:kept; r2first with2:kept |
| $100@10-01 | m2 × paused | S9 | S9 | P3 | S9 | S9 | P3 | = | r1first with2:alerts+kept; r2first with2:alerts+kept |
| $100@10-01 | mnone × paused | P15 | P15 | P3 | P15 | P15 | P3 | = | r1first with2:kept; r2first with2:kept |
| $100@10-01 | nonum/retonly/rcptonly × broken,prob | S22 | S22 | S5 | S22 | S22 | S5 | = | r1first with2:owed+records+alerts+questions+kept; r2first with2:owed+records+alerts+questions+kept |
| $100@10-01 | m1 × broken,prob | S23 | S23 | S6 | S23 | S23 | S6 | = | r1first with2:owed+records+alerts+questions+kept; r2first with2:owed+records+alerts+questions+kept |
| $100@10-01 | m2 × broken,prob | S24 | S24 | S5 | S24 | S24 | S5 | = | r1first with2:alerts+questions+kept; r2first with2:alerts+questions+kept |
| $100@10-01 | mnone × broken,prob | P46 | P46 | S5 | P45 | P45 | S5 | own:owed+records+questions; with1:owed+records+questions | r1first with2:alerts+questions; r2first with2:owed+records+alerts+questions |
| $100@10-01 | nonum/retonly/rcptonly × unacc | S22 | S22 | S10 | S22 | S22 | S10 | = | r1first with2:owed+records+alerts+questions+kept; r2first with2:owed+records+alerts+questions+kept |
| $100@10-01 | m1 × unacc | S27 | S27 | S11 | S27 | S27 | S11 | = | r1first with2:alerts+questions+kept; r2first with2:alerts+questions+kept |
| $100@10-01 | m2 × unacc | S24 | S24 | S10 | S24 | S24 | S10 | = | r1first with2:alerts+questions+kept; r2first with2:alerts+questions+kept |
| $100@10-01 | mnone × unacc | P46 | P46 | S10 | P53 | P53 | S10 | own:questions; with1:questions | r1first with2:alerts+questions; r2first with2:alerts+questions |

- S1: O=U · R=- · A=- · Q=- · K=$100 10-10:k | ret:silent
- S2: O=U · R=- · A=- · Q=PART $40 10-12 · K=$100 10-10:k | ret:silent
- S3: O=P(10-10) · R=10-10 A · A=- · Q=- · K=$40 10-12:k | ret:silent
- S4: O=U · R=- · A=- · Q=- · K=$100 10-10:k | $40 10-12:earlier; ret:silent
- S5: O=P(10-10) · R=10-10 A · A=NR · Q=WPF2 $100 10-25 · K=-
- S6: O=U · R=- · A=NR · Q=WPF $100 10-25 · K=$100 10-10:k
- S7: O=P(10-10) · R=10-10 A · A=- · Q=- · K=$40 10-12:earlier; ret:silent
- S8: O=U · R=- · A=- · Q=- · K=$100 10-10:k | unbound; ret:silent
- S9: O=P(10-10) · R=10-10 A · A=- · Q=- · K=unbound; ret:silent
- S10: O=P(10-10) · R=10-10 A · A=NR · Q=FU2 $100 10-25 · K=-
- S11: O=U · R=- · A=NR · Q=FU $100 10-25 · K=$100 10-10:k
- S12: O=U · R=- · A=- · Q=ASK - 10-12 · K=$100 10-10:k | ret:silent
- S13: O=P(10-10) · R=10-10 A · A=- · Q=- · K=no-amount 10-12:k | ret:silent
- S14: O=U · R=- · A=- · Q=- · K=$100 10-10:k | no-amount 10-12:earlier; ret:silent
- S15: O=P(10-10) · R=10-10 A · A=- · Q=- · K=no-amount 10-12:earlier; ret:silent
- S16: O=U · R=- · A=- · Q=- · K=$100 10-10:k; $100 10-12:k | ret:silent
- S17: O=P(10-12) · R=10-12 A · A=- · Q=- · K=$100 10-10:k | ret:silent
- S18: O=P(10-10) · R=10-10 A · A=- · Q=- · K=$100 10-12:k | ret:silent
- S19: O=U · R=- · A=- · Q=- · K=$100 10-10:k | $100 10-12:earlier; ret:silent
- S20: O=P(10-10) · R=10-10 A · A=- · Q=- · K=$100 10-12:earlier; ret:silent
- S21: O=U · R=- · A=- · Q=ASK $100 10-12 · K=$100 10-10:k | ret:silent
- S22: O=U · R=- · A=- · Q=- · K=$100 10-01:k; $100 10-10:k | ret:silent
- S23: O=P(10-01) · R=10-01 A · A=- · Q=- · K=$100 10-10:k | ret:silent
- S24: O=P(10-10) · R=10-10 A · A=- · Q=- · K=$100 10-01:k | ret:silent
- S25: O=U · R=- · A=- · Q=- · K=$100 10-10:k | $100 10-01:earlier; ret:silent
- S26: O=P(10-10) · R=10-10 A · A=- · Q=- · K=$100 10-01:earlier; ret:silent
- S27: O=U · R=- · A=- · Q=ASK $100 10-01 · K=$100 10-10:k | ret:silent

(Codes `P…` also appear in table 2 where a same-email result equals a separate-email one.)

#### What the tables show (observed, within these dimensions)
1. **Reading order, one receipt:** for `nonum`, `m1`, `retonly`, `rcptonly`: O is equal (`U` both ways) but records, alert (kind and cycle) and kept differ. For `mnone`: every field equal (receipt recorded, November alert).
2. **Reading order changes the amount owed** only with a second $100 receipt: rows `$100@10-12` and `$100@10-01`, `m1` when the first receipt has index 0, `m2` when the second does (second receipt's sender `cur`, `broken` or `prob`).
3. **Receipt index order** changes a field only when two receipts are present; for $40 and no-amount seconds only the question (kind) changes; for a $100 second it can change which receipt is recorded, and, with `m1`, `m2`, `mnone`, whether October ends settled.
4. **Same email, one `cur` receipt**, return `nonum`/`m1`/`retonly`/`rcptonly` (code `S1`): the receipt is kept and the return is `R6.same_email`: **no record, no alert, no question; October owes $100.** With `mnone` the receipt is recorded and November alerts.
5. A second receipt from `earlier` or `paused` is ignored itself (R4) and, in its own event, does not change the first receipt's record. Putting the return in the event of a second receipt on another bound binding (`with2`: `earlier`, `broken`, `unacc`, `prob`) makes that event two-candidate: a `which_payment_failed` or `failure_unverified` card and `payment_needs_review` (`S5`, `S6`, `S10`, `S11`). With a `paused` second binding the event keeps one candidate.

**Disconfirming checks:** searched every run for errors and for any change to November's balance: none.
**Surprise:** one receipt and its return in one email can leave no record, no alert and no question.

**Reach.** Observed: every row. Derived: the statement on return index. Excluded: card answers; spam, set-aside, trash and copy mail (see M08/M13 for spam); two bills (M14). Unresolved: whether any parser emits two interpretations of one bill in one event (no parser here).
**Coverage:** `decide.ts`, `owner.ts`, `rules.ts`, `relate.ts`; probes `m02.test.ts`, `kit.ts`; table script `/tmp/r208/tab2.py`.

### M03 · path trace: the same fixture at `baa5d7c`

The probe ran unchanged: the earlier revision takes the same `DecideInput` shape, `reportedFailures` included.

| Order (November statement 10-20) | `f982b89` | `baa5d7c` |
|---|---|---|
| A then B, with or without $40 | $100 failed, Oct unsettled, reopen alert Oct | **identical** |
| B then A, with $40 | $100 kept, Oct owes $100, no record, `partial` card, alert Nov | **$100 recorded, Oct settled**, `another_payment_email` for $40 (with $40 at index 0: `partial`, then record), alert Nov |
| B then A, $40 removed | $100 kept, Oct owes $100, alert Nov | **$100 recorded, Oct settled**, alert Nov |
| Any order, November row with **no** statement | as `f982b89` | **identical** (both ends are 10-25) |

**Behavioral difference on this path.** A receipt compared with a carried return uses a different end date.
- `f982b89`: `owner.ts:362-365` `watchedAt` → `correctionEndFor(correction, later)` → correction end 10-25 when the claim is `acted` and dated by payment (`relate.ts:149-152`); called at `owner.ts:513` with the carried entry's `acted: true` (`:345`).
- `baa5d7c`: `old:owner.ts:329-332` always uses `watchEndsFor` → 10-24 < 10-25; called at `old:owner.ts:474-479`. The receipt is therefore not tied and R9.auto applies.

**Other source differences, with no effect on these runs:**
- `namesReceived` takes a `later` flag (`owner.ts:326-334`); at `old:owner.ts:293-300` it has none (ordinary end).
- `reportedFailuresOf` returns `acted` with each claim (`owner.ts:342-347`; `old:owner.ts:308`); `actedOn`, `acts` and `unrecorded` are new (`owner.ts:90-103`, `decide.ts:176,232-235`).
- `correctionWatchEnd`: `old:relate.ts:135-146` also raises November's provisional opening to the day after each payment counted on the paid cycle; `relate.ts:136-142` does not.
- The stored-payment end is chosen equivalently (`owner.ts:677-679`; `old:owner.ts:642-645`).
- Replay context: `decide.ts:1137-1165` keeps related events whole; `old:decide.ts:1145-1148` filters their interpretations.
- Differing files: `decide.ts`, `owner.ts`, `relate.ts`, `replay.ts`, `types.ts`, `__tests__/reviewCycle18.test.ts`.

**Across the M02 matrix** (observed): 147 of 586 separate-email rows differ, all in order BA and only with `nonum`, `retonly`, `rcptonly`; 342 of 874 same-email rows differ, only with those three return variants.

**Disconfirming checks:** the no-statement variant, where both ends are 10-25, is identical at both revisions, which isolates the end date as the cause.
**Surprise:** the whole difference on this fixture is that one day.

**Reach.** Observed: both revisions, all rows. Excluded: other differences not reached by these fixtures. Unresolved: none for the asked runs.
**Coverage:** `diff` of `ep-src/src/engine` against `ep-cur/src/engine`; `old:owner.ts`, `old:relate.ts`, `old:decide.ts`; probes `m01`, `m02` in `/tmp/r208/src`.

### M04 · outcome writers: what can change owed or settled because of a receipt or a return

| Operation | Entry and conditions | Records written | What can later change its effect |
|---|---|---|---|
| Automatic record | `R9.auto` (`rules.ts:191-197`); `decide.ts:880-894` | attempt, allocation; on a variable bill possibly `set_settled_amount` (`:835-845`); hold ended | a linked return (below) |
| Confirm a scheduled/assumed payment | `R9.same_payment` with `confirms_scheduled` (`rules.ts:172-175`); `decide.ts:850-870` | attempt upgraded to accepted; `allocate` when the attempt was on no cycle; settlement; hold ended. Plain `same_payment` adds evidence only | a linked return |
| Confirm a user's entry | `R9.user_payment`; `decide.ts:872-878` | `confirmed` overlay | a correction overlay |
| Fail an email payment (reopen / correct) | `R6.failed.reopen`, `.correct`, `R6.cancelled.reopen/.accepted/.correct` (`rules.ts:104-138`); `decide.ts:397-417,1126-1134` | `set_attempt_status`, `reverse_allocation`, possibly `linkedPaymentId` + `failed` overlay; reopen also clears a closure (`decide.ts:~754-765`); hold ended | failed is final: later notices become `R6.already_ended` |
| Fail a user's entry | same rules; `decide.ts:420-425` | `failed` overlay | user overlays |
| Alert | `R6.open.alert` (`rules.ts:140-145`) | **no money record**; only `endHold` (`decide.ts:1130`) | n/a. It does make the return eligible to be carried (M09) |
| Past-due and statement claims (not receipts or returns) | `R6.past_due.*`, `R7.statement` | closure, balance assertion, settled amount | listed because they also move owed |
| Questions | `askCard` `decide.ts:897-961`; `several` `:792-828`; Reconcile `:728-735`; Review `:736-743` | **nothing** | the answer. Actions exist only as types (`app/types.ts:20-41`, `records/records.ts:33-39` for card action kinds); **no code applies an answer** |
| Keep / ignore | `R9.kept_as_evidence`, `R9.unverified_evidence`, `R4.*` | nothing (no evidence attached for a kept receipt) | nothing stored to revisit: re-reading the email decides afresh |
| Undo / remove | `payment_row` card actions; attempt lifecycle `withdrawn` in records | no writer in this repository | – |
| Effect on the combined view | `combine.ts:97-175,274-389` | reads allocations, attempts, overlays, cycle rows; `settled` = remaining 0 and nothing flagged | – |

Other writers in `state.ts` (`suspend_allocation`, `reallocate`, `set_displaced`, `update_binding`; `displace.ts`) are not triggered by a receipt or a return.

**Order.** Within one email: kind rank (statement, past due, failed/returned, cancellation, received, scheduled, credit), then event index (`decide.ts:96-111`); each proposal's changes are applied before the next unit is decided (`:188`). Across emails: read order; the engine has no reordering, and a later read sees only the stored records, the host rows and `reportedFailures`.

**Disconfirming checks:** searched for any code applying a card answer, or writing `mergedAt`, `withdrawn` or `closedBy 'skipped'`: none.
**Surprise:** a kept receipt leaves nothing in state.

**Reach.** Enumerated: every `Change` kind in `state.ts` and every branch of `buildProposal`. Excluded: host-side edits to payments and bills. Unresolved: what answering any card writes.
**Coverage:** `state.ts`, `decide.ts`, `rules.ts`, `combine.ts`, `displace.ts`, `app/types.ts`, `records/records.ts`; grep of `src` for `mergedAt`, `withdrawn`, `closedBy`, `act(`.

---

## Group 2

### M05 · other deciders: where "does this return concern that payment/receipt/cycle" is decided

Notation: R = receipt, F = return/failure/cancellation. "end" = the watch-period end of M06.

| # | Site | Inputs | Number test | Amount test | Date limits | Missing values | 0 / 1 / several |
|---|---|---|---|---|---|---|---|
| D1 | F read, stored email payment by identifier `owner.ts:660-669` | F, attempts of the bill (withdrawn excluded; earlier sender: own revision, F date ≤ `watchEnds`) | same `confirmationNumber` **or** `scheduleId`; a live one is preferred to an ended one | **none** | **none** | – | 0 → D2/D3; 1 → `link one`; >1 → `several` (`:710-730`) |
| D2 | F read, stored payment by amount `:671-695` | only when D1 found nothing | excluded if both numbered and different | `claimAmount(F)` = attempt | went out: `paid ≤ F ≤ end` (correction end for current sender, else ordinary); never went out (scheduled): from F−35 to F (return) or F+35 (failed/cancelled); a cancellation prefers a scheduled one | F without amount: nothing by amount | counted together with D3 |
| D3 | F read, user's entries `:696-708` | current sender, no scheduled fit; unpaired entries | **numbers ignored** | entry's corrected amount = F | as D2 "went out" | no F amount: none | as above |
| D4 | F and a receipt or scheduled claim **of the same email**, only if D1–D3 found nothing and the sender is not earlier `:731-740` | own claims + all other events of the bill's bindings | receipt: both numbered → number equality **alone**; else fall through (`:327-333`). scheduled: schedule ID, then number, then amount + same date (`:310-318`) | receipt `paid` = `claimAmount(F)` | receipt: `receipt ≤ F ≤ end` (correction end only if both claims are "acted", `:735`) | no amount on either → not named | any one → `link same_email` (no count) |
| D5 | otherwise `:741-743` | – | – | – | `homeCycle(F date)` | – | `link none`: alert if open, reconcile if closed |
| D6 | R read, payment with R's number `:473-485` | attempts of the bill | equality | none for tying (only picks `same_payment` vs `other_accepted`) | **none** | R unnumbered → skipped | ended only → kept/asks by date; withdrawn → asks |
| D7 | R read, stored **failed/cancelled** payment `:487-489,515-517` | attempts | no conflict | `paid` equal | **±5 days of the payment date**; kept if R ≤ every `endedOn`, else ask | R without paid amount: nothing | group decision (`:460-470`) |
| D8 | R read, **carried or same-email failure** `:509-520` | own claims, other events' claims, carried returns | R numbered and F same number → tied **whatever amount or date**; both numbered and different → not tied | `paid` = `claimAmount(F)` | `R ≤ F ≤ end` (`watchedAt`), **or** `F < R ≤ F+5` | R without paid amount (and no number match): not tied | any → `failed_on_or_before` only if R ≤ **every** tied F date, else `failed_after` (`:452-453`) |
| D9 | R read, user's entry, ended `:528-551` | entries | none | equal | ±5 of the entry | – | several → asks |
| D10 | "Still current" for a scheduled claim `decide.ts:355-360` | own, other-event and carried failures of the bill | `namesScheduled` | as D4 scheduled | same date (when no identifier) | – | any → not current |
| D11 | "acted" test `owner.ts:90-103`, `decide.ts:232-235` | each event resolved alone | – | – | resolves each claim alone to see `link none` / unrecorded | – | decides which end D4 and D8 use |
| D12 | entry pairing `decide.ts:391-395`, `combine.ts:189` | which user entry a failed email attempt is the same transfer as | – | – | – | – | adds a `failed` overlay |

A receipt's `scheduleId` is not consulted by D6–D9. No site outside `src/engine` makes this decision.

**Disagreements between sites, with inputs** (bill and fixture as above; "observed" unless marked)

| Input | One path | Other path |
|---|---|---|
| R $100 10-01, F $100 09-28 (F dated before R) | F first: D8 ties (F < R ≤ F+5) → `receipt_after_return` ask, nothing recorded | R first: R records; D2 requires paid ≤ F → not tied → `which_payment_failed` (reconcile), October stays paid |
| R $100 dated 6–14 days **before** a failure's date | D7 (the failed payment is stored): R ties only within ±5 days of that payment's own date | D8 (no stored payment): R ties if the failure falls within R's watch end (derived) |
| R and F numbered alike (C-1), R $40, F $100 dated 12-20 | F first / same email: R kept, October owes $100 | R first: `partial` ask, then alert (D1 needs an attempt; none was recorded) |
| Numbered R C-1, F numbered C-9, equal amount | D8: not tied (both numbered) | D3: a user's entry of equal amount is still tied (numbers ignored; derived) |
| F with only a `scheduleId` that a stored attempt carries | D1 ties by schedule ID | D8/D4-received never read a schedule ID (derived) |
| F with no amount and no number, R $100 | F first and same email: alert + R recorded → **paid** | R first: R recorded, then `which_payment_failed` → paid (both observed) |
| R with no paid amount, unnumbered F $100 | not tied anywhere: ask + alert (both orders, observed) | – |
| F amount with meaning `due` as its only amount | used by `claimAmount` → ties as a paid amount would | – |
| F with two amounts, neither `paid`/`scheduled` | no amount: F first → alert, R recorded | R first → `which_payment_failed`; paid |
| F on a probation binding, R current | F is reviewed, never carried as acted; R records in every order, including the same email when past the ordinary end; within the ordinary end a **same-email** F still keeps R (M13) | separate emails within the same dates: R records |
| R 10-27, F 10-25 (R two days after) | F first → `receipt_after_return` | R first → `two_cycles` ask |
| F in spam, verified, 10-24/10-25 | read after R: reopens | read before R: alert Nov, R kept. In one spam email: at 10-24 F is silent and R ignored by `R2.spam`; at 10-25 alert + R ignored |

Kind and date meaning: `failed` and `returned` behave alike; `cancelled` and `dateMeaning 'sent'` use the ordinary end (10-25 does not tie; observed in both orders for `sent`).

**Disconfirming checks:** ran the number-on-one-side-only cases, which follow the amount route in both directions.
**Surprise:** a number match ignores amount and date altogether.

**Reach.** Enumerated: every reader of failure claims in `owner.ts`/`decide.ts`/`combine.ts`. Observed: rows not marked derived. Excluded: the parser's choice of amounts, meanings, numbers. Unresolved: none within the engine.
**Coverage:** `owner.ts` (all of `actedOn` through `resolveCredit`), `relate.ts`, `decide.ts`, `combine.ts`, `rules.ts`; greps of `src` for `reportedFailures`, `watchEnd`, `addDays(`; probes `m08`, `m13`.

### M06 · other deciders: every end date

All comparisons are inclusive.

| Computation | Rule | Callers and condition |
|---|---|---|
| `boundedWatchEnd(mark, opens)` `relate.ts:127-131` | `min(max(opens, mark+14), mark+35)` | the two below |
| `watchEndsFor(state, bill, key, mark)` `:114-118` (**ordinary**) | next occurrence after `key`: bounded by that occurrence's `windowOpens`; no next, or no bill: `mark+35` | `correctionEndFor` fallback; `watchEnds`; user-entry credits `owner.ts:768` |
| `watchEnds(state, attempt)` `:109-111` | ordinary end on the attempt's last-held cycle | earlier sender's correction pool `owner.ts:662`; credits `:752`; exported `index.ts:16` |
| `correctionWatchEnd` `:136-142` (**correction**) | later of the ordinary end and the end bounded from the next cycle's **provisional** opening (due−21 monthly, else due−round(0.7×cycleDays)); no next/key/bill: `mark+35` | only through `correctionEndFor` |
| `correctionEndFor(correction, later)` `:149-152` | correction end iff `later` **and** kind `failed`/`returned` **and** `dateMeaning 'payment'`; else ordinary | stored payments and entries: `owner.ts:677` with `later = !earlier`; `watchedAt` `:362-365` with `later = acted` (D8) or "both claims acted" (D4) |
| `windowOpens` `:80-96` (feeds both) | the cycle's `statementDate`; else provisional, pushed to the day after the latest payment counted on a settled previous cycle | |
| never-went-out range `owner.ts:673,689-690` | from F−35; to F (return) or F+35 | D2 |
| `F < R ≤ F+5` `owner.ts:514` | five calendar days after the failure | D8 |
| ±5 days `owner.ts:487-488,534,389` | failed/withdrawn attempts, user entries | D7, D9 |
| same payment `relate.ts:161-174` | accepted ±5; scheduled −2 days to +5 banking days | R vs live attempt |
| receipt cycle close `owner.ts:251` | due + 5 | which cycle a receipt is about |
| 35 days, `types.ts:61-70` | a carried return must be within 35 days of its effective date | **a caller duty; the engine never checks it** (observed: an entry dated 12-20 or 07-01 is simply outside the other limits) |

**The requested computation** (observed): receipt 10-10 on the 10-15 occurrence, next due 11-15.

| Next cycle input | Next opens | Ordinary end | Correction end |
|---|---|---|---|
| **no statement** | 10-25 | 10-25 | 10-25 |
| **statement 10-20** | 10-20 | **10-24** | **10-25** |
| statement 10-12 | 10-12 | 10-24 | 10-25 |
| statement 10-26 | 10-26 | 10-26 | 10-26 |
| statement 11-01 | 11-01 | 11-01 | 11-01 |
| statement 11-20 | 11-20 | 11-14 | 11-14 |
| no next occurrence | – | 11-14 | 11-14 |
| no statement, October settled by an entry paid 10-28 | 10-29 | 10-29 | 10-29 |
| statement 10-20, same entry | 10-20 | 10-24 | 10-25 |

With statement 10-20 and mark 10-01: 10-20 / 10-25; mark 10-08: 10-22 / 10-25. Without the statement, both marks: 10-25 / 10-25.

**What moves a result:** the mark date (floor and cap); the next cycle's statement date; its due date and the bill's frequency/`cycleDays`; a payment counted on the previous cycle (only without a statement); which cycle `key` the mark is placed on (`watchedAt` derives it with `assignReceipt`, then `homeCycle`, `:363`; a mark placed on November uses December's opening); existence of a next occurrence; the claim's kind and `dateMeaning`; whether the sender is current/earlier and the claim "acted".

**Disconfirming checks:** statements on both sides of the provisional opening and beyond the 35-day cap: the two ends differ only for the earlier-statement rows.
**Surprise:** the 35-day condition on carried returns is not an engine date limit.

**Reach.** Enumerated: every `addDays` and watch call in `src/engine` non-test code. Observed: the two tables' dates. Excluded: host or app code (none computes these). Unresolved: none.
**Coverage:** `relate.ts`, `owner.ts`, `types.ts`; grep `watchEnd|correctionEndFor|watchedAt|addDays(` over `src`; probe `m06.test.ts`.

### M07 · assumption: a return read after a matching payment is stored — **exists as stated, with three branches**

Selection: D1 then D2/D3 of M05 (`owner.ts:660-708`); date limit: the correction end for a current sender and a `failed`/`returned` claim dated by payment, otherwise the ordinary end (`:677-679`).

| Matches | Rule | Payment | Occurrence | Return |
|---|---|---|---|---|
| 0 | `R6.open.alert` or `R6.failed.reconcile` (`:741-743`) | untouched | unchanged | not attached to anything; it is what a caller would carry |
| 1 | `R6.failed.reopen` / `.correct` | `failed`, `endedOn` = return date, `evidenceIds` gains the observation; allocation reversed; if an entry pairs with it, `linkedPaymentId` and a `failed` overlay (`decide.ts:397-417`) | reopened if uncovered, else stays covered; hold ended | stored only as evidence id |
| several | `R6.several` (`rules.ts:83`): card `which_payment_failed`, actions `didnt_go_through`, `reject`, with every candidate cycle as options (`owner.ts:721-729`; `decide.ts:728-735`, `paymentCard` `:618-650`) | untouched | unchanged | **not carried**: `link several` is outside `types.ts:61-70` |

Observed: none → alert, no changes; one ($100) → reopen; two ($100 on 10-05 October and on 10-09 November) → `which_payment_failed` over both cycles, both stay accepted.

**Other receipts of the original email: not retained, not consulted.** An attempt stores only `evidenceIds` (observation ids); a receipt that asked or was kept writes nothing; cards and decisions are not part of `EngineState` (its keys: bindings, host, cycles, attempts, allocations, overlays, pending, optional `reportedFailures`, `types.ts:53-71`). Observed: original email with two receipts (one recorded, one asked), then the return: only the recorded one is reversed (`evidenceIds [A, B]`); the other receipt's card is not touched.

A replayed or repeated return on an already failed payment: `R6.already_ended` (`rules.ts:94-95`), evidence attached.

**Disconfirming checks:** an original email with one recorded and one asked receipt: the asked one is neither revisited nor touched.
**Surprise:** a return matching two stored payments is also not carried.

**Reach.** Observed: all three branches. Derived: what is not stored. Unresolved: what the card's answer does (no code).
**Coverage:** `owner.ts`, `decide.ts`, `state.ts`, `types.ts`, `records/records.ts`; probe `m13.test.ts` (M07 section).

### M08 · joint consistency: how many of each

**Rules that reserve, consume, count or reuse**

| Rule | Where | Effect |
|---|---|---|
| A carried or same-email return is matched by every receipt independently: a filter, no consumption, no count | `owner.ts:509-520` | **one return can reach any number of receipts** |
| `same_email` is a presence test | `owner.ts:733-735` | any one naming receipt silences the return |
| Stored payments: exactly one match links; more than one asks | `owner.ts:710-730` | one return fails at most one stored payment by itself |
| A failed/cancelled attempt is final; a second return that fits it is `R6.already_ended` | `owner.ts:680-687`, `rules.ts:94-95` | one payment takes one failing return; later ones attach as evidence |
| Entries already paired with an email attempt are skipped | `owner.ts:699-704` | one transfer counted once |
| One claim of each kind per interpretation | `decide.ts:130-165` | several receipts need several events or bindings |
| `reportedFailures` is not de-duplicated or marked used | `canonical.ts:98-103`, `owner.ts:345` | **one return reused by every later read** |
| Several returns for one receipt | `owner.ts:516` | all tied together: kept only if R ≤ every one of their dates, else ask |

**Worked inputs** (observed): receipts R1 $100 10-01, R8 $100 10-08; return $100, no number, date F; November statement 10-20. "Same email" includes both receipts and the return.

| F | Return read first (separate receipts, or both in one later email) | Receipts read first, return later | All three in one email |
|---|---|---|---|
| 09-23, 09-25 | alert (Oct); R1 recorded, R8 asked `another_payment_email` | `R6.failed.reconcile` `which_payment_failed` Oct; paid | not reached: R1 recorded, R8 asked, alert |
| 09-26 – 09-30 | R1 asked `receipt_after_return` (F < R1 ≤ F+5); **R8 recorded** → paid | reconcile; paid | as separate |
| 10-01, 10-02 | R1 kept; **R8 recorded** → **paid** | R1 recorded first: return reopens, owes $100. R8 recorded first: reconcile, paid | return silent (`same_email`); R8 recorded |
| 10-03 – 10-07 | R1 kept; R8 asked `receipt_after_return`; owes $100 | as above | return silent; R1 kept; R8 asked |
| 10-08 – 10-25 | **both kept**; owes $100 (alert from the return's own read) | first recorded receipt decides what reopens | **both kept; return silent: no record, no alert, no question**; owes $100 |
| 10-26 and later | neither reached; R1 recorded, R8 asked; return alerted Nov | – | as separate |

(The "separate emails" and "same later email" forms of the first column gave the same disposition.)

- **Order of the three** matters: `R01, F, R08` (F ties the recorded R1, so it is not carried) → R8 auto-records → **paid**; `F, R01, R08` and `R01, R08, F` → owes $100.
- **By number** (receipts C-1, C-8): return C-1 reaches only that receipt; C-9 reaches neither (in one email: alert).
- One carried return of 10-09 kept all four of the receipts 09-28, 10-01, 10-08, 10-08.
- **Two returns** 10-12 and 10-14, one receipt 10-10. Returns first: both alert, receipt kept. Receipt first: first return reopens, second is `R6.already_ended`. With returns 10-08 and 10-14 read first: the receipt **asks** `receipt_after_return`.
- **Inputs where a return produces no alert:** any return that is `same_email` (M02 code `S1`); a return that fails a stored payment raises reopened/corrected instead; `R4`/`R6.no_owner` senders.
- **A second receipt changed by the first** (observed): carried return 10-03, receipts 10-07 and 10-09 in one email: index [07, 09] → 07 asked, 09 recorded; index [09, 07] → 09 recorded, 07 attaches as `same_payment`. Also M01/M02: $40 after a recorded $100 gets `another_payment_email` instead of `partial`.

**Disconfirming checks:** looked in `owner.ts`, `canonical.ts` and `decide.ts` for any reservation or use count: none.
**Surprise:** with the return read first and dated 09-26 to 10-02, the second $100 receipt records and October ends paid.

**Reach.** Observed: the sweep 09-23 to 11-20 with these two receipts. Derived: rule list. Excluded: three or more returns; credits. Unresolved: none.
**Coverage:** `owner.ts`, `rules.ts`, `decide.ts`, `canonical.ts`; probe `m08.test.ts`.

---

## Group 3

### M09 · contract: `EngineState.reportedFailures`

**Shape** (`types.ts:53-78`): optional `readonly ReportedFailure[]`; each `{ billId: BillId; claim: ClaimView; observationId: ObservationId }`, all three required. `claim` is the whole claim as read (kind, amounts, `effectiveDate`, `dateMeaning`, identifiers, `confirmationNumber?`, `scheduleId?`, `plainTextAgrees`). No binding, revision, verdict, location, read time, outcome or "used" field. Input field `DecideInput.reportedFailures` is copied into state at `decide.ts:74`.

**Documented qualification** (`types.ts:61-70`): every failure, return and cancellation read earlier for the candidate bills, within 35 days of its effective date, whose own decision had one owner, the bill's sender then and still its current one; signature accepted; not on probation; **no payment on record that it tied to**; from inbox or spam, including ones decided `R6.same_email`; trash, copies and set-aside excluded. "Absent means none." **S6 (a later slice) must supply exactly this set.**

**Producers:** none in the repository. The engine returns no such list; a caller would have to derive it from proposals (`owner`, `billId`, `inputs.facts.link/revision/trust/probation/mail`, `inputs.context.interpretations`). Only tests and probes construct it (`reviewCycle7.test.ts`, `reviewCycle9.test.ts`, `reviewCycle18.test.ts`, `permute.ts`).

**Validators:** `replay.ts:72` checks only that the value, if present, is an array. `decide` validates none of it.

**Readers**
1. `canonical.ts:98-103,120` sorts by effective date, kind, observation id (no de-duplication).
2. `owner.ts:342-347` `reportedFailuresOf`: entries of the candidate's `billId`, each treated as `acted: true`, then filtered to kinds failed/returned/cancelled; used by the receipt route `:509-520`.
3. `decide.ts:358-360` scheduled "still current".
It is **not** read by `resolveCorrection`, `actedOn` or `resolveCredit`.

**Behavior** (observed)
| Supplied | Effect on a $100 10-10 receipt |
|---|---|
| absent or `[]` | recorded |
| one $100 return 10-12 | kept |
| same entry twice | kept (no extra effect) |
| two, 10-08 and 10-14 | `receipt_after_return` ask |
| partial: only 10-14 / only 10-08 | kept / asked: **omitting one changes the outcome** |
| other bill's `billId` | recorded |
| kind `cancelled` 10-12 | kept |
| dated 07-01 or 12-20 | recorded (outside the date tests; not refused) |
| kind `received` | ignored by the kind filter |
| `observationId` equal to the email being read | still applies |

**Documented vs code.** (a) The 35-day limit, sender, signature, probation and "not tied" conditions are trusted, not checked. (b) The "tied to no payment" condition is likewise not verified by the engine. (c) The code applies the date rules of D8, which are not the documented 35 days. (d) The comment at `owner.ts:336-341` ("failures BillTap knows of that no stored attempt records") matches the contract's intent; nothing enforces it.

**Disconfirming checks:** searched `src` for a producer outside tests: none.
**Surprise:** entries of any age are accepted and applied where the other date tests allow.

**Reach.** Enumerated: every occurrence of `reportedFailures` in `src`. Excluded: a future S6 implementation. Unresolved: the retention rule a caller will actually apply.
**Coverage:** `types.ts`, `decide.ts`, `owner.ts`, `canonical.ts`, `replay.ts`; grep `reportedFailures` over `src`; probe `m13` (M09 section).

### M10 · path trace: one return, from first read to every later effect

1. **First read.** Resolved by `resolveCorrection` (M05 D1–D5). With no payment and no receipt: `link none`; `R6.open.alert` (or `R6.failed.reconcile` on a closed cycle). Changes none; effect `payment_failed` (or a card).
2. **Retained by the engine:** nothing. No attempt, overlay, flag or marker records that this return was read or alerted. A proposal carries the facts and the whole context (`decide.ts:1137-1165`).
3. **Supplied:** by a caller as `{billId, claim, observationId}` (M09).
4. **Later read with receipts.** For **each** receipt candidate: `reportedFailuresOf` merges the return with the failures of the current email (`owner.ts:342-347`); filter `:509-514`; date limit: `watchedAt(..., acted)` with `acted` **always true** for a supplied one, so a `failed`/`returned` claim dated by payment gets the **correction** end, a `cancelled` or `sent`-dated one the ordinary end; plus `F < R ≤ F+5`.
   - Reached, R ≤ F: `R9.kept_as_evidence` (no record, card or effect). Reached, R > F: `R9.ask` `receipt_after_return`. A failed stored attempt, if any also fits, takes the grouping (`:517`).
   - Reached but untrusted: still kept (`rules.ts:180-183` has no trust condition).
   - Not reached: the receipt is decided as if no return existed (`:521-569`).
5. **Later read with a scheduled notice:** not current (`decide.ts:358-360`).
6. **Later read with another return:** the supplied one is not consulted.

**Markers of "already acted on"**

| Marker | Writer | Reader | Effect |
|---|---|---|---|
| none on `reportedFailures` | – | – | a supplied return is as live the fifth time as the first |
| the alert itself | `correctionOutcome` | none | never read back |
| attempt `lifecycle failed/cancelled`, `endedOn` | `state.ts:116-121` | `owner.ts:668,683-684`, `rules.ts:94-95` | a repeat return is `R6.already_ended` (only for a return that tied) |
| `copyOf` | caller | `decide.ts:222-226`, `rules.ts` `R1.copy` | a copy of an email is ignored |

**Supplied vs current-email return.** Both are in the same D8 filter. Differences: a current-email return counts as `acted` only if it passes `actedOn` (`owner.ts:90-103`: inbox, signer accepted, not probation, single non-earlier owner, `link none`), so a not-acted one ties with the ordinary end and **still ties** (M13); a supplied one is by contract acted. A current-email return is also decided itself, after it has looked for a naming receipt (`same_email`).

**Dependence on other readings of the later email.** The supplied return is matched against each receipt alone; the number or kind of other readings does not enter `:509-514`. Indirectly they do: an earlier receipt that records changes `isOpen`, `assignReceipt` and therefore the cycle used by `watchedAt` (`:363`) and by `heldPayment` (M08 [07,09] example).

**Disconfirming checks:** searched for `alerted|used|consumed|dismiss|expire` markers: none bearing on this list.
**Surprise:** a supplied return is always treated as acted, so it gets the later end.

**Reach.** Observed: kept, ask, unreached, alert. Derived: absence of markers (grep and `EngineState` shape). Unresolved: caller retention.
**Coverage:** `owner.ts`, `decide.ts`, `rules.ts`, `types.ts`, `state.ts`; probes `m01`, `m08`, `m13`; grep `alerted|used|consumed|dismiss|expire` over `src`.

### M11 · container lifecycle: retained returns

| State | How reached | What the next read sees | Can it still reach another receipt? | Implemented here? |
|---|---|---|---|---|
| none | no return read, or caller supplies nothing | receipts decided without it | – | engine: absent = none |
| first reported | a return read and decided | **nothing by itself** | only if a caller keeps it, or (same email) through `emailClaims` | same-email: yes; retention: **caller** |
| supplied once | caller passes it | D8 and D10 apply | yes | engine reads it; supply: caller |
| supplied to several later emails | caller passes it again | same as once | yes, without limit in the engine | no count, no marker |
| associated with a receipt (kept or asked) | D8 | nothing written: not on the return, not on any record | yes | – |
| tied to a stored payment | D1–D3 | attempt is `failed`; by contract it is not in the list | a receipt then meets the failed attempt (D6/D7: number, or ±5) instead of the watch rule | records: yes |
| expiry | contract: 35 days from effective date | the engine does not check | with a later-dated entry, only the date tests stop it | **caller** |
| dismissal (user rejects) | no action or field exists | – | – | not implemented |
| same email re-read | with `copyOf` set: `R1.copy`, ignored. Without it: decided again from the current records | a supplied entry with the same `observationId` still applies; duplicates are sorted, not merged | yes | copy detection: caller |
| reset / delete email data | no code for this list | – | – | caller / later slice |

`src/records` defines no record type for a carried return; `Claim` records exist as a schema (`records/records.ts:~101-112`) but nothing in the repository writes them.

**Disconfirming checks:** searched `src/records` and `src/store` for a stored form of the list: none.
**Surprise:** the lifecycle has no terminal state inside this repository.

**Reach.** Enumerated: repository code. Excluded/unresolved: all caller-side retention, expiry, reset (no implementation or design code here).
**Coverage:** `types.ts`, `decide.ts`, `owner.ts`, `canonical.ts`, `replay.ts`, `records/records.ts`, `src/app/types.ts`, `src/store` listing and greps for `reportedFailures`, `retention`, `expire`.

---

## Group 4

### M12 · producer execution model: one email with several receipts and returns

**Phases** (one synchronous call; no suspension or partial commit inside the engine):
1. Refuse malformed evidence, whole email (`decide.ts:169`).
2. Canonicalize events, claims, state (`:171`, `canonical.ts`): supply order is erased; `eventIndex` is kept and matters.
3. `actsOn` closure from the observation (`:176,232-235`).
4. Provisional owner and units for **every** event against the **starting** state (`:177-178`), then sort (`:179`). This fixes the order only.
5. Loop in that order. At an event's first turn its owner is resolved **again**, against the state then current, and cached for all of its units (`:190-198`). Each unit is decided and its changes applied before the next (`:183-189`). `refineUnit` re-resolves a unit that is not the event's primary claim against the state at its turn (`:573-586`).
6. Units that appeared only on the real resolution run last (`:202-206`).

**Order rule.** Kind rank, event index, then date, kind, JSON (`:96-111`). Source index therefore orders receipts among themselves, and is why M02's `r1first`/`r2first` differ.

**Computed over the whole email before a reading is resolved:** in `candidatesOf` (`owner.ts:106-134`): `acted` (every event resolved alone against the current state, `:90-103`); `emailClaims` = all claims of the **other** events' interpretations whose binding is of this bill (`:122-126`); the suffix is computed per **event** (`:109-110`).

**What one resolution writes that a later one reads:** attempts, allocations, cycle rows, overlays (via `applyChanges`). A kept or asking receipt writes nothing, so a later unit cannot know of it.

**What a receipt knows about the other receipts:**
| Fact | Available? |
|---|---|
| Another receipt that **recorded** | yes, as an attempt/allocation: amount, effective date; not its number (auto records none: `decide.ts:880-888`), not its sender beyond `bindingRevision` |
| Another receipt that asked or was kept, or is not yet decided | its claim sits in `emailClaims` (if same bill, other event) but `resolveReceived` reads from it **only failure kinds** (`owner.ts:346`) |
| Other receipt's sender state | not read |
| Other receipt's bill | not read |
| Returns anywhere in the email for this bill | yes (D8) |

The reverse direction: a return does read the other receipts' amount, number and date (`namesReceived`, D4).

So a decision can depend on the whole email: a return on the failures-to-receipts relation; a receipt on every return of the email; and, through records, only on receipts decided earlier.

**Disconfirming checks:** checked whether `resolveReceived` reads another receipt's amount or number from the email: it reads only failure kinds (`owner.ts:346`).
**Surprise:** ownership is resolved against the state at each event's first turn, not once for the email.

**Reach.** Observed: M02/M08 effects. Derived: the phase list and availability. Excluded: how a caller commits the proposals (ref/08:844 states one commit per email; no code here). Unresolved: parser behavior.
**Coverage:** `decide.ts`, `owner.ts`, `canonical.ts`, `claimOrder.ts`.

### M13 · other deciders: every count, filter and presence test over an email's receipts and returns

| Site | What and over which population | Controls |
|---|---|---|
| `malformedEvidence` `decide.ts:130-155` | claims per kind per interpretation; event indexes | refusal of the whole email |
| `candidatesOf` `owner.ts:113-121` | interpretations of one event whose binding is `active`/`broken` (`:83`), not ruled out by suffix, bill in host | who is a candidate |
| `billerSuffix` `relate.ts:38-42` | `biller_account` values over **all claims of one event** | ruling out |
| `primaryClaim` `owner.ts:141-143` | the candidate's lowest-rank claim (a return before a receipt) | the event's owner |
| `unitsOf` `decide.ts:82-94` | single owner: one unit per claim; several owners: the set of kinds, one unit by `SEVERAL_PRECEDENCE` (failure before received) | how many decisions; a receipt in a several-owner event with a return gets **no decision of its own** |
| `neutralFacts` `decide.ts:312-319` | whether the shown receipt has a paid amount | facts of a several-owner event |
| `shownClaim` `:783-789` | first candidate with that kind | card amount |
| `emailClaims` `owner.ts:122-126` | other events; any binding of the bill; **no status, revision, signer, probation or suffix filter** | D4, D8, D10, `actedOn` |
| `actedOn` `:90-103` | events with one non-earlier owner, claims that alone give `link none` / unrecorded | which end date |
| `reportedFailuresOf` `:342-347` | own + `emailClaims` + carried; failure kinds | D8 |
| `here` `:733-735` | presence of a naming receipt or scheduled claim among own + `emailClaims` | return silent |
| `cancelled` `decide.ts:358-360` | presence of a naming failure | scheduled claim current |
| `contextOf` `decide.ts:1137-1157` | other events touching the candidate bills | replay only |

**Inclusion, as seen by the sites over `emailClaims` (receipts and returns)**

| Population | Included? | Observed |
|---|---|---|
| other amount | listed; fails the amount test | M02 $40 rows |
| no paid amount | listed; not named by amount; named by number | M05 |
| current sender | yes | |
| earlier revision / not current | **yes** (no filter) though its own receipt is ignored (`R4.earlier_sender`) and a return from it that fits none of its payments is `R6.no_owner` | |
| paused (`R4.unbound`) | **yes** | |
| broken, probation, unaccepted signer | yes | |
| already recorded | yes (claims, not records, are tested) | |
| duplicated (two events) | yes, both | |
| one interpretation matched by several bindings of one bill | each binding is a candidate → `several`; emailClaims holds all of them for other events | |
| **same event, other interpretation of the same bill** | **not** in `emailClaims` (`:123` excludes the whole current event), and not in the candidate's own claims | |

**Observed with a $100 10-10 receipt on `bnd-A1` and a same-email return through another binding of the same bill** (separate events; return dated 10-12 / 10-25):

| Return's binding | Return's own decision | Receipt at 10-12 | at 10-25 | Same return read first in its own email, receipt later |
|---|---|---|---|---|
| `bnd-A1` or broken | `R6.same_email`, silent | kept | kept | alert, then kept (10-12) |
| paused | `R4.unbound` | **kept** | recorded | recorded |
| earlier | `R6.no_owner` | **kept** | recorded | recorded |
| unaccepted or probation | `R5.review` | **kept** | recorded | recorded |

Within 10-12 (≤ ordinary end) a return the engine does not act on keeps the receipt only when both are in one email.

Same event, two interpretations of one bill (receipt on `bnd-A1`, return on `bnd-A9`): `R6.several`, `which_payment_failed`, nothing recorded, and the receipt gets no decision. Same interpretation: as the first row.

**Can one email yield receipts from more than one sender state or binding?** At the engine's input, **yes**: each event carries one interpretation per binding, different events may name different bindings or revisions, and nothing forbids it (M02 ran them). Whether the producer ever does so cannot be answered here: there is no extraction code; `ref/04:99` (DD-24) describes interpretations per candidate owner, and `spec/02:239` says one email yields one payment claim in the current phase.

**Disconfirming checks:** same returns read in their own email first: paused, earlier, unaccepted and probation ones do not keep the receipt.
**Surprise:** within one email they do.

**Reach.** Enumerated: all sites in `decide.ts`/`owner.ts`. Observed: tables. Excluded: the parser. Unresolved: which interpretation sets a producer emits.
**Coverage:** `decide.ts`, `owner.ts`, `relate.ts`, `canonical.ts`, `types.ts`, `ref/04`, `spec/02`; probes `m13`, `m02`.

### M14 · contract: two bills on one account or sender

**Rule.** `billerSuffix` = the single distinct `biller_account` value over the claims of **one event** (all its interpretations), else null (`relate.ts:38-42`, `owner.ts:109-110`). `ruledOut` = suffix not null, binding has an `accountSuffix`, and they differ (`relate.ts:44-46`). `funding` and other identifier meanings rule nothing out. **Only stage:** `candidatesOf` `owner.ts:118` (also reached through `actedOn` and `resolveOwner`). No suffix test exists on `emailClaims`, on carried returns (filtered by `billId` only) or on stored payments.

| Receipt's suffix (A = 1111, B = 2222) | Candidates | Result (observed) |
|---|---|---|
| matches A | A | recorded on A; B untouched |
| matches neither (3333) | none | `R9.no_owner`; nothing |
| names both 1111 and 2222 | A, B | card `two_bills`; nothing recorded |
| none | A, B | `two_bills` |
| any, B's binding has no `accountSuffix` | B is never ruled out | 1111 → A and B → `two_bills` |

A return: suffix of one bill → that bill; 3333 → `R6.no_owner`; none → `R6.several`, one `which_payment_failed` card over both with `payment_needs_review` for both, nothing tied, nothing carried.

**What a ruled-out bill observes.** Its candidate in one event collects `emailClaims` from **every other event's interpretation on its bindings, including events whose suffix ruled it out**. It sees nothing from the *same* event where it was ruled out. Separate emails: no leakage (stored records and carried returns are per bill).

**Observed, one email, receipt `R(1111)` for A, return `F(2222)` for B** (braces = bills whose binding has an interpretation in that event):

| Events | Return dated | A | B |
|---|---|---|---|
| R{A}, F{B} | 10-12 / 10-24 / 10-25 | recorded, paid | alert |
| R{A}, F{A,B} | 10-12, 10-24 | **receipt kept, owes $100** (A sees the return it is ruled out of) | alert |
| | 10-25 | paid | alert |
| R{A,B}, F{B} | 10-12, 10-24 | paid | return **silent** `same_email` (B sees the receipt it was ruled out of); no alert |
| | 10-25 | paid | alert |

The limit flips between 10-24 and 10-25 because a claim from an event where the bill is ruled out is never "acted" for it, so the ordinary end applies.

**Observed, both bindings interpreted in every event; receipts for A and for B plus one return** (F suffix / date):

| Return | One email [R1111, R2222, F] | Return read first, then receipts | Receipts first, then return |
|---|---|---|---|
| 1111 / 10-12 | **A kept, B kept; both owe $100**; return silent for A | alert A; A kept, B paid | both recorded; A reopened |
| 1111 / 10-25 | A kept, B paid | alert A; A kept, B paid | A reopened, B paid |
| 2222 / 10-12 | **A kept, B kept** | alert B; A paid, B kept | B reopened |
| 2222 / 10-25 | A paid, B kept | same | B reopened |
| 3333 / 10-12 | **both kept**; return `no_owner` | both paid | both paid |
| none / 10-12 | both kept; return card over both | card; both paid | both paid; card |
| 3333 or none / 10-25 | both paid | both paid | both paid |

A return with a suffix that matches no bill therefore still keeps both bills' receipts in the same email (10-12).

**Disconfirming checks:** single-bill and separate-email runs show no leakage; only the whole-email collection does.
**Surprise:** a bill can keep its receipt because of a return it was ruled out of.

**Reach.** Observed: tables. Excluded: processor or payee identifiers beyond suffix; more than two bills. Unresolved: whether a producer gives a ruled-out binding an interpretation.
**Coverage:** `relate.ts`, `owner.ts`, `rules.ts`, `decide.ts`; `decideOwners.test.ts:70-171`; probes `m14*.test.ts`.

---

## Group 5

### M15 · contract: what the governing texts state (no code inference)

Order of authority (workspace `AGENTS.md`/`CLAUDE.md`): specs, owner rulings, frozen architecture, coordinator rulings (`D-014`), rest of `context/`, code. `CONTEXT.md` supplies `ref/08_HANDOFF.md`, `04_DECISIONS.md`, `S3-DESIGN-NOTES.md`, `D-014.md` as authority; where a note and a spec differ, the spec is first. `context/CONTRACTS.md` covers toolchain and slices 1–2 only and says nothing on any topic below.

**1. May arrival or reading order affect an outcome?**
- `spec/03:21`: arrival order never decides what happened to the money. No exception stated. Covers money; says nothing explicit about alerts or questions.
- `spec/03:39`: within one email, claims are decided in a fixed kind order (statement, past-due, failed/returned, cancellation, received, scheduled, credit), each against the state the earlier ones leave.
- `spec/03:159`: a same-date return/failure and receipt for one attempt: the return wins "whichever arrived last". `spec/05:376` (SEQ-35), `spec/07:556` (#31) test it.
- `ref/S3-DESIGN-NOTES.md:628` (A21, quoting 03:21) and `:666-668` (A23 (3)): reading order decides nothing for a receipt and a reported failure.
- `ref/D-014.md`: coordinator ruling citing 03:21; scope is a $0.00 statement, not receipts.

**2. How a return and a receipt meet, and until when**

| Text | Condition | Outcome |
|---|---|---|
| `spec/03:157` | verified failed/returned claim matched to a payment by confirmation number, or by amount and date when exactly one accepted payment fits | payment failed with its date; allocations reversed; cycle reopens only if uncovered; final |
| `spec/03:157` | a later receipt tied "by its confirmation number or, with no conflicting one, by amount and a date within 5 days of the payment" | dated on/before the failure: kept; after: asks. Not tied: a new payment |
| `spec/03:155` | watch period: later of next window opening and 14 days after the mark, never past 35 | how long corrections are tied |
| `spec/03:31` | failure claims are always evaluated on their own | |
| `spec/03:47-49,67-69` | one accepted payment uncovered / covered / several or none-on-closed | Reopen / Correct / Reconcile ("nothing changes until answered") |
| `spec/03:45,70,163` | unverified or probation | Review; no change |
| `spec/03:42` | spam: only verified failure kinds continue | |
| `spec/01:164`, `spec/07:261` | receipt after a returned payment | Ask: `record` / `reject` |
| `spec/07:551` (#26) | return names October's payment after November opened | only October changes |
| `spec/03:133` | earlier sender: corrections only, to its own payments, until their watch ends | |
| `ref/S3-DESIGN-NOTES.md:631-642` (A21 (1)-(2)) | failure ties to an accepted payment within its watch period, else a scheduled one ±35, else a payment the same email reports; receipts tie to a reported failure (same email or earlier) by number, or same amount "from 35 days before it to 5 after" | kept / asks |
| `ref/S3-DESIGN-NOTES.md:664-668` (A23 (2)-(3)) | replaces the flat 35 days with the watch-period rule a stored payment gets; a return ties only to money already due to go out | |

**Differences and open points**
- `spec/03:157`'s receipt test (within 5 days **of the payment**) presupposes a matched payment. A21/A23 extend a tie to a failure that matched **no** stored payment, by the watch period before and 5 days after the failure. No spec sentence states that case.
- A21 (2)'s "35 days before" is superseded by A23 (3).
- No text read states the "correction end" (the provisional-opening variant) or a condition that the engine "acts on" a claim; code comments cite "C10d", which I did not find in `context/` or the `ref/` files.
- `spec/03:157` defines the failure match for a **verified** claim; no spec sentence says whether an unverified or non-acted return may keep a receipt. `spec/03:33` says an unverified *receipt* changes nothing.
- No text says when a return that tied to nothing stops being able to meet a receipt, other than 03:155 (watch after a paid mark) and the `types.ts` contract (not a governing text).

**3. Several receipts in one email**
- `spec/03:14`, `spec/02:119`: one email can carry several claims (a bundle covering two bills).
- `spec/02:239`: "One email yields one payment claim"; line-item layouts arrive in Phase 2. It differs in reach from 02:119/03:14 unless those are read as multi-bill or multi-kind cases.
- `spec/03:39` order; `spec/05:356` (SEQ-15) two bills' line items; `ref/08:844` one email's claims in one commit; `ref/04:176,185` (DD-47) repeated keys refused, one `eventIndex:owner` decision without a single owner.
- `spec/03:34`: a receipt for a cycle with an accepted payment that fails the same-payment test always asks.
- **Open:** how several receipts of **one** bill in one email interact with a return.

**4. One return that could concern several receipts**
- `spec/03:49,69,158`: a failure that could belong to more than one **payment** → Reconcile; ask which; "None of these".
- `ref/S3-DESIGN-NOTES.md` A21 (1), A31 (`:745-757`): ambiguity lists entries and email payments.
- **Open:** all of these speak of payments (recorded, marked or accepted). No text read says whether one return may keep or hold several unrecorded receipts, or whether a return is used up once it has met one.

**5. What a ruled-out bill sees**
- `spec/03:128`: only a biller-account suffix rules out; "A bill ruled out sees nothing of the claim: no hold, allocation, Notice or Ask." Conflicting suffixes rule nothing out.
- `spec/05:95` (a ruled-out bill carries no hold, Pending, allocation or assumed payment), `spec/05:487` (MN-50), `spec/05:167` (EXT-23).
- `spec/03:131,143`, `spec/01:40,97`: several candidates ask with a picker.
- `ref/S3-DESIGN-NOTES.md:248-250`: the suffix set is taken over the event's claims, all interpretations.
- `ref/S3-DESIGN-NOTES.md:582-584` (A17 (1)): "still current" reads every claim the email gives for the candidate's bill, **in any event**.
- **Open:** the listed outcomes in 03:128 do not include keeping a receipt or silencing an alert; no text says whether "sees nothing" covers another event's view of that claim.

**Disconfirming checks:** looked for a spec sentence on an unmatched failure followed by a receipt: found none.
**Surprise:** the spec's 5-day receipt sentence and the design notes' watch-period rule cover different starting states.

**Reach.** Enumerated by search and line reads of the cited files. Excluded: owner rulings or architecture files not supplied to this dispatch beyond those listed. Unresolved: the open points above.
**Coverage:** `spec/01, 02, 03, 05, 06, 07` (cited lines and searches), `context/CONTRACTS.md`, `ref/08_HANDOFF.md`, `ref/04_DECISIONS.md`, `ref/S3-DESIGN-NOTES.md`, `ref/D-014.md`; greps for `order`, `suffix`, `same email`, `return`, `C10d`.

### M16 · assumption: which tests exercise a receipt and a return for one bill

**Method.** Ran the engine suite with every `decide` input logged (27 suites, 986 tests passed, 13,499 calls), classified each input, and mapped test names to declaration lines. Three routes: **S** both in one input; **s** receipt read with a carried return; **R/F** a receipt-only call followed by a return-only call (R) or the reverse (F) within one test. 45 declarations use S or s; 31 tests pair calls receipt-first and 22 return-first. Tests that seed a stored payment directly and then read a return (about 325, 14 files) are not listed one by one: no receipt claim is read in them.

All files are under `/home/claude/ep-cur/src/engine/__tests__/`. Columns: rcpts = receipts per email; amt = receipt vs return amount; num = numbers; sender = receipt sender / return sender (cur unless said); where = same email (same event, other event) or separate (S→return first etc.); date = return relative to receipt. All are one bill, inbox, unless said.

| Test (`file:line`) | rcpts | amt | num | senders | where; orders | date and limits | asserts |
|---|---|---|---|---|---|---|---|
| `decideCorrections.test.ts:373` S-35 | 1 | equal | both, differ (two transfers) | cur | same email, other event | receipt 1 d after | return first reopens, new receipt pays |
| `reviewCycle1.test.ts:125` SEQ-35 | 1 | equal | same | cur | same event | return later | cycle not paid again |
| `reviewCycle7.test.ts:36` | 1 | equal | same | cur | same email, both layouts | return 1–5 d after | no payment recorded |
| `reviewCycle7.test.ts:48` | 1 | equal | same | cur | carried | same | no `create_attempt`, unsettled |
| `reviewCycle9.test.ts:86` | 1 | equal | none | cur | carried | 15–35 d | receipt recorded either way |
| `reviewCycle4.test.ts:57` | 1 | equal | none | cur | return (user's payment) with a scheduled retry in one email; receipt in a later call | receipt 4 d after | return not dropped; retry never pays the next cycle |
| `reviewCycle16.test.ts:54,62,69,74,81`; `reviewCycle17.test.ts:48,54` | 1 | equal | none | cur | receipt first only | against a statement's balance date | reopen / closed / reconcile |
| `reviewCycle18.test.ts:111, 570, 1104, 1413` | 1 | differ or equal | none | cur; 1413 also unaccepted receipt | various; replay and ordering probes | within 5 d / after | stored decision replays, unit order |
| `:1709–1810` (S-73…: A–H, F1–F5, G1–G4) | 1 | equal; return without amount (1791, 1795) | none; same; differ; receipt only | cur | carried; same email (1727, 1750, 1764) | dates chosen around "on/before vs after", ±5 | rule, relation, no changes, card ids |
| `:2568` S-77 | 1 | equal | none | cur | same interpretation; return at index 0 or 1 | on the end date | one transfer |
| `:3195` | 1 | – | – | cur | R and F | – | card locality, both reversals |
| `:3439` S-79 rows | 1 per email (one variant has one receipt in two events) | **distinct** across transfers | none | cur | separate emails, **every delivery order**; index 0/1 on shared | 6–35 d | ledger equal in every order |
| `:3625` 10aa (2) | 1 | **distinct by construction** | none | cur | separate, every order, two transfers | random around the end | same transfers counted |
| `:3796` y-un | 1 | equal | none | cur | after and beside | 15–35 d | |
| `:3884` S-80 rows | 1 | equal | none; same (z-num) | cur | receipt first, return first, one email (two index orders, one interpretation) | 10-24/25/26; `sent` 24/25; cancel 24/25; no-statement 25/26; paid 10-01; 11-14/15 | agreement across readings, rules |
| `:3897` z-before-05 | 1 | equal | none | cur | all readings | return 5 d **before** | records that readings differ |
| `:3909, 3924, 3931` z-six, 3claims, z-two | 1 | equal | none | cur | with a statement email / one email; two returns | 10-25/26 | |
| `:3966, 3981` z2 | 1 (beside a stored $50) | equal | none | cur | separate and together | 10-25/26 | |
| `:4013, 4027` S-81 | 1 | equal | none | receipt cur / return cur, earlier, paused, probation, unaccepted; two bills variants | separate (4013); one email (4027, titled "present behavior") | 15–35 d; @10-24 | 4027 pins **receipt kept** |
| `:4046, 4058` | 1–2 | equal | none | receipt cur, earlier, paused / return cur; spam | separate; one email (4058, "present behavior") | | 4058 pins alert still ended |
| `:4068–4101` 02/03 | 1 | equal | none | receipt unaccepted / return cur or unaccepted | separate and one email | @10-24 | kept / ask+review; one-email "present behavior" |
| `:4113, 4129, 4155, 4187` (4)–(8) | 1 (4129: 1–2, two bills) | equal | none | probation, earlier | separate / other event | | both acted; replay; recorded payment first |
| `:4204` spam | 1 | equal | none | cur | carried | 20/25 | |
| `:4211, 4225` | 1 (second email) | equal | none | cur / unaccepted | separate | 20/25 | |
| `:4271` (13) | 1–2 (three events, or pair interpretation) | **$50 and $100, differ** | none | cur | one email and separate | 25/26 | rules and ledger |
| `:4305` (14) | 1 beside a recorded payment | equal | none; receipt only | cur | separate | 25 | receipt is about the recorded payment |

Pinned behavior that reading order matters: `:3450-3486` ("pinned known differences … X42 replaces these").

**Combinations no test exercises** (searched in the logged inputs)
- Two **same-amount** receipts of one bill **and** a return (same email or carried) in one input. (Only a second email of one transfer, `:4211`, dates 10 and 20/25; generated tests draw amounts without replacement.)
- Two receipts **and** two returns in one input; three or more receipts.
- A **receipt with no paid amount** with any return; a same-email return **without an amount**.
- A number on the **return only** in a same-email pair.
- A receipt or return from a **broken** sender; trash location with a pair.
- Two bills with suffixes where a **ruled-out** bill's view matters, beyond the `02-otheracct` variant (3 tests).
- Two receipts in one event through two bindings of one bill, with a return (the only such input logged is the refused one-interpretation case in `:4271`'s block).

**Dimensions fixed by helpers**
- `fixturesA.ts`: `claim()` sets `identifiers []`, `plainTextAgrees true`, no numbers, `dateMeaning` by kind (`:171-185`); `binding()` current, active, `autoLevel auto`, no suffix (`:100-124`); `input()` inbox, no copy, fresh stamp, America/New_York, no pending (`:268-291`).
- `reviewCycle18.test.ts` S-80: `R80` $100 on 10-10 with suffix 7715; `X80` = the same claim as `returned` ($100 unless overridden, no number) (`:3671-3673`); bill `bill77`, statement seen.
- S-79 generators: amounts drawn without replacement from $30/$41/$52/$63/$74; no numbers.

**Disconfirming checks:** queried the logged inputs for each listed absent combination.
**Surprise:** no test puts two equal receipts and a return in one input.

**Reach.** Observed by logging for S/s; R/F by call sequence (a test that builds its second input by hand with a stored attempt counts as R only if a receipt-only call preceded). Excluded: what each individual `it.each` row asserts beyond its block. Unresolved: none material.
**Coverage:** all 27 files of `src/engine/__tests__` executed; lines above read; probe scripts `classify.py`, `x.py`, `y.py`, `z.py`, `cross.py`.

---

## Cross-mission findings (facts only)

1. The same three claims give three different bill states by packaging: one email → return silent, receipt kept; receipt then return → recorded then reopened with an October alert; return then receipt → November alert, receipt kept (M01, M02).
2. With two equal receipts, the amount October owes can depend on reading order (M02 finding 2; M08 `R01, F, R08`).
3. A failure the engine does not act on (paused, earlier, probation, unaccepted, ruled out of this bill, or owned by no bill) still keeps a same-email receipt within the ordinary end (M13, M14), while the same failure in its own email does not.
4. The carried-return route has no producer, no validator beyond "is an array", no use marker and no engine-side expiry (M09–M11).
5. No code applies a card answer, so every state above is the state before the user answers (M04).

**Surprises.** The end date differs by one day (10-24 / 10-25) exactly on the base fixture and is the whole difference between the two revisions there. A numbered match ignores amount and date in both directions (a $40 receipt and a $100 return dated 12-20 tie). One carried return was matched by four receipts.

**Partial or cold trails.** No mission is left partial. Three questions end at code that does not exist here: what a producer of interpretations emits (M13, M14), how a caller retains returns (M09–M11), and what answering a card writes (M04, M07). Searches: greps of `src` for callers of `decide`, `reportedFailures`, `act(`, `extract`. The observation that would settle each is the producing or applying code, or a design that fixes it.
