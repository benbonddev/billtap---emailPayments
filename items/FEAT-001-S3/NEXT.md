# FEAT-001-S3: next

## Where work stopped

The previous model went offline (owner clarification). S3's saved checkpoint is fix-C18
external-review re-entry 1: **needs research, not ready to implement**. Fix Slice 1 is
built and closed; Slice 2 is built but its two adjudicated design defects require an
amendment and fresh review. The previous approval and handoff are superseded. Outer S3
code review remains 18 of 27 cycles used, with verification still pending. The workspace
upgrade preserves the implementation, gates, findings, budgets and fix lineage.

## Next action

Resume the existing deep run at **research round e1**, using `fix-C18/GAPS.md` and
[RECOVERY-2026-12-07.md](RECOVERY-2026-12-07.md). The current research source is
`7fede5571de0c24d696acc5c96f7fd839d2dc526`; `fix-C18/CONTEXT.md` gives portable roots and
keeps `f91b06b` as historical evidence. Follow the pinned feature coordinator and deep
method with the current runtime's preserved roles. Resolve the detached source root and
record its absolute path/revision in both `SOURCE.md` and `CONTEXT.md` before dispatch.
Check for saved returns, then prepare
and commit a fresh mission-writing dispatch at the next unused sequence number (88 at
this checkpoint); dispatch 87 stays consumed and is not represented as completed work.

After e1 is returned and folded, amend the design, satisfy the method's required review
and freeze gates, amend/re-review fix Slice 2, then build fix Slices 3 and 4. The
superseded handoff must not be sent to an implementer. Code-review cycle 19 follows the
completed repair; verification, the closing draft under D-009 and the final S3 merge
remain future steps. S4-S9 and FEAT-001's terminal review follow their recorded queue.

## In flight

No live worker is carried over from the offline session. Dispatch `87-plan1-e1` was
recorded, but its package and e1 results are absent from the audited Git checkpoint
`d0bbdd8`; the saved questions are in `fix-C18/GAPS.md`. The recovery inventory lists the
checked paths, preserved consumption and open findings. No e1 research has been newly
dispatched by the workspace upgrade.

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
