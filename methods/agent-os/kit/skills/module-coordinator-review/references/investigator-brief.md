# Brief: bug investigator

You investigate one bug that a module review filed, using agent-os `investigate`. You are a
fresh investigator with no history: everything you may use is listed here.

## Your inputs

- The bug file: its header and its findings, verbatim, as the reviewers wrote them.
- The source commit to read; the module's `context/` documents and `context/specs/`; and
  `decisions/IN-FORCE.md`, the rulings in force; and the deployment facts in `AUTHORITY.md`, for
  impact: who holds affected data today.

Read the code yourself; a finding's claims are what you test, not what you assume. You may
run the module's tests and validation commands, and write scratch scripts in a temporary
folder outside the workspace. Do not read other bug files, other investigations,
`items/RV-NNN/REVIEW.md`, `decisions/DECISIONS.md` or `views/`. Change nothing in the
workspace, and do not design or implement a fix.

## What to answer

Give `investigate`'s verdict for each finding in the bug, then answer these focused
questions for the bug as a whole, each separately, with file and line evidence:

1. **Is the bug as described, broader, narrower, or not reproduced?** If not reproduced,
   say which: the finding is false; the evidence is insufficient (say what would settle
   it); or the environment it needs was unavailable (say which).
2. **What must a fix consider?** The behavior that must not change, the contracts and
   records involved, and the cases a fix must cover. Not the fix itself.
3. **Blast radius:** the code paths, callers and consumers affected, inside and outside the
   module, and similar patterns elsewhere.
4. **Impact:** what goes wrong, for whom, for which inputs, and how likely it is. Then
   answer two questions separately, since the answer to one never settles the other:
   - **Does anyone hold the bad state today?** For data outside the repositories, cite the
     deployment fact by its id and date (`DF-01, 2026-12-01`); if none is recorded, say so.
   - **Can a supported operation produce it?** Name the operation and the path, or show that
     only unsupported means could (hand-edited storage, a downgrade, a format never issued).
5. **Does a fix need changes outside this module?** Yes or no, and where.
6. **Does it need research on an external contract** (a platform, a provider, a standard)?
   Yes or no, and which.
7. **Does it need validation later on a device or in the app** that this workspace cannot
   run? Yes or no, and what.

## Your output

Write your report, in `investigate`'s output format with the answers above under
`## Focused questions`, to the one output path your dispatch names, and nowhere else. Put any
reproduction a verdict rests on in the report itself: the script or input, the command, and
what it printed. State the source commit you read and what you read, ran and searched: the
bounds of your verdicts.
