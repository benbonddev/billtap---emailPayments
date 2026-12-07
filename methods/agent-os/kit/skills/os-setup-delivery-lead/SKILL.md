---
name: os-setup-delivery-lead
description: Set up one delivery lead for a board, an area or a small project — its folder, config, decision record, agent file, and its entry in AREA.yaml. Use for "set up a delivery lead for …". Never grants itself delegation, raises a budget, enables an agent, or installs a schedule.
user-invocable: true
---

# OS Setup: Delivery Lead

Follow `_shared/setup-pattern.md` with `kit/templates/setup/delivery-lead/DEFINITION.yaml`:
understand, discover, ask only what is missing and required, create from the template by
delegating to the verb that owns the work, make it known and report.

## Particular to this one

- For a board using VIEW.yaml, include the
  [board standard](../../standards/board-standard.md) and the area's lead guide in
  its reading path/handover. Progress is recorded once in its selected authority;
  available Spaces presentations are refreshed through the supported publisher.
  Describe pending mobile publication accurately; this adds no execution authority.

- Delegation starts empty. Ben-requested board actions use the existing instruction path; ordinary reports use the checkpoint writer. Unrequested changes follow existing authority rules. This does not make notes or status answers approval-gated.
- `DECISIONS.md` is engine-written application history; read it when present, never require it populated or hand-edit it. Attributed conversational decisions go through `aos lead log` into LOG.md; enduring scoped preferences go in STANDING.md.
- A handoff-only lead may have `agents: {}`. Do not demand worker selection or imply activation. For sustained board stewardship, use the existing continuity templates as notes become useful; absence is not a setup failure.
- For VIEW boards, follow the canonical `kit/skills/lead/references/board-operations.md`; `os-setup-board` coordinates complete board/lead/Spaces setup.
- Include the resolved startup/resume prompt from
  [lead registration](../_shared/lead-registration.md) in the handover, with this lead's
  ID and canonical backend. Explain its inbox, expected updates and manual contact
  fallback. Setup registers the configured role; the actual lead session supplies its
  own contact and availability at activation. Do not claim a live session exists.
  For an existing Spaces board, include the registration protocol's publish-or-record-
  pending step so the new check-in reaches the board's session button through its
  designated publisher. Local-only leads need no publication.

## Boundaries

Everything under `never` in the definition is refused by name. Re-running is safe.
