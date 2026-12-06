verdict: complete
- M07, M08 and M09 are answered against their type contracts.
- One sub-question is unresolved in the code and recorded as such. M08: nothing in `src/` produces or retires `reportedFailures`.
- Every other request for further work is in FOLLOWUP below.
- Isolation was procedural, not enforced. One early `grep -rn` over the `-src` checkout root printed three lines from `items/FEAT-001-S3/build/` files, which sit outside the roots in CONTEXT.md. I did not open those files and I do not rely on them. Every finding comes from `src/`, `context/`, the design copies, and runs in `/tmp`.

(Coordinator note under D-010: the worker's Write was refused; this RESULT is its text transcribed verbatim. "FOLLOWUP below" is `research/FOLLOWUP-v1-g3.md`.)
