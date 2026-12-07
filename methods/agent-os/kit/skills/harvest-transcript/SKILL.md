---
name: harvest-transcript
description: Extraction-and-routing for meeting transcripts and conversation notes — turns what people SAID into pack knowledge (with spoken-by provenance), board chips, and strategy signals that dispatch night research. Use when the user pastes or drops a transcript, meeting notes, a Slack/Teams thread, or says "harvest this conversation / I talked to <person> about <tech>", and as the night sweep over inbox/transcripts/. Do NOT use for code/org harvesting (harvest) or ticket work. Meetings are where decisions get spoken weeks before they're written — the richest vein in the system.
user-invocable: true
---

# Harvest Transcript — conversations become knowledge

## Config on first run
Read `config.json` in this skill's folder. Missing → ask once and create it:
`transcript_retention: keep|delete-after-processing` (org-policy question — at a
healthcare company, confirm before keeping raw transcripts locally),
`synced_briefing_path`, `default_meeting_context`. Thereafter, read and skip.

## Input
A pasted transcript, a file path, or sweep mode over `inbox/transcripts/*`.
Required metadata (ask if absent): date, participants (name + role), meeting context.

## Extraction — knowledge atoms, four routes
Walk the transcript once, extracting atoms. **Re-author, never copy** — packs get the
distilled fact in your words; raw transcript text never lands in a pack.

1. **Technical facts** ("proxies deploy through the ADO pipeline") → the owning pack's
   relevant section, as `candidate` with provenance `spoken-by: <name>, <date>,
   <meeting>`. Authority scales with the speaker (principal ≈ strong candidate; peer
   speculation ≈ weak) but **nothing spoken becomes VERIFIED without doc or code
   confirmation** — people misremember their own systems; add a TODO[VALIDATION].
2. **People & process facts** (who owns, who approves, how intake works) → the pack's
   §3 process section, same provenance rules.
3. **Work items & commitments** ("can you look into the KeyVault expiry thing") →
   chips on the owning board via steward conventions, tagged with source.
4. **Strategy signals** ("we're considering vendor X", "might deprecate Y") →
   `inbox/signals/<slug>.md`: the signal, source, why it matters, and a drafted
   research mission the night shift can pick up — so you walk into the follow-up
   meeting already briefed.

**Conflicts:** anything contradicting existing pack content → flagged CONFLICT with
both sides cited (spoken vs written), never overwritten. Drift-is-reported applies to
human speech exactly like live systems (D10).

## Output — routing report (every run, no exceptions)
```markdown
---
phase: harvest-transcript
status: complete
source: <meeting, date>
counts: {pack_facts: n, process: n, chips: n, signals: n, conflicts: n}
---
## Routed        [atom → destination → provenance line]
## Conflicts     [both sides, flagged for validation]
## Signals & Research Queued
## Needs You     [ambiguous atoms; who-said-what unclear; policy questions]
## Retention     [kept at <path> | deleted per config]
```
The report exists so you can audit the skill's routing judgment until it earns trust.

## Rules
Redaction absolute: no PHI, patient references, credentials, or personnel-sensitive
content ever routes anywhere — skip and note the skip. One transcript per pass;
sweep mode processes serially with one combined report. Never invent atoms the
transcript doesn't support — thin meetings produce thin reports, honestly.

## Entry traps
- Transcript mentions ticket work mid-harvest → chip it and KEEP HARVESTING (the
  two-loops rule; switching mid-session is the burn).
- Speaker attribution unclear on a load-bearing fact → route to Needs You, don't guess
  the authority tier.

<!-- version: 0.1 · target: personal · model-stamp: fable-5 · last_verified: 2026-07-21 -->
