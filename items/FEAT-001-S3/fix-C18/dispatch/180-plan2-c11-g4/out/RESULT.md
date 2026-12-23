verdict: complete

M13, M14, M15 and M16 are answered in `REPORT.md`, each with its reach, coverage line and limits. None is partial or cold. Source: `baa5d7c9a2d40520cb320217923307745d285579`.

- M13 (observed, one bill and chosen dates): the final state depends on arrival order. The dependence starts at whether a payment attempt is stored at all.
- M14: stored version-2 inputs carry no rules version or calendar version. In one demonstrated case the same inputs replay to a different decision at HEAD, with no signal.
- M15: the resolved owner is computed from an earlier state than the facts, and the decision context holds the caller's record objects.
- M16: 308 tests listed. No permitted text read describes the provisional-opening extension in `correctionWatchEnd`.

Checks, in a disposable copy under `/tmp`: `npx jest` 1128 of 1128 passed, `npm run typecheck` passed, probes passed. `npm run check` was not run.

Isolation: one `git ls-files` command printed, in error messages, names of tracked files under `items/FEAT-001-S3/fix-C18/`; no content was read. The read of `AGENTS.md` ran past the Workers section.

Further work requested (also in `FOLLOWUP.md`):

Establish every producer of `EngineState.reportedFailures` in the repository and the governing text, its retention rule, and the engine's results with entries present, absent, and older than any retention the text states.

Establish which component closes, supersedes or re-evaluates a card and a stored decision after later notices, in `src/store/`, `context/CONTRACTS.md` and the governing design references.

Establish how a `DecisionProposal` becomes a stored `Decision` record: the source of `rulesVersion`, calendar `version`, deadlines, decision ID and content digest.

Establish how provisional `@<proposal>:<local>` IDs map to stored record IDs, and every reader whose result depends on the order of those IDs.
