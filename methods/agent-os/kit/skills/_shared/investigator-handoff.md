# Investigator handoff

Caller instructions for the investigation a fix workflow dispatches before closing a
reviewer-raised finding (the original findings included) without correcting it. The
investigator is a helper: it reports, and the caller decides.

Send one fresh investigator per raise with exactly this message. Copy the finding and
the assignment verbatim from the caller's finding register; never summarize either.

```text
Use <absolute path to kit investigate/SKILL.md>.

Finding (as raised by <reviewer>, cycle <n>), verbatim:
<finding>

Question: Is this finding true of the current candidate? Derive the item under repair
and its required behavior from the assignment below and its governing contracts, not
from the current patch, and say which of the item's required behavior would remain
incorrect if the finding were left unresolved, citing the requirement and the
execution path, or that none would. Origin (pre-existing, not worsened) decides
neither.

Assignment (verbatim):
<original assignment and attributable authorizations>

Candidate: <repository> at <revision or digest>
```

For a finding raised by a plan review, the thing under judgment is the proposed
behavior, not today's code. Replace the first sentence of the question with "Is this
finding true of the behavior the plan below proposes, judged against repository
evidence?", and add this block after the candidate line, with the complete current plan
verbatim:

```text
Plan (revision <digest>), verbatim:
<complete current plan>
```

This is the complete message. Do not add an origin question, a backlog pointer, the
caller's disposition or confidence, an earlier investigation's result, or focus areas.

On a reassessment of the same raise, which is allowed only to settle conflicting
evidence, add one block at the end of the message:

```text
Counterevidence for reassessment (an observation with its anchor, not a conclusion):
<observation>
```

Set model, effort and fresh context through the dispatch arguments. Keep the raw report
verbatim in conversation state; the caller's finding register refers to it by ID.
