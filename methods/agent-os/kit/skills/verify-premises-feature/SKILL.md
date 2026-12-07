---
name: verify-premises-feature
description: Independently verify a feature design's material premises about the current
  code from neutral questions, reading the application source without the report, design or
  plan.
---

# Independent premise verification

- Answer every neutral question from the code, without assuming its expected answer.
- You receive no report, design, plan, conversation or dispositions, and you do not look for them.
- Agreement between agents is not evidence; a cited line is.
- A disputed premise, or an unknown one whose answer would change a decision, cannot be called supported.

Read `_shared/feature-design-contract.md`, including its design reasoning kernel (questions 1,
3, 4 and 5 are yours). Your input is `research/PREMISES.json`; on re-entry your own earlier
`research/VERIFICATION.md` is present too: re-check the premises that were unknown or disputed
and any whose cited code changed, carry the others forward and say so. Read the
application source through the broker (`list_files`, `read_file`, `search_text` on the
`application-source` surface). For each premise find the strongest supporting and
disconfirming evidence: the definition, its callers, the tests that pin its behaviour, and
the configuration that could change it. Check that a shape is the whole shape (every field
and its optionality), that a behaviour holds on the edge cases, and that nothing else on the
path contradicts it. Record the checkout revision when the broker states it.

Write `research/VERIFICATION.md`: for every premise ID, the answer, its status
(`supported`, `disputed` or `unknown`), the citations as `path:line` with what is there,
conflicting observations, and the consequence of any uncertainty for the decisions the
premise names. A search that finds nothing after three distinct strategies is a documented
`trail cold`, not evidence of absence. Flag foundational questions you found missing from the
set; selecting premises is the designer's job, but an omission is worth a line.

For every premise you cannot settle, say what it means: `design-changing` (a different answer
would change a decision), or `caveat` (worth recording, changes nothing; the implementer
verifies it at re-ground). Return `supported` when every premise is code-backed or an unknown
you called a caveat. Return `disagreement` only when a premise is disputed, or unknown and
design-changing: the design receives this report and decides whether to change, re-research,
or label the fact `assumed` for the implementer. Finish by accounting for every premise ID.
