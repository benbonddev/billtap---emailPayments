# implement-slices-fable

A Fable-optimized rewrite of `/implement-slices` for slice-structured plans.
The Opus-era version exported plan validation (`/validate-plan`), plan
reconciliation (`/reconcile-plan`), and rebaselines to fresh subagents to
protect the main agent's context. Fable doesn't need that protection — and
under a Fable main session those unpinned `general-purpose` dispatches
would *inherit Fable* and burn Fable tokens on every gate. This version
inlines the judgment work and pins every remaining delegation to the
cheapest model that does the job at full quality:

| Role | Agent | Model |
|---|---|---|
| Per-slice review gate — runs `/review-with-risk` (mandatory, blind) | `general-purpose` (needs the `Skill` tool) | Opus via explicit `model` param |
| Terminal sign-off review — runs `/review-deep-inline` (mandatory, blind) | `general-purpose` (needs the `Skill` tool) | Opus via explicit `model` param |
| Single-finding trace when a finding is risky/inconclusive (optional) | `fable-investigator` | Sonnet |
| Mechanical recon fan-out during grounding (optional) | `fable-scout` | Haiku |
| Architect / product consults when genuinely tagged | `architect` / `product-owner` | Opus via explicit `model` param |

Fable itself spends tokens only on the through-line: grounding judgment,
implementation of every slice, the contract ledger, the deviation log,
finding triage, and rebaselines.

Everything that made `/implement-slices` safe is kept unchanged: the slice
DAG and dependency order, review scope bound to the files each slice
updated (reviews never see unrelated tree state), the contract ledger + deviation log as
cross-slice truth, impact triage / rebaseline governance, backlog tickets
to `docs/00_backlog_agent/`, fail-stop semantics, and default Git denial with
task-scoped integration only after the review gates and a direct interactive grant.
Added from the Fable family: the
launchpad-not-leash contract with the Upgrade/Shortcut deviation tests and
the moonshot clause (moonshot slices become keystone → two review cycles).

## Skill routing

- Slice-structured plan, Fable main agent → **`/implement-slices-fable`**
- Slice plan with `ui`/`audit` slices proven on device → `/implement-slices-fable-walk`
- Flat (non-slice) plan, Fable main agent → `/implement-fully-fable`
- Slice plan, Opus main agent → `/implement-slices`
- Plan too large/loose for one context → `/implement-slices-parallel`
  (note: its slice-implementer subagents are unpinned, so under a Fable
  session they inherit Fable — fine if intended, expensive if not)

## Install

1. **Skill** — this folder at `.claude/skills/implement-slices-fable/SKILL.md`
   (project scope) or `~/.claude/skills/...` (user scope).
2. **Agents** — reuses `fable-scout` and `fable-investigator` from
   `implement-fully-fable`, already installed in this repo at
   `.claude/agents/`. If absent, the skill falls back to
   `general-purpose` subagents with an explicit per-invocation `model`
   parameter — the pin survives the fallback. Reviews deliberately do
   **not** use `fable-reviewer`: they dispatch `general-purpose` on Opus
   so the reviewer has the `Skill` tool, and the review skill — not this
   skill — owns the method.
3. **Review skills** — `/review-with-risk` (ships with the repo) and
   `/review-deep-inline` at `.claude/commands/review-deep-inline.md`, the
   file-free variant of `/review-deep` that returns its review to the
   caller instead of writing tickets to `docs/backlog/`.
4. Run the main session on Fable. The subagents are deliberately *not* Fable.

## Use

```
/implement-slices-fable <path to slice plan, or paste it>
```

or hand Claude a slice-structured plan on a Fable session and say
"implement slices fable".

## Notes

- The companion skills `/validate-plan` and `/reconcile-plan` are **not
  required** — their jobs run inline. `/investigate` is replaced by the
  `fable-investigator` rubric. `/review-with-risk` and
  `/review-deep-inline`, by contrast, **are required** — they are the
  review method, invoked by the reviewer itself.
- **One dispatch contract, slice and terminal alike** (SKILL.md, "The
  Review Dispatch Contract"): call the skill, list the updated files with
  **one line each** on what was done or why, bound the scope. That is the
  entire payload. No decisions taken, no plan, no contract ledger, no
  deviation log, no ship criteria, no rationale, and nothing about how to
  review. Test files and doc updates are excluded from the list unless
  they are the point of the slice. What Fable withholds is what the gate
  is worth.
- **Reviewers report; Fable disposes.** Both gates return findings with
  severity, verdict, origin, confidence, and evidence — and nothing about
  what should happen next. Fixing, ticketing, and dismissing are Fable's
  calls, made with the plan and scope gate the blind reviewer never sees.
  That is why `/review-deep-inline` exists: `/review-deep` would file its
  own tickets into `docs/backlog/`, bypassing this skill's scope gate and
  its `docs/00_backlog_agent/` convention.
- No planning artifacts touch disk; ledger and deviation log surface inline
  in the output. Backlog tickets are the only non-code files written, and
  only Fable writes them.
- Review budgets: 1 cycle per slice (2 for keystone/moonshot slices),
  at most 3 terminal cycles. Test-only residual risk never opens a
  cycle. No sign-off while a terminal P0 or P1 is unresolved — that
  reports INCOMPLETE.
