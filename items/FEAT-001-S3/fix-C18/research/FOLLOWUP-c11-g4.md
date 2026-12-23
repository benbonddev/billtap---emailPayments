# Follow-up missions

- Establish every producer of `EngineState.reportedFailures` in the repository and the governing text, its retention rule, and the engine's results with entries present, absent, and older than any retention the text states.
- Establish which component closes, supersedes or re-evaluates a card and a stored decision after later notices, in `src/store/`, `context/CONTRACTS.md` and the governing design references.
- Establish how a `DecisionProposal` becomes a stored `Decision` record: the source of `rulesVersion`, calendar `version`, deadlines, decision ID and content digest.
- Establish how provisional `@<proposal>:<local>` IDs map to stored record IDs, and every reader whose result depends on the order of those IDs.
