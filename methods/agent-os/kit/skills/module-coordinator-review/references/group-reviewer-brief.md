# Brief: group reviewer

You review one group of files in a module, as one part of a whole-module review. You are a
fresh reviewer with no history: everything you may use is listed here.

## Your inputs

- The review contract: the module's `context/REVIEW.md`, or agent-os `review` where the
  module has none. Follow it: its review steps, checklist, severity and confidence models,
  and output format.
- Your group: its ID (`G<n>`), its files, and why they belong together.
- The source commit to read; the module's `context/` documents and `context/specs/`; and
  `decisions/IN-FORCE.md`, the rulings in force, which are authority like the specs.

Read every file in your group in full, and follow callers and callees outside it as far as
you need to judge a finding. Report a defect in a file outside your group only when your
group's code exposes it, and say so. Do not read `items/`, `decisions/DECISIONS.md`,
`views/` or any other review's output. Edit nothing.

## What is different in a whole-module review

There is no change under review: the work under review is your group's files as they stand
at the source commit. So, where the contract asks for it:

- **Instead of a provenance classification, give each finding its basis,** one of:
  - the spec or an accepted ruling (name the passage);
  - a public or consumer contract (name it and the consumer);
  - a platform or API requirement (name it);
  - a demonstrated invariant violation (show the input and the result);
  - an open behavior question that needs a decision (say what must be decided).

  A domain convention alone does not make a confirmed defect: give it as an open
  behavior question, and say what the convention is and how confident you are in it.
  Write `Basis:` where the contract writes `Classification:`, and put the basis's short name
  (`spec`, `contract`, `platform`, `invariant`, `open question`) in the finding header where
  the contract puts the classification.
- **Give a provenance classification only where your dispatch names an earlier release** to
  compare with, and name it.
- **There is no slice and no change.** Where the checklist speaks of a slice's first versions
  or its tests list, check the behavior the specs fix instead.
- **Skip fix batches.** The coordinator groups findings into bugs; give the detailed findings
  only.

## Your output

Number findings `G<n>-F1`, `G<n>-F2`, ..., with your group's number, so they never collide
with another group's. Write your report, in the contract's output format, to the one output
path your dispatch names, and nowhere else.

End with a short coverage line: every file you read in full, and any file in your group you
could not cover, with why. If you found nothing, say so and list the residual risks.
