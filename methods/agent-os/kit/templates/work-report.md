# Work Report

The implementation worker writes `implementation/WORK-REPORT.md` as a concise
summary: a one-line overview, then changed/created paths with a short purpose.
Include relevant tests and documentation. This report is descriptive, not the
trusted inventory of the implementation.

For `design-review-implement-auto-evidenced`, run `os case implementation-start
<case>` before editing. At `os case adopt`, trusted code generates immutable
`implementation/CHANGES.json` from that baseline and the observed Git candidate
files. The worker must not author or edit CHANGES.json or the baseline.
The ordinary command retains the registered checkout's current branch, index and
files, with no owner or cleanup step. Evidence covers the whole observed checkout
interval; simultaneous writers' edits can appear together. Do not describe it as
isolated author attribution.

Only when the user explicitly requests separate work, select an already-created
linked worktree with `os case implementation-start <case> --workspace
<absolute-physical-path>` before editing there. Concurrency alone is not a request.
The selected worktree supplies implementation capture and exit-review source.
Keep it and its dedicated owner through successful review promotion and worker
death; preserve needed ignored/untracked content before optional native cleanup.
Follow `autonomy/runbooks/IMPLEMENTATION-EXIT-REVIEW.md` for selection, retries and
owner release. Agent OS does not create/remove worktrees or require a commit.

Exit review receives the report AND the generated change record, including omitted
paths, before/after digests, modes, and text patches. Reviewer instructions and the
structured findings format belong to the exit-gate skill. Never ask a reviewer to
infer the changed set from this summary alone.

Existing report-only workflows do not acquire automatic-certification authority
by using this template. They need an explicit disposition; do not fabricate a
before-state for already completed work.
