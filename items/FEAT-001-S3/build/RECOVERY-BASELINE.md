# Recovery baseline, 2026-12-07

- Item input commit: `9972aa50f18d9ff8b7233fccf9e0f58e000cbf07`.
- Production source: identical to `7fede5571de0c24d696acc5c96f7fd839d2dc526`, the e1 source after fix Slices 1/2.
- Runtime: Node v24.22.3, npm 11.19.1. `npm ci` completed. The better-sqlite3 in-memory native-binding smoke check passed.
- `npm run typecheck`: passed both production and test TypeScript configurations.
- `npm test -- --runInBand`: passed 35 suites and 793 tests; no snapshots; 96.964 seconds.
- `npm run check`: passed, 87 source files.

These are baseline checks of the recovered implementation. They do not clear the two open design defects or the pending S3 gates.
