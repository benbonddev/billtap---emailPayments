# Follow-up missions

Neutral missions found outside the 23, or that this round could not finish from the sources it was allowed.

### F1 · B, A · What `EngineState.reportedFailures` holds and who supplies it
Start from `src/engine/types.ts:70-78`, `owner.ts:379-383`, `decide.ts:363` and `replay.ts:66-71`. Establish which component the specs and governing references say supplies it between `decide` calls, what it keeps and for how long, whether one is built, and what each reader does when it is absent. No producer was found in the repository.

### F2 · C · What the host's rows contain after a user removes, edits or moves a payment entry
Start from `src/ports/host.ts:6-56` and `context/HOST-REFERENCE.md`. Establish, from the host reference at its pinned revision (not mounted in this round; the forbidden paths excluded), which entries and occurrences the reads would return after each of those actions.

### F3 · I · Reachable states with one payment live on more than one cycle
Start from the `allocate` and `reallocate` producers (`decide.ts`, `displace.ts`) and `state.ts:124-138`. Establish whether any sequence of built or specified operations leaves one attempt with live allocations on two occurrences, and what each reader of the attempt does then.

### F4 · H · Order dependence across more than two emails of one cycle
Extend the order sets of M17 to every delivery order of two statements, two past-due notices, a receipt and a return of one cycle, with and without `reportedFailures`. Report each set whose final records or combined figures differ between orders.
