verdict: complete

Group 6 (M14, M15, M16) answered against their types' contracts. Findings are in `out/REPORT.md`; follow-up missions in `out/FOLLOWUP.md`.

- M14 (A): enumerated the four branches of `combineFacts` (closed, balance, expected, billtap), with an input-by-branch table and tests that pin each; no-figure case traced.
- M15 (B): quoted rules for six cases, with `silent` where the texts say nothing (seven gaps listed). No figures derived from engine output.
- M16 (I): writers enumerated (closure: W1-W6; assertion: W7, W8, W6); coexistence sequences reproduced in a disposable copy at `/tmp/repro-g6` (roots untouched). No writer exists for `skipped` or `closedRedacted true` at this revision.

Request for further work (one per line):
- FOLLOWUP 1: expected amount stored under an older balance assertion
- FOLLOWUP 2: texts on equal-date statement-borne figures
- FOLLOWUP 3: `move_cycle_state` onto a populated target
- FOLLOWUP 4: design writers of skipped / details-removed / toCheck
- FOLLOWUP 5: other deciders of open / closed / covered
- FOLLOWUP 6: withdrawn or undated-failed payments in the balance arithmetic

Files written: out/REPORT.md, out/FOLLOWUP.md, out/RESULT.md
