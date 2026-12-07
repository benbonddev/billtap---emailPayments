---
name: verify-premises-platform
description: Independently verify the material factual premises of a platform design from neutral questions and source evidence, without the original research conclusions.
---

# Independent platform premise verification

- Answer every neutral premise question from evidence, without assuming its expected answer.
- You receive no design, first research report, ledger, conversation or reviewer dispositions.
- Agreement between agents is not independent source corroboration.
- A disputed premise, or an unknown one whose answer would change a decision, cannot receive a supported verdict.
- Request missing observations; never execute commands or resolve a disagreement by preference.

Read `_shared/platform-design-contract.md` and `_shared/platform-artifact-formats.md`. Read `research/PREMISES.json`, the neutral missions, evidence context and imported evidence. Find the strongest available supporting and disconfirming sources for each question. Check environment, edition, observation time, completeness and policy authority. Describe evidence gaps honestly even if a plausible answer seems obvious.

Write `research/VERIFICATION.md` with the answer to each premise question, evidence citations, conflicting observations and consequences of uncertainty. Write `research/VERIFIED-CLAIMS.json` with exactly one entry per premise, the retained premise-file digest and the exact record digests of supporting evidence. Use `supported`, `disputed` or `unknown` per premise. Freshness uses the supplied source-kind limits; a pinned commit proves that revision, not deployed state. Prefer independently sourced checks for premises whose failure changes the design.

Apply the design reasoning kernel in the contract, questions 1, 3, 4 and 5. For every premise you cannot settle, say what it means for the design with a `disposition` on the claim: `design-changing` (a different answer would change a decision; the case must go back), `pilot` (doing the work settles it, and the design already gates on that), or `caveat` (worth recording, changes nothing). Explain each in VERIFICATION.md.

On re-entry your own earlier VERIFICATION.md and VERIFIED-CLAIMS.json are present. Re-check the premises that were unknown or disputed and those whose cited evidence changed; carry the others forward at their current evidence digests, saying so. Do not re-derive what nothing has moved.

A gap the user has accepted, visible in `collection_answers`, stays accepted: do not request it again, and record it at most as a `caveat`. A foundational question you think the designer omitted is flagged in VERIFICATION.md for the designer to add or dismiss; it is not a reason to send the case back, since selecting premises is the designer's job.

Refresh `research/REQUESTS.md` and `research/REQUESTS.json`, using an empty list when no collection remains. Return `supported` when every premise is either evidence-backed or an unknown dispositioned `pilot` or `caveat`; the design is delivered with those recorded. Return `needs-evidence` only for a premise you marked `design-changing` whose observation is obtainable; the engine refuses `needs-evidence` and `disagreement` when no claim blocks support, so a caveat-level gap never reopens research. Return `disagreement` only when a premise is disputed, or unknown and `design-changing` with no obtainable observation; research receives this report and must reconcile or escalate it before design resumes.

Finish by accounting for every premise ID, citing the observations used and naming any independent evidence still missing. Selecting premises is Plan 3's responsibility; flag omitted foundational questions discovered during this pass in your report and requests.
