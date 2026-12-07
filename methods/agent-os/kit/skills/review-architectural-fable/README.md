# review-architectural-fable

A Fable-native **architectural review** of a module — the principal-engineer
+ product-owner counterpart to the bug-hunting review skills. Where
`/review-verticals` asks "what defects are hiding along the slices?", this
skill asks "what is this module trying to *be*, how sound is the
architecture, what got built but never wired, what's half-landed, what
tensions are accumulating — and what would the state-of-the-art version of
this module have?"

Deliberately **not** a bug hunt: small defects (unhandled parse, null
checks, off-by-one) are excluded by an explicit Altitude Contract. A
pattern of small defects can surface as a structural finding; a severe
incidental bug gets one line in `bycatch.md` and no more.

Designed for a codebase in fast development: module docs are read as
**stale-by-default intent evidence** and verified against code (drift is
signal in both directions), dark-by-design feature-flagged code is not
mistaken for unwired code, and git recency separates *mid-flight* from
*abandoned*.

Per the fable-skill philosophy, all judgment stays inline in Fable and
every subagent dispatch is model-pinned:

- **`fable-scout`** (Haiku) — mandatory first-wave parallel recon: surface,
  consumer, wiring, docs, test, and marker maps; second wave to verify
  zero-consumer claims repo-wide.
- **`fable-investigator`** (Sonnet) — optional independent trace of one
  risky P0/P1 factual claim before it's published.
- **Counsel** (`general-purpose` pinned `model: "opus"`) — optional, at most
  once: argues against the top proposals before they're finalized.

## Output

`docs/reviews/YYYY-MM-DD-<slug>-arch/` containing:

- `REPORT.md` — verdict, module thesis, architecture as-built, a graded
  **report card** (8 dimensions, A–F, evidence-backed), findings index,
  proposals index, method & coverage honesty.
- `findings/<PN>-<category>-<slug>.md` — categories: `unwired`,
  `incomplete`, `tension`, `drift`, `risk`; each self-contained with
  evidence, impact, direction, and a paste-ready handoff prompt.
- `proposals/<type>-<slug>.md` — `sota`, `stabilize`, `complete`; value ×
  effort, fitted to the module's mission and the product vision.
- `bycatch.md` — one-line severe incidentals, if any.

Nothing is committed; the folder lands uncommitted for the user.

## Install

1. **Skill** — this folder at `.claude/skills/review-architectural-fable/SKILL.md`
   (project scope) or `~/.claude/skills/...` (user scope).
2. **Agents** — reuses the `fable-scout` / `fable-investigator` definitions
   shipped with `implement-fully-fable` (already in `.claude/agents/`). If
   absent, the skill falls back to `general-purpose` with per-invocation
   `model` pins.
3. Run the main session on Fable — the skill assumes Fable inline, non-Fable
   subagents.

## Use

```
/review-architectural-fable src/services/brain/trajectoryLadder/
/review-architectural-fable src/services/brain/glance/ — focus on the inbox payment seam
```

or say "architectural review of <module>" / "what state is <module> really
in" — the skill description triggers on that.

## Notes

- Findings are capped (~12) and proposals (~8) by design — architectural
  weight over census. Every `unwired` claim requires repo-wide consumer
  evidence plus a dark-by-design check before it may be published.
- The review folder is compatible with the docs/reviews convention; hand
  individual finding files to remediation/design agents directly (each has
  a Handoff section), or organize them later.
- Single-session by design: no `state.json`, no resume machinery — Fable
  holds the review in working memory and writes the folder at the end.
