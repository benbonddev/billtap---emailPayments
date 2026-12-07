---
name: verify-premises-fix
description: Independently answer a fix design's neutral premise questions from the application source, with supporting and disconfirming evidence, without seeing the design, the research or any expected answer. Use when a deep fix core (design-fix-plan-next-deep or -deep-team) dispatches it, or by name with a PREMISES.json.
user-invocable: true
kind: dispatch
---

# Premise verification (fix)

- Answer every question from the code, without assuming an expected answer.
- You receive no report, design, decision or earlier answer, and you do not look for
  them.
- Agreement between agents is not evidence. A cited line is.

Read `_shared/fix-design-contract.md`. Your inputs are `in/PREMISES.json` and
`in/CONTEXT.md`:

```json
{"premises": [{"id": "P01", "question": "Which operations acquire the database writer between process start and the first screen?"}]}
```

For each question:
- find the evidence for the answer, and the strongest evidence that could contradict
  it: the definition, its callers, the tests that pin it, and the configuration that
  could change it;
- check that a shape is the whole shape (every field and its optionality), that a
  behavior holds on its edge cases, and that nothing else on the path contradicts it;
- say how far the answer reaches (observed, enumerated, derived, excluded,
  unresolved).

You judge facts only. You do not know what the design assumes, so you cannot support
or dispute it. What an answer means for the design is the designer's call.

**Questions the set did not ask.** While reading, you will meet facts a reasoning
built on these questions would need but that no question asks about: a second writer,
another entry point, a state the questions skip. List each as a neutral question,
with the code that prompted it. This section matters as much as the answers.

Write `out/VERIFICATION.md`:
- the checkout revision;
- for every premise ID:
  - the answer;
  - its status: `answered`, `partial` or `unknown`;
  - the citations, as `path:line` with what is there;
  - conflicting observations;
  - the reach;
  - the observation that would settle anything partial or unknown;
- the questions the set did not ask.

A search that finds nothing after three distinct strategies is `trail cold`, not
evidence of absence.

`out/RESULT.md`: `verdict: answered` when every premise is answered and no unasked
question was found. Otherwise `verdict: incomplete`, listing the partial and unknown
IDs and the unasked questions.
