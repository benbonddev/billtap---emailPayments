# FOLLOWUP (group gB)

Neutral missions not completed or found outside this group:

1. (Type C, assumption; needs read access to the BillTap repository `benbonddev/BillTap` at pinned commit
   `e7a512b0aaf8094ba3b731859a12f80146a06fd5`, named in `context/HOST-REFERENCE.md`.) Establish, in BillTap's occurrence projection
   (the files `sourceTarget.ts`, `currentOccurrenceSlots.ts`, `billSourceCalendarParticipant.ts`, `billCurrentObligations.ts` and their
   current equivalents) and its payment records, whether within one read the bill ids, occurrence keys, effective due dates and payment ids
   are each unique, and under which edits (anchor, frequency, deferral, one-time reschedule) one key can reappear, be re-keyed, or be
   emitted for two occurrences. Report existence as stated / differently / absent, with `path:line` at that commit.
2. (Type J, other deciders.) Find every site in `src/` that orders or chooses among records, claims, amounts, views or host entries by array
   position, first match or id string comparison (for example `.find`, `.sort` without a total key, `<` on `id`), and for each state whether
   the order of its input is specified anywhere in `context/` or the design copies.
