# Minimal reviewer handoffs

These are caller instructions for every code, approach, design, and plan review
in the Astra and Luna fix workflows. They override inherited reviewer-payload
templates. The selected review skill owns the review method and output.

Render the message with [render_reviewer_message.py](render_reviewer_message.py)
and send its stdout unchanged as the native dispatch `message`. It reads JSON
from stdin: code accepts only `kind: code`, `skill`, and `files` with `path`/`why`;
design accepts only `kind: design`, `skill`, and `artifact`, with one optional
`ruling` carrying `excerpt`/`who`/`when`/`where`. Inline plan review accepts only
`kind: design-inline`, `skill`, `repository`, `assignment`, and `plan`; the last two
are nonempty multiline text. Code and inline requests accept no optional fields.
Paths are absolute. The selected review skill must support inline delegated input.
File reasons must be one brief sentence, at most 160 characters. Leave tests/docs out
unless they are the purpose of the change. Keep model/effort and all other metadata
outside that JSON. If Python is unavailable, reproduce the exact templates below
without additions.
A tests/docs-only candidate lists its changed test and doc files, since they are the
purpose of the change; never invent a changed source file or describe an unchanged file
as changed.

## Code review message

Send one skill-invocation line, then one physical line per changed implementation
file. Each file line contains its absolute path and one brief sentence explaining
why it changed. Omit tests and documentation unless they are the purpose of the
change; the list names what changed and does not limit what the reviewer reads.

```text
Use <absolute-review-SKILL.md>.
<absolute-source-file> — Prevent changing IDs from bypassing stream checks.
<absolute-source-file> — Preserve captured goal data during scheduling.
```

Include implementation additions, removals, and both paths of renames in the
same compact form. This is the complete code-review message. Do not append a diff
base, snapshot path, ruling, or any other line. Do not stretch a file line into a
paragraph or checklist.

## Approach, design, or plan review message

Send exactly one line naming the appropriate skill and the artifact:

```text
Use <absolute-review-SKILL.md> to review <absolute-design-or-approach-file>.
```

For file-based requests, this applies to the first foundation check, every routine
review, re-review, adversarial pass, closing confirmation, and final sign-off. The
artifact contains the actual proposal and repository location; do not create a separate review
brief or hide reviewer instructions in its prose or frontmatter.

## Inline plan review message

When the caller uses inline plans, send the following rendered message instead of
creating a plan file. `assignment` contains the original user request/findings and
applicable user clarifications with attribution; `plan` is the complete current
proposal. Preserve their text and line breaks, not a summary of either. The skill line
names the caller's plan reviewer: `plan-review-ultimate` by default, and
`fix-plan-review-red` for the fix-fully-direct workflows.

```text
Use <absolute-plan-reviewer-SKILL.md> to review this inline plan.

Repository: <absolute-repository-path>

Original assignment:
<original request/findings and applicable user clarifications>

Current plan:
<complete current proposal>
```

This is the complete message. Original findings are claims for the reviewer to
assess, not established facts. The current plan may state its mechanism, dependencies,
evidence and acceptance checks; it must not contain reviewer coaching or prior verdicts.
Fresh revisions use the same form. Inline payloads and returned reviews stay in
conversation state unless the caller explicitly requires persistence. They do not
require a plan file, review-cycle file, output path or design workspace. This form
does not change code-review messages or file-based callers.

## What stays with the caller

Set model, effort, and fresh context through native dispatch arguments. Keep
request IDs, stage receipts, source workflow paths, review contracts, allowed or
forbidden-read lists, output paths, schemas, budgets, digests, baselines, snapshot
paths, rulings, and prior results in the parent. None belongs in a code-review
message.

Beyond the selected template's fields, do not append a role description, read-only
reminder, focus areas, checklists,
test requirements, severity filters, evidence rules, output requirements, original
findings, previous verdicts, claimed coverage, confidence, or instructions for
running a diff. In particular, never append "inspect accessors, authority,
materialization, scheduling, callers, and test adequacy" or "report only material
findings with file/line evidence." The review skill decides what to inspect and
how to report it. Do not repackage this coaching as an answer contract or an
additional skill for the reviewer to read.

The parent retains the complete task inventory, baseline/candidate provenance,
and tests/docs. Use file paths in a reviewable repository or prepared checkout;
keep its candidate stable. Resolve ambiguous task attribution before claiming a
review covers that task. Do not add a narrative exempting dirty or pre-existing
code from scrutiny, and do not claim an unperformed comparison was reviewed.
The reviewer chooses its own diff and investigation from the named target.

Retain the reviewer's returned response verbatim in conversation state for an inline
workflow, or in the allocated parent-owned artifact for a file-based workflow.
Record model/effort, reviewed target/revision or digest, and routing status separately
from that raw response. The parent interprets the native verdict and owns retries,
transmission, persistence, and approval state; it does not prescribe a new reviewer
output format or promote missing/ambiguous results to clearance.
