verdict: triaged

All four ids come back `fix-now`, two of them narrowed. No row is `owner` or `settled`, so there is no decision card.

- C12-1 and X35 stand as owed. Both are this repair's own: C12-1's case agrees in both delivery orders at `f91b06b` and differs at `baa5d7c` (run here).
- C10c is narrowed to C10a's correction end. Its two ordinary-end reads (the earlier sender's filter, and `watchEndsFor` for sent-dated claims and cancellations) return to the current state. That defect predates the repair (identical output at `f91b06b` and `baa5d7c`, run here) and is drafted as a ticket in C10c's row, suggested id X42, severity P1.
- C10d is narrowed to one end date for three readers in C10a's class. The receipt added to the state and the settled amount carried with it are dropped: they served only the ordinary end. The correction end is the same with the receipt stored or absent (sixteen states run here).
- This reverses part of Triage 14's C10c row, on evidence it did not have: gates 5 and 6, and the two runs here.
- Direction also notes that B3's re-decision sentence asks S6 for what DD-26 rules out, and that the guarantee should be stated as the end date, not the money.

Evidence: `out/evidence/` holds both probes and their raw output. No candidate for C10c or C10d was built or run. The packet was read in the parts that bear on these ids and searched elsewhere, short of a full read; `SCOPE.md` lists what was read.

Requests for further work: none.
