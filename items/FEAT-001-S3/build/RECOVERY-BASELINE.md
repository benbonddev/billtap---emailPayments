# Recovery baseline, 2026-12-07

- Item input commit: `9972aa50f18d9ff8b7233fccf9e0f58e000cbf07`.
- Production source: identical to `7fede5571de0c24d696acc5c96f7fd839d2dc526`, the e1 source after fix Slices 1/2.
- Runtime: Node v24.22.3, npm 11.19.1. `npm ci` completed. The better-sqlite3 in-memory native-binding smoke check passed.
- `npm run typecheck`: passed both production and test TypeScript configurations.
- `npm test -- --runInBand`: passed 35 suites and 793 tests; no snapshots; 96.964 seconds.
- `npm run check`: passed, 87 source files.

These are baseline checks of the recovered implementation. They do not clear the two open design defects or the pending S3 gates.

## Resumption on 2026-12-20 Eastern

No source, script, manifest or lockfile differences from 7fede55 through ef21ad6.
The isolated install used byte-identical manifests and npm ci --offline. All 394
installed versions match the lockfile. Optional macOS fsevents was skipped. Node
24.24.0, npm 11.21.3, TypeScript 5.8.3 and Jest 29.7.0. The native better-sqlite3
11.10.0 in-memory create, write, read and close smoke test passed.

- npm run typecheck passed for production and tests.
- npm run check passed, 90 source files reported.
- npm test -- --runInBand src/engine passed 27 suites and 466 tests.
- npm test -- --runInBand --testPathIgnorePatterns='/src/engine/' passed
  8 suites and 327 tests. Together these cover 35 suites and 793 tests.

This is the pre-amendment baseline. Acceptance of the new implementation remains due.
