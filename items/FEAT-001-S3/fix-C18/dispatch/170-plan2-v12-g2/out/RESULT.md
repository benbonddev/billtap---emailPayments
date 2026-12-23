verdict: complete

M06 to M10 are each answered against their type's contract at `baa5d7c9a2d40520cb320217923307745d285579`, with the reach and the combinations not run stated in `REPORT.md`. Isolation was procedural.

- M06: the two-correction base history gives the same end state in both orders. With a third payment dated 11-20, some orders (and some event-index assignments within one email) link all three corrections and others drop one. With some statement figures, the rule a claim receives depends on order while the end state does not.
- M07: 18 operation instances run pairwise; second-operation results depend on the first in 67 and 71 of 238 ordered pairs. Several state fields have readers and no writer.
- M08: distinct histories leave identical engine records (literal examples given).
- M09: no re-evaluation path found in `src`; across events in one call, position outranks date.
- M10: bounds are recomputed on replay, not stored. A version 2 decision made at `1e2e58c` replays with a different link and changes at `baa5d7c`.

Further work requested (details in `FOLLOWUP.md`):
- Establish the obligations of the missing writers of payment states and their effect on bound inputs.
- Establish which layer persists decisions, claims, versions and deadlines.
- Establish the source and date rule of `reportedFailures`.
- Establish whether an allocation can exist with no cycle record.

Files written: `out/REPORT.md`, `out/FOLLOWUP.md`, `out/RESULT.md`, `out/evidence/` (`m06.txt`, `m06-full.txt`, `m07.txt`, `m08.txt`, `m10.txt`, `m10-cross-version.txt`, `harness/`).
