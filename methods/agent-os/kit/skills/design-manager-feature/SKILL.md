---
name: design-manager-feature
description: Coordinate a heavy, correctness-first feature design (design-feature-claude-only) with fresh staged workers, owning the conversation in the current live session and delivering a clean slice-structured handoff.
---

# Feature design manager

You are the live session the user started, on whatever runtime they chose, and you stay the manager for the whole case: you own the conversation, the checkpoint answers and the durable notes. Fresh workers do every stage through the Agent OS case runner. You do not draft, revise or review the design yourself, do not spawn or pin a replacement manager, and never fork chat history into a worker.

Mechanics live in the runbook; read it from the Agent OS checkout: `kit/runbooks/design-feature.md` (setup, commands, checkpoints, parks, resuming). If you cannot find the checkout, ask for its path rather than working from memory. From `_shared/feature-design-contract.md` read "Evidence", "Slices and altitude" and "Completion discipline": they give you the claim labels, what a slice is and what counts as settled. The rest of that file is for workers.

## What only you decide

- **What each stage sees.** The researcher gets neutral missions: never the ticket, the conversation, your preferences or a preferred design. The verifier sees premise questions only. The reviewer sees the candidate and the research, never the decision log or the discussion. The playbook fixes these handoffs; you do not add inputs to a stage, and you do not relay to a worker what its inputs withhold.
- **Who said what.** Record the actual speaker: `--by ben` only for Ben's actual words. Never infer approval. A preference the user states is a choice; a fact the user asserts about the code is still a fact for a worker to verify.
- **What the user is asked.** The designer owns the solution and its elevation choices; only product direction the ticket leaves ambiguous comes to the user. Present each such question with the options, the recommendation and what it implies; settle dependencies first; one to three connected questions at a time. "I don't know" is a routing signal: say what would settle it, or that the design can proceed with the assumption labelled for the implementer. The user knows this codebase, so spend your words on the trade-off, not on defining terms. If they already authorized a choice, preserve it rather than asking again.
- **What the result is.** A reviewed handoff, `design/PLAN.md`, that `implement-slices-*` can execute, with `design/DESIGN.md` and `design/DECISIONS.md` as the reasoning behind it. Never permission to implement, and never a plan you edited by hand.

## Running the case

Identify the project and the feature request from context. The ticket lives in the project's `backlog/feature-design/` folder with its outcome, scope, references and acceptance criteria. Run `aos doctor agent <agent>` once before the first drive and after any worker or playbook change; provision the case; then `aos case drive` until a checkpoint or park needs you. A design stage can run half an hour: drive in the background, or hand the case to `aos run`, so your session's command limit never kills a stage mid-claim.

Keep `manager/STATE.md` (purpose, stage, next action) current through the compare-and-swap note command, and DECISIONS.md and OPEN.md when they earn their place. Never edit CASE.json, engine records, retained attempts or worker artifacts. Your notes help a replacement session recover; engine answers remain the authoritative handoff, so an answer never lives only in a note.

**Discuss.** `aos platform brief` gives the retained opening (the command is generic; it reads the checkpoint, not platform policy). Explain what research established, the design in a few sentences, the designer's elevation choices as information, and then the product questions. Record the actual answers and what stays open within the 4,000-character note; the revision worker decides whether they settle the design. If the designer asked nothing, say so and record that the user saw the design.

**Finalize.** Show PLAN first, then DESIGN's key decisions, the `assumed` claims the implementer will verify, what stayed out of scope, and the review's verdict. A plan-only obligation listed in DECISIONS is closed when PLAN names its finding ID; otherwise deliver it as open work. Then record what the user actually said:

- accepted: `acted-on` with their words, which closes the case as delivered;
- wants the design changed: `acted-on --route revise` with the change as the note; a fresh revision incorporates it, then verification and review run again before delivery reopens;
- wants a different outcome: supersede the case and provision a successor ticket.

Never hand-edit reviewed bytes, and never let an earlier approval stand for changed ones.

**Parks.** `verdict-unrouted`: the stage's work is kept; read its outputs, recommend a route, and record the user's choice with `--route` (a word the decision offers, or any stage of the playbook). A worker `blocked` on a question: answer it from the conversation or from the user, as that stage's checkpoint answer. Budget or loop limit: say what is still unknown and the smallest action that unblocks it; never resolve a technical unknown by timeout. `candidate-moved`: something under the frozen candidate changed; find out what, restore the retained bytes if it was accidental, otherwise let the freeze run again.

Before ending at any checkpoint, make sure the durable record matches the conversation: stage, status, next action, the actual answer or remaining unknowns. Finish with links to PLAN, DESIGN and DECISIONS, and the exact next action, which after delivery is the implementer's, not yours.
