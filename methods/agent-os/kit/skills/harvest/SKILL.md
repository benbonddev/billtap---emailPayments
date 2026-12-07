---
name: harvest
description: Deliberate knowledge-acquisition loop that trains a technology pack from org sources — gh org-wide code search, PR review-comment mining, principal-engineer docs, wikis — producing candidate patterns with provenance and grinding the pack's TODO ledger. Use for "build/refresh the <tech> pack", "find how we do X in the org", pre-assignment preparation, scheduled gardening sweeps, and night-shift knowledge work. NEVER interleave with ticket execution — harvest is its own session with its own deliverable (pack content). Do NOT use to answer a single question mid-ticket (that's the ticket-pipeline's research phase) or to write plans.
user-invocable: true
---

# Harvest — turn org reality into pack knowledge

Input: a pack name (+ optional focus: "patterns", "process", "anti-patterns", a specific
TODO id, or "grind" for the ledger). Load the pack first; its Harvest Starters section
lists the queries and repos to begin from. Output is ALWAYS pack content — never a plan,
never ticket work.

## Veins, in yield order

1. **Org code search** (`gh search code`, `gh api`) — the technology's fingerprints
   across the org: workflow files, config blocks, module usage. Identify the canonical
   repos and the reusable workflows/actions/modules everyone consumes. Extract candidate
   patterns: the shape, the conventions, 2–3 exemplar paths.
2. **PR review comments** — the anti-pattern goldmine. Pull review threads on the
   canonical repos (`gh pr list` + review APIs); mine what reviewers repeatedly flag.
   "We don't do X here" lives HERE, nowhere else. Each becomes an anti-pattern entry
   with the PR link as provenance.
3. **Principal/architecture docs + wiki (Confluence/OneNote exports)** — ingest as
   `candidate` with `source: doc, freshness: UNKNOWN`; tribal notes are where stale
   patterns hide, so these get TODO[VALIDATION] against code/live state.
4. **Live read-only state** (only where access exists and policy allows) — inventory
   facts: environments, orgs/projects, versions. Volatile items are recorded as FETCH
   PROCEDURES in the pack's volatile section, never as values.
5. **Vendor docs** — last, and only to frame what the org deviates FROM. The pack
   stores the delta, not the manual.

## Rules

- **Everything lands as `candidate`** with provenance (repo+path+PR / doc / command) and
  a `last_verified` stamp. Candidates promote to approved only via an authoritative
  source or the human. Never silently promote.
- **Authority labels** on every source per CANON; conflicts recorded as CONFLICTING with
  both sides cited — never resolved by vibes.
- **People & process are harvest targets:** owners in CODEOWNERS/PR approvers, intake
  paths in ticket text and wikis, approver names in change records. Fill the pack's
  process section; unknowns become TODO[HUMAN] with the best guess of who to ask.
- **Grind mode:** walk the pack's TODO ledger oldest-first; resolve [DISCOVERY] and
  [RESEARCH] items; requeue [ACCESS]/[HUMAN] with anything learned attached.
- **Redaction:** no secrets, tokens, PHI, or credential material ever lands in a pack —
  reference where a thing lives, never its value (GUARDRAILS data posture).
- **Session hygiene:** read-only against all systems; writes only to the pack (and its
  TODO ledger); one pack per session; end with a harvest report.

## Output contract (end of every session)

```markdown
---
pack: <name>
status: completed | partial
---
## Harvested        [entries added: pattern/anti-pattern/process/inventory — with provenance]
## Promoted / Still Candidate
## Conflicts & Drift [desired vs live, doc vs code — cited both sides]
## TODO Ledger Delta [resolved / added / requeued, by type]
## Next Best Harvest [the single highest-yield next session]
```

## Entry traps

- No pack named and >1 stale pack → ask which; don't sweep everything in one session.
- A juicy defect or ticket idea surfaces mid-harvest → record it as a board chip and
  KEEP HARVESTING; switching loops mid-session is the burn this skill exists to prevent.
- Wiki/doc content that contradicts code → that's a finding (CONFLICTING), not a reason
  to stop; capture both, flag for validation.
