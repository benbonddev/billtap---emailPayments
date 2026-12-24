# Follow-up missions

## F1 · Contract · money assertions not yet tabulated (completes M13)
**Directive.** For every test in `src/engine/__tests__/reviewCycle1.test.ts` to `reviewCycle15.test.ts`, list each asserted cycle figure, settled state or closure, the history that produces it, and where the file says the expected value comes from.
**Sufficient evidence.** A table with `path:line` per assertion, or the statement that a file asserts none.

## F2 · Path trace · receipts after a BillTap entry is already confirmed (arose in M06)
**Directive.** For a cycle with one BillTap payment already confirmed by one receipt, trace how a second receipt of equal amount, with a different confirmation number and a date within, at and beyond 5 days, is matched: attached to the entry, asked about, or recorded as a separate payment. Include the matching code in `src/engine/owner.ts` and `relate.ts` and every outcome rule reached.
**Sufficient evidence.** The path with `path:line`, a literal run per date case, and the tests that pin each.
