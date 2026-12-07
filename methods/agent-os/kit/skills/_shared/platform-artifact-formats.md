# Structured platform handoffs

Use these exact JSON shapes alongside readable Markdown. The engine validates them before promoting outputs. IDs remain stable across rounds. Empty collection work is `{"schema":"platform-requests-v1","requests":[]}`, never an omitted or stale file.

## Collection requests

`research/REQUESTS.json`:

```json
{
  "schema": "platform-requests-v1",
  "requests": [{
    "id": "R01",
    "missions": ["M01"],
    "class": "cli-read",
    "source_id": "pilot-settings",
    "question": "Which merge checks are currently required for the pilot repository?",
    "scope": "org/pilot",
    "completeness": "All applicable organization and repository rules, including inherited rules",
    "access": "unknown",
    "owner": "repository administration owner",
    "answer_format": "A dated read-only settings export with inherited rules identified"
  }]
}
```

Classes: `vendor-doc`, `repo-read`, `cli-read`, `export`, `ask-owner`. Access: `ready`, `unknown`, `missing`; method and access are different dimensions. At most 20 requests per batch. Use a `source_id` from supplied EVIDENCE-CONTEXT.json, or a configured `source:ID` in the live catalog with its prefix removed, only when its class and scope are established to match exactly. Otherwise omit it and describe the missing source in Markdown. Pack, repository and dynamic GitHub/documentation catalog entries are live read sources, not collector source IDs. No executable command, arbitrary URL, credentials or filesystem path belongs in this JSON. Human-readable REQUESTS.md may explain read-only intent and fallback, but is never executed. Owner is optional; do not invent a person's identity.

## Material premises

Plan 3 writes `research/PREMISES.json`:

```json
{
  "schema": "platform-premises-v1",
  "premises": [{
    "id": "P01",
    "question": "Which identity mechanisms does this tenant and edition support for the integration?",
    "decisions": ["D01"],
    "reopen_when": "Tenant edition, identity configuration, or applicable organization policy changes"
  }]
}
```

Select all facts whose failure materially changes the design, including enabling access, platform limits and organizational policy. A fact the design deliberately leaves to an explicit pilot is not a premise; the pilot's preconditions are. Selection follows consequence, not a fixed count. Questions must be neutral and standalone: no suggested answer, recommendation, design prose, citations to the first report or persuasive rationale. Decision IDs provide traceability without exposing decision content. The question set must be nonempty for a platform design.

Each premise’s `decisions` is a nonempty list of unique stable identifier strings
(letters/digits followed by letters/digits, `.`, `_` or `-`, at most 80 characters).
Use IDs from the current decisions artifact. The engine validates ID syntax and
uniqueness; the author maintains the references in the current design/decision artifacts,
without requiring a rigid Markdown heading format.

## Independent verification

The verifier writes `research/VERIFIED-CLAIMS.json`:

```json
{
  "schema": "platform-verified-claims-v1",
  "premises_digest": "sha256:<exact digest of supplied research/PREMISES.json>",
  "claims": [{
    "id": "P01",
    "status": "supported",
    "evidence": [{"path": "research/evidence/<record>.json", "digest": "sha256:<exact supplied record digest>"}]
  }]
}
```

Each premise appears exactly once. Status is `supported`, `disputed` or `unknown`; supported requires at least one imported evidence record. An `unknown` claim carries `"disposition"`: `design-changing`, `pilot` or `caveat`. A `supported` verdict may contain unknown claims dispositioned `pilot` or `caveat`; a disputed claim, or an unknown one that is design-changing or undispositioned, blocks it. `needs-evidence` and `disagreement` need at least one blocking claim; with none, the verdict is refused as inconsistent with the claims. Cite the current relevant observation; earlier superseded exports can remain in the corpus without becoming active premises. Explain selection and contradictions in VERIFICATION.md. The engine checks exact digests and freshness again before review and when delivery opens.

## Human-facing and reusable outputs

DISCUSSION.md and HANDOVER.md start with **Stage / Status / Recommended**, then what was learned, the next one to three choices, material contradictions, and what happens if the user does not know. Keep this opening readable on a phone; put detailed rationale below it. Do not maintain a competing BRIEF.md. Handover also maps decision IDs to premise/evidence IDs, validity limits, reopening observations, and the next executor's permissions. It grants no implementation approval.

GLOSSARY.md is regenerated from the current design and applicable decisions. It contains the terms actually used, plain explanations and any organization-specific meaning/source, rather than accumulating historical entries. User-defined meanings that constrain the design also belong in DECISIONS so they survive regeneration. Entries are proposals for the project's pack/knowledge glossary; a case-local glossary does not automatically become shared truth.

PACK-UPDATES.md contains proposed pack changes only: pack path/claim, existing statement, proposed correction or glossary entry, source evidence, scope/version, observation time and the suggested owner. State `None` when no update is warranted. Never edit packs directly or treat an unaccepted proposal as established pack knowledge.
