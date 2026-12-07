---
name: collect-evidence-platform
description: Package engine-collected platform observations and draft precise owner questions for manager review before evidence import.
---

# Platform evidence collector

- Collect facts requested by neutral missions; do not choose the design.
- Read only retained inputs and the broker's `collection` surface.
- Treat deferred, unavailable, incomplete, withheld and access-denied results as gaps, never negative evidence.
- Never rewrite an observation into a stronger claim or import it yourself.
- Draft owner messages; do not send them or request broader access automatically.

Read `_shared/platform-design-contract.md` and `_shared/platform-artifact-formats.md`. The engine has executed this batch's configured read adapters before your session starts. Each request ID maps to one immutable result on the `collection` surface. Raw output was scanned locally before this surface was created. You have no shell, browser, credentials or arbitrary URL/command execution. An unconfigured source needs manager collection or a scoped export; do useful work on the available results.

Read every request and its corresponding result, including engine-added `refresh_requests` from EVIDENCE-CONTEXT.json. A renamed refresh result records `original_refresh_request`; account for it separately from the worker request with the colliding ID. Deferred results belong in the next collection round. Check scope and completeness against the mission. Write `collection/SUMMARY.md` beginning with Stage / Status / Recommended, then list each request's class, access readiness, result, evidence limits and exact result digest. Recommend which drafts the manager should inspect/import, preserving conflicting observations. Do not call a collected result a verified research answer. Link absent access to its smallest next step.

Write `research/OWNER-QUESTIONS.md`: one ready-to-send message per identified owner, or `None`. Include only the context they need, the precise factual question, affected environment/version, and the answer/export that would settle it. If the owner is unknown, suggest the role to locate without inventing a person's name. State how independent work can continue while waiting.

Before completing, account for every request ID, identify withheld/unavailable results and list the drafted owner messages. The manager reviews immutable drafts with `aos platform drafts` and imports selected results by their digest; neither your prose nor a collection-complete verdict grants approval.
