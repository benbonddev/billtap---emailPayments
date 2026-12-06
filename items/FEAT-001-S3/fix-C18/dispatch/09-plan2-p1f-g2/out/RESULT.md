verdict: complete

All four missions answered against their type contracts (revision f91b06bc17197723cd85dcfa5470a7666c38262e).
- M1: nothing in src/ builds DecideInput.allocations or DisplaceInput (tests only); no document fixes the array order; engine reads order at relate.ts:96-97 and in unsorted lists, id string order at displace.ts:60 and combine.ts:297; three id schemes, only the store's and the engine's provisional one exist in code.
- M2: DisplaceInput.now is a bare Instant with no caller; design text implies the device instant; no reader in src/ observes its value.
- M3: nothing in src/ writes Allocation.mergedAt (test fixtures and storeSuite.ts:1277 only); four readers treat it as not live; the design's meaning (DD-27) and the unresolved clock/"merge ends" are listed.
- M4: no pick handler in src/; reallocate alone leaves the allocation suspended, reverse+allocate double-lists it (observed by run in /tmp/ep-copy).
Open items inside answered missions are listed in REPORT.md. Process note: one early grep from the workspace root printed lines from items/ (outside the roots); not used.

Files written: out/REPORT.md, out/FOLLOWUP.md, out/RESULT.md
