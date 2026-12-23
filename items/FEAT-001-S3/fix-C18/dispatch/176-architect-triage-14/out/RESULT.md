verdict: triaged

Scope triage 14, on C10c (answers C12-1) and X33. Both rows are in `SCOPE.md`, with a Direction note, decision records, premises and provenance.

- **C10c: `fix-now`.** It stays in C10a and Slice 4 as the repair of C12-1. C12-1's order dependence was run again at `baa5d7c` (20000 or 10000 owed by delivery order), and the same defect was run on the two routes C10a left alone (an earlier sender; returns dated only by when they were sent). Reads 1 to 3 are one defect at its real width. Read 4, the inferred pairs, is not shown to be needed: it is handed back as the designer's choice, with counsel to leave it on the current state unless a case fails without it.
- **X33: `unreachable`.** The behavior was run and is real on a supplied state, but it needs one payment with two unreversed allocations, which no built operation produces and nobody holds. `exposure: none held (DF-01, 2026-12-07)`. Severity it would have: P1. The limit is to be recorded in Non-goals, in T-X11 and in the obligations for `context/CONTRACTS.md`.

No row is `owner` or `settled`, so no decision card is raised. This triage clears no gate and resets no counter.

Limits of this consult: the packet was not read in full (the four v12 reports and the parts of the design and ledger bearing on these ids were read; the other reports were searched by keyword). The reproduction copy under `/tmp` briefly held the repository's other top-level folders from `git archive`; they were deleted unread. No candidate for C10c was built or run.

Requests for further work: none.
