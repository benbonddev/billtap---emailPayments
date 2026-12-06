Neutral missions:
F1. Which record writes does each Change kind map to, if any (reallocate, move_cycle_state, suspend_allocation, reverse_allocation)? Read-only, in src/store and src/app.
F2. What does `move_cycle_state` (state.ts:184-199) do when the `to` key already has a stored CycleState with some of the MOVED fields set? Run it.
F3. What does `displace` produce when two replaced keys name one successor, or one key is named by two successors (displace.ts:59)?
F4. What does a receipt do when it confirms a scheduled payment whose only allocation is suspended and the attempt's occurrence is gone from the read (the 2d no-reschedule case), with another open occurrence offered?
F5. Is there any scenario or test named "seq2" in the scenario folders under `items/` (outside the granted roots)?
