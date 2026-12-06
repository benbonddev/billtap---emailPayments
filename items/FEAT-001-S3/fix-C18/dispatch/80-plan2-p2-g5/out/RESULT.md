verdict: complete

Missions M22 to M26 were all worked at revision f91b06bc17197723cd85dcfa5470a7666c38262e. Every case listed (C18-9a to 9h,
C18-10a to 10g) was built and run in the disposable copy `/tmp/probe`, in the variants the report names (E, E2, B and substitutes
where labelled), with `decide` and `applyChanges` called per step and the combined view recorded before and after each step.
The tests named in M22 (S-12 A, S-14, S-42 E and F, `reviewCycle13.test.ts:62-75`, `reviewCycle16.test.ts:69-72`) were located and run;
all pass.

Limits (not failures of the missions): the specifications under `context/specs` were not read (no claim about intended behaviour);
how engine changes become stored records outside `src/engine` is not established (FOLLOWUP.md F1, F2); C18-9h cannot be built as
worded on the same cycle because a past due and a statement of the same date resolve to different cycles, so a labelled substitute
(stored assertion) was also run; C18-9d leaves its sequence open, so the sequences built are stated in the report.
