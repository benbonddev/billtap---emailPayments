# FEAT-001-S3: next

## Where work stopped

The previous model went offline (owner clarification). S3's saved checkpoint is fix-C18
external-review re-entry 1: **needs research, not ready to implement**. Fix Slice 1 is
built and closed; Slice 2 is built but its two adjudicated design defects require an
amendment and fresh review. The previous approval and handoff are superseded. Outer S3
code review remains 18 of 27 cycles used, with verification still pending. The workspace
upgrade preserves the implementation, gates, findings, budgets and fix lineage.

## Next action

Finish the source-change reconciliation, then scope-triage the proposed C3 amendment and X7 before impact round c6. The complete e1 reports are saved and their fold is in progress in `fix-C18/DIAGNOSIS.md` section 28. `CHANGE.md` records the proposed semantic/display amount split and complete input-array normalization boundary. The design is not cleared. Amended design, required impact/premise/review/freeze, fix Slice 2 amendment and re-review, fix Slices 3/4, outer review cycle 19 and verification remain owed.

## In flight

- Current-source premise checks 98/99 (gpt-6.2-sol high): `fix-C18/dispatch/98-verify-current-g1/out/` and `99-verify-current-g2/out/`; P01–P28, contract sweep.
- Architect triage 4, dispatch 97: `fix-C18/dispatch/97-architect-triage-4/out/` (gpt-6.2-sol xhigh under the preserved role pin). It receives the proposed C3 amendment, C8 and affected/outstanding chips with all research and current authority.
- Source-change dispatches 93–96 returned and are saved verbatim. The automatic follow-up is complete; externally retained historical Decisions remain unknown because no deployment archive or device snapshot was supplied. No further automatic follow-up is due.
- E1 dispatches 89–91 returned and are saved verbatim; consolidated fold in progress, with C7 rows open pending the amended design.
- Historical dispatch 87 stays consumed; no prior worker is considered live.

## Existing closing obligations

- Found by the audit, outside this fix: X27 (`fix-C18/CHIPS.md`), a statement read before a return can leave the earlier
  cycle settled by the returned payment (a false "paid" in one reading order, pre-existing). First on the owner's list
  at S3's close, and for the next review's fold if cycle 19 reports it.
- Obligations for S3's close, gathered so far:
  - S6 injects record instants that are canonical (`now.device`, `displace`'s `now`, `observation.sentAt` as stored,
    a future `mergedAt`), and each decision a store commits carries a `now.device` later than every `reversedAt`,
    `suspendedAt` and `mergedAt` already stored (C2; `sentAt` is compared only as canonical text); the host adapter
    hands the engine canonical civil dates. The reported failures S6 supplies are verified failures tied to no known
    payment, within 35 days of their effective date, in any order (C5).
  - The state a displacement plan is applied to holds the watch read's occurrences (C1).
  - S6's `put_overlay` write mirrors `applyChanges`, and a payment's persisted overlays stay at most one non-failed and
    one failed, agreeing on amount and date (a user's edit of either included).
  - S6 stamps a question card's `cycleRevisions` for every occurrence it lists and `hostFingerprints` for those in
    the host read; the displacement picker by its attempt's revision and the offered occurrences' fingerprints
    (HANDOFF's per-kind table); S6 persists or recovers a card's attempts, payments and options after commit (C7).
  - Stored contexts keep the ids their decision read (T-X6). What the seam answers for a repeated event index (C8).
  - The tickets' obligations on S6 and the parser, recorded in `context/CONTRACTS.md` and S6's item: T-X10, T-X11,
    T-X13 (i), T-X14, T-X17, T-X20; the rest of `CHIPS.md`'s tickets with their owners.
  - Listed for the owner as proposed rules: D-012 as amended by D-013, D-014, and C3's choices no spec states (the
    earlier-dated of a failure and a return decided first; the statement balance ahead of the amount due for a
    minimum-due target; the paid amount on a receipt's card), C10's lifting of an older `nothing_due` closure under a
    newer $0.00 balance; a receipt that an undone payment and a failed payment both fit by amount names both (C4);
    and, kept as built because the texts are silent, one email's units of one kind rank decided
    in event-index order.
  - The host contract states whether one payment id can be listed under two occurrences, or an occurrence key or bill
    id repeated, in one read; and what a successor occurrence lists after a schedule change (H-03; C18-1b's fixture
    encodes one reading).
  - T-X2 (b) gains one fact from the build (adjudication `build/C18-S1-ADJ-1.md`, the design holds): fix-C18's C1
    lets a replaced key holding only non-live allocations reach `move_cycle_state`, whose `closedRedacted: false`
    overwrites a successor's `true`. T-X2's acceptance includes both cases (two keys replaced by one; a successor
    already holding state) and their dependence on key order. Cautious direction; no writer of `true` is built yet.
  - Chips X21 to X26 from research v1 and X28 from closer C5 (`fix-C18/CHIPS.md`) go to the close's ticket list with
    their owners.

## Decision cards

No unanswered owner card is recorded for this recovery step. DC-2 was answered by D-008
(the S3 outer-review ceiling is 27); DC-3 was answered by D-010 (verbatim coordinator
transcription when workers cannot save returns). Those rulings and all existing owner
choices remain intact. D-009 is still the eventual S3 closing ruling.
