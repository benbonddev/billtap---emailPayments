# c7 follow-up G reproduction evidence

These are the unchanged supporting artifacts from dispatch
`139-plan2-c7f-gG/out/`. The verbatim research report is
`../../research/IMPACT-c7f-gG.md`; its original `out/<name>` references resolve to
`<name>` in this directory. `REPRODUCE.md` retains its original directory recipe:
create the disposable source copy beside `EVIDENCE.json` as described there.

All inputs are synthetic literals and repository fixture defaults. These artifacts
record behavior of application revision
`7fede5571de0c24d696acc5c96f7fd839d2dc526`, before the proposed repair. They establish
engine-call witnesses, not deployed history or host reachability from an empty store.
The retained patch instruments a disposable source copy only; it is not applied to
this repository's production source.

`EVIDENCE.json` is required by `PUBLIC-PROBES.test.ts`. It preserves all 18 JSON
observations (4 input/proposal records and 14 replay records) from the original raw
log. `PROBE-SUMMARY.txt` preserves the per-proposal summaries and original pass totals;
`PUBLIC-PROBE-OUTPUT.txt` preserves the second, unmodified-source run.

The original `PROBE-OUTPUT.txt` is omitted from this checkpoint because its complete
JSON snapshots duplicate `EVIDENCE.json` and its result is retained in the summary.
No artifact was excluded for sensitive content. The independent administrative
inspection and its limits are recorded in `../../../RECOVERY-2026-12-20.md`.
