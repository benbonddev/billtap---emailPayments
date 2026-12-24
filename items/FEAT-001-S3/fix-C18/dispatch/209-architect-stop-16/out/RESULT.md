verdict: triaged

Triage 19, resource stop (assignments 208 of 208). Sixteen items, one row each in `SCOPE.md`.

- `fix-now` (7): S4R2-F2 (one email), C10d (the lone-pair rule), C15-1, C16-1, C17-1, C18-1, C10e. The present design answers all of them. C18-1 needs no code. The rest are owed until built.
- `ticket` (8): C15-2, C15-3 and C16-2 into X42; X39; X42; X43, with an eighth form; X51 with X40; X53 merged into X48.
- `settled` (1): X52, on 03:157. List it for the owner.
- `owner`: none, so there is no decision card. The stop itself is the owner's.

I built the lone-pair rule and C10e in a throwaway copy of f982b89 and ran them. They give the results the design states in every row run. 984 of 986 engine tests pass; the two failures are built expectations the rule changes, and Slice 4 does not name them.

Before the next closing review, see the five edits in Direction. Two matter most: a silent $0 that Residual Risks says cannot happen, and C10e's card inside one email.

No request for further work from this triage. `/home/claude/ep-cur` was not written.
