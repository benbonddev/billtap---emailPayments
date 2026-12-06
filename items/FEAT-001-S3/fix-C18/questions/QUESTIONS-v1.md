# QUESTIONS (for the designer): review round C1 raises on the cycle-18 fix design

Round inputs: `RAISE-C1-1` … `RAISE-C1-12` (red-team vet4, cycle C1, on `DESIGN.md`). `SOURCE.md` is context only;
missions cover the raises. Raises are testimony: each code fact a raise asserts is a claim under test below, and each
judgment about the plan is left to the designer with the missions that supply its code facts.

## 1. Sorted raises and coverage map

| Raise | Observed (raise's words, condensed) | Requirement and authority it invokes | Code claims it rests on | Plan judgment it makes (not missioned) | Missions |
|---|---|---|---|---|---|
| C1-1 (M1) | Design key moves date ahead of `eventIndex` for every event; `provisional.sort(compareUnits)` orders across events | Principle 3 (determinism); CLAUDE.md "a proposed rule must not stand as an established contract"; spec 03:39 (each unit decided against earlier units' state); HANDOFF:195 (`eventIndex` is a deterministic position) | `compareUnits` today is (kind rank, eventIndex) `decide.ts:91-97`; the sort spans events `decide.ts:106`; later units read earlier units' state; no test has same-rank events with different indexes (list given); inputs like digests or two notices exist | the new key is not canonicalization; the cross-event rule is unlisted for the owner; C18-3a/C18-3i cannot detect it; options (a)/(b) | M01, M02, M03, M04 |
| C1-2 (M2) | Several fitting failures: resolution shape unstated; C18-5a "naming both" unobservable | Persisted owner and replay facts are observable contracts; acceptance must be provable | `CardSpec` shape `types.ts:225-241` names attempts, entries, options; `ReportedFailure` `types.ts:71` has no such id; step 3b returns `attemptIds: []` `owner.ts:476`; step 3 resolves via `at(failed, …)` to `existing(failed)` on that attempt's cycle `owner.ts:408-416`; `reportedFailuresOf` includes `cand.claims` `owner.ts:307-312`, so one failure may be counted twice | state C5's owner and occurrence; restate C18-5a in `CardSpec` fields; naming reported failures would be a shape change and an S6 obligation needing a decision; say whether a duplicate counts once | M07, M08, M09, M11 |
| C1-3 (M3) | `displaced_payment` card lists only open options as `occurrences`; its attempt's last-held allocation is the suspended one on the displaced key | DD-23 (what the picker's answer acts on); Slice 3 stop condition in the design | `displace.ts:85-86` card shape; the named attempt's last-held allocation is the suspended one on the displaced key; a later write raises the displaced key's revision `effects.ts:115-118`; a card not listing that key is not made stale by it | builder list omits `displace.ts`; the stop condition will fire; include the displaced key or exempt picker cards | M10, M11, M12 |
| C1-4 (M4) | C18-1b's expected figure does not distinguish moved from unmoved ended row | CLAUDE.md "never produce an expected figure from the code under test"; principle 7 (false "paid") | on a cycle with no expected amount and no balance figure, an ended email row changes `remainingCents` only through `billtapSide`'s `stillSettles` `combine.ts:249-261`, only when the entry's intent is `settled`; the fixture assumes the host's successor lists the user's $40 entry (H-03) | pin the intent as `settled`; the figure the raise derives; state the host-read assumption | M13, M14, M15 |
| C1-5 | Rulings D-008…D-015 cited on `main`; this workspace's `decisions/DECISIONS.md` ends at D-007 | Order of authority (rulings) | none | none | **no code question**: it concerns the workspace's ruling records and their commits, not application code; the main session settles it from the workspace's Git history (`main` at f2ff55c, bb0282d, 0677e29) |
| C1-6 | B3 wording reads as if `observation.sentAt` must be monotonic | — | `observation.sentAt` comes from the email header; only its text comparability matters (`owner.ts:579`) | the obligation should name which instants are monotonic before it goes to CONTRACTS.md | M17 |
| C1-7 | Lineage move re-keys allocations and cycle fields only; `PendingManualPayment.occurrence` stays on the replaced key | DD-34 (`notLinkableTo`); H-03 host lineage | `PendingManualPayment.occurrence` is keyed by occurrence and read by `cycleFacts`' `manualPayments` `combine.ts:377-380`; the move does not re-key it; if the host carries the recorded payment to the successor, the exclusion is lost there (raise says: safe direction, rare) | not named in T-X2 | M12, M13 (raise names one record; missions ask for every occurrence-keyed record) |
| C1-8 | B5: no reachable path found for two proposals of one call ending one attempt's allocations at one instant | — | within one email, failure and cancellation outrank the scheduled claim, so no reschedule follows them | agrees B5 is not load-bearing | M18 (M01 for unit order) |
| C1-9 | A `nothing_due` closure from an older $0.00 statement can sit over a new $0.00 assertion that `combineFacts` step 3 reads after it | D-014 (closure only when nothing owed); D-012/D-013 | `combineFacts` reads the closure first `combine.ts:139-144`; reachable only by a contrived path (payment after first statement's date, failing after the second's, failure decided "covered"); changes nothing from today | noted, not filed | M16 (M14, M15) |
| C1-10 | C4: undone payment tied by amount together with a user's entry tied by amount (step 4) | — | step 0 and step 4 can both fit one receipt | "joins the possible matches" does not say whether entries join; stop condition catches it | M07, M09 |
| C1-11 | `applyChanges` would return canonical state on every call, so readers see id-text order (`@10:0` before `@2:0`) instead of append order | Principle 3 | copy-on-write in `state.ts:48-80`; readers today see append order; ids compare as text | C18-3a cannot detect a reader that relied on append order; only the existing suite and C18-3j guard it | M05, M06 |
| C1-12 | M1's cross-event reorder is invisible to the permutation run and the existing suite | as C1-1 | as C1-1 (test inventory) | as C1-1 | M01, M04 |

Every raise maps to at least one mission or to a recorded `no code question`. No raise lists acceptance cases of its
own; the design's acceptance cases they discuss (C18-1b, C18-3a, C18-3i, C18-3j, C18-5a, C18-7) are plan judgments,
and the missions above supply the code facts each discussion rests on.

## 2. Claims under test

Code claims (each is missioned; none is taken as established):

- K1 (C1-1). `compareUnits` orders by (kind rank, eventIndex) and `provisional.sort` spans events of one email → M01.
- K2 (C1-1). Each unit is decided against the state earlier units leave, so order can change receipt assignment and
  same-payment relations → M01 (enumerated state reads), M02 (spec 03:39).
- K3 (C1-1). `eventIndex` is a deterministic position, not supply order → M02.
- K4 (C1-1). Real inputs carry several same-rank events, possibly newest first → M03.
- K5 (C1-1, C1-12). No existing test has same-rank events with different indexes → M04.
- K6 (C1-2). `ReportedFailure` carries no id a `CardSpec` can name; step 3b returns `attemptIds: []` → M07, M08, M11.
- K7 (C1-2). Step 3 records `owner: existing(failed)` on that attempt's cycle; with two failed attempts on different
  cycles the owner and occurrence are unfixed → M07, M09.
- K8 (C1-2). One failure can appear both in step 3 and step 3b because `reportedFailuresOf` includes `cand.claims` → M08.
- K9 (C1-3). The `displaced_payment` card lists only open options; the named attempt's last-held allocation is the
  suspended one on the displaced key → M10, M12.
- K10 (C1-3). A write to the suspended allocation raises the displaced key's revision, and a card not listing that key
  is not made stale by it → M11.
- K11 (C1-4). On a cycle with no expected amount and no balance figure, an ended email row changes `remainingCents`
  only via `stillSettles`, only for a `settled` entry → M14.
- K12 (C1-4, C1-7). The host's successor occurrence lists the user's entry / carries the recorded payment → M13.
- K13 (C1-6). `observation.sentAt` is header-sourced and used only for text comparison → M17.
- K14 (C1-7). The move leaves `PendingManualPayment.occurrence` on the replaced key, and `manualPayments` reads by
  occurrence → M12.
- K15 (C1-8). No path in one call ends two allocations of one attempt at one instant → M18.
- K16 (C1-9). A closure and a later $0.00 assertion can coexist, and `combineFacts` reads the closure first; reachable
  only by the path described → M16.
- K17 (C1-11). Readers in one decide call currently see append order, and record ids compare as text → M05, M06.

Remedies proposed in the raises (recorded as claims for the designer, not missioned as remedies): C1-1 options (a)
order by (kind rank, eventIndex, effectiveDate, kind) or (b) keep the key and list the cross-event rule for the owner;
C1-2 restate C18-5a in `CardSpec` fields and state C5's owner and occurrence; C1-3 include the displaced key or exempt
picker cards with a DD-23 rationale; C1-4 pin the entry's intent as `settled` with the raise's derived figure, and
state the fixture's host-read assumption; C1-6 name the monotonic instants in the obligation. The figure C1-4 derives
is the raise's own; M15 asks for the governing rule so the designer can derive it independently.

## 3. Strengths of guarantee the raises leave open

- Unit order (C1-1): "the same email always decides the same way" (any fixed key satisfies it) versus "units are
  decided in the order the governing texts require" (only a key the texts support). M02 reports which texts exist.
- Several fitting failures (C1-2, C1-10): "the outcome does not depend on supply order" versus "the card names every
  fitting candidate" versus "the recorded owner and occurrence are fixed for every combination". Each is a different
  observable.
- Card scope (C1-3): "every occurrence a named payment's allocations sit on is listed" versus "every occurrence the
  card's answer can act on is listed" versus "a later change to any such occurrence makes the card stale". The last
  depends on S6/S7 (M11 reports what is built).
- Moved state (C1-7): "every occurrence-keyed record moves with the key" versus "every record a successor reader
  consults moves" versus "the successor reads the same as the replaced key read before the move".
- Instants (C1-6): "every stored device instant is later than every earlier one" versus "only ordering-relevant
  instants are monotonic" versus "no ordering depends on device-clock monotonicity" (the review's F6 concern).
- Order of state (C1-11): "readers see one deterministic order" versus "no reader's result depends on order at all".

## 4. Questions only the human can answer

- Q1 (C1-1). If M02 finds the governing texts silent on decision order across events of one email, which order is the
  product's: the email's own event order, or claim date? Options: (a) event order as built, (b) claim date first.
  Either is a proposed rule to list for the owner at S3's close; the architect's triage sees it first.
- Q2 (C1-2). If several reported failures fit a receipt, should the user's question name the failures themselves
  (which requires a stored identity for a reported failure, an S6 obligation and a shape change), or is naming the
  fitting attempts and the relation enough? This is a product choice about what the card shows; the triage sees it
  first.

Not a human question: C1-7's host behavior (H-03) is a deployment and host fact; if M13 finds it unstated, it is a
future integration obligation under the BillTap read-only boundary, routed by the triage. C1-5 is settled from the
workspace's own records.
