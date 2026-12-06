verdict: partial (D-M03 and D-M04 are partial; D-M01, D-M02 and D-M05 are complete)

Summary: Slice S6 (the application layer) is not built. `src/app/` holds declarations only, so no card writer, card reader, `act`, finalizer or stamping code exists in `src/`. D-M03's per-case reader behavior therefore rests on design text alone. D-M04's question about the real host (BillTap at e7a512b) is outside the roots. Everything else was settled from source plus scratch probes in a disposable copy outside the roots.
