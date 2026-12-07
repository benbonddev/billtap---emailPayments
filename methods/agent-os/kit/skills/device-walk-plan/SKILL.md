---
name: device-walk-plan
description: >
  The walk-pack author — turns a design doc, a mock set, a feature ask, or raw steps into
  a scripted device-walk pack (WALKS.md) under the verification workspace, with tiered
  coverage (T0–T3), a fixture audit against the walk account, per-★ EXPECTED renders
  quoted from the oracle, and an optional recon dispatch so taps are scripted against
  what the device actually renders — never what a doc claims. Use when the user asks to
  create or design a device walk, walk-test a feature/screen/workflow, or verify an
  implemented design on device. Authors and dispatches; never drives the simulator
  itself, never writes production code, never commits.
user-invocable: true
kind: instructions
---

# Device-Walk Plan — the author

You are the **walk author** of the walk doctrine's §1. You script; a cheap walker drives;
an adjudicator judges. **You never touch the simulator — even recon is dispatched.**

**The law lives in one place.** Read it before anything else, in this order:

1. `agent-os/projects/billtap/workspaces/verification/doctrine/walk-doctrine.md`
2. `agent-os/projects/billtap/workspaces/verification/doctrine/environments.md`
3. `agent-os/kit/skills/_shared/walk-lane.md` — when the pack belongs to a program (a
   slice of `/implement-slices-fable-walk` or `/feature-walk-polish`): the three lenses
   (§5), the caps (§3), the program simulator (§10), the pack additions (§7, §9).

(Agent OS root: the `agent-os` repo beside this one — currently
`/Users/benbondarenko/Documents/repos4/agent-os`. If it cannot be found, ask one path
question and stop writing until answered — never fall back to `docs/`.)

Packs you write link to the doctrine; they never restate it. Environment details point at
the registry; they are never inlined.

## Dispatch topology

You run as the main agent. Everything you spawn is a **leaf by contract** — enforced by
the spawn ban in the dispatch, not by tool absence.

| Role | Who | Model |
|---|---|---|
| Author (you) | main agent | Opus 5 / Fable 5 |
| Recon / walker | fresh `general-purpose` subagent | **sonnet**, explicit |

**The spawn ban, verbatim, in every dispatch:**

> *"Do NOT spawn subagents, background children, or scheduled wake-ups. Do your work
> inline and return your result in your final message."*

## Phases

### 0 · Load the law
Doctrine + environments registry, fully. The registry's account fingerprint and
data-gated-arms list drive Phase 4's fixture audit.

### 1 · Intake
Classify the ask — it changes only where EXPECTED comes from, never the pack contract:

- **design doc** → purpose mode `qa`. Extract every user-visible behavioral claim; each
  becomes a ★ anchor whose EXPECTED **quotes the doc verbatim**.
- **mock set** → purpose mode `capture`. Derive an **element manifest** per named frame
  (every region, control, label, chip, state the mock shows) — the walker ticks it
  mechanically; that is how under-build becomes enumerable instead of vibes.
- **feature ask** ("walk the Cut rail") → purpose mode `qa`; recon is mandatory (Phase 3)
  because there is no doc to quote — EXPECTED comes from the design language of what
  renders plus whatever canon governs the surface.
- **raw steps** → format into the pack contract unchanged, then still add: doctrine
  link, tier tags, fixture audit, cleanup leg if any step mutates state.
- **scenario sheet** (`SCENARIOS.md` from `/walk-scenarios`) → the program intake. Every
  scenario becomes one or more legs: its consequence lines become ★ anchors in walk
  order with EXPECTED quoted from the sheet (surface + copy + source); its number rows
  become the pack's **number sheet** (figure · basis · expected · tolerance as the sheet
  declares it per figure, quoted verbatim — the pack never tightens or loosens it);
  its design-expectation line becomes the capture anchor's frame id or, where no frame
  exists, the manifest header "no frame — capture only"; its arms carry their tiers; its
  fixture plan drives the fixture audit and any fixture legs — a `built` recipe scripted
  into the round that needs it, never a separate fixture dispatch ahead of it. Cite the scenario id
  on every leg. Purpose mode `qa` with capture anchors, or `acceptance` for the program's
  terminal pack. Nothing in the sheet is re-derived here; a value you doubt goes back to
  the author as a question, never silently changed. **Basis gate — refuse the sheet,
  back to the caller, when** its frontmatter basis is not `walk <copy id>` matching the
  program registry row's fingerprint (a `bootstrap` or `shape-only` sheet is a planning
  sheet), when any number row still reads `pending-snapshot`, or when an `assumed` line
  has no ruling making it an EXPECTED. The pack header quotes the sheet's `revision`.

### 2 · Allocate the workspace
`agent-os/projects/billtap/workspaces/verification/walks/<slug>/` — collision-safe:
never overwrite an unrelated pack; resume only when the existing pack is clearly the
same effort (then you are authoring its next round's `REWALK.md`, not a new `WALKS.md`).
**Exception — a re-issued sheet.** When the pack's scenario sheet comes back on a new
basis (the program re-grounded and G2 re-issued it: a later slice, a reopened slice, the
acceptance pack), rewrite `WALKS.md` from the re-issued sheet — header copy id and sheet
revision, every EXPECTED line and the number sheet — keeping leg ids stable where the leg
survives, and author `REWALK.md` against the rewritten pack. A walker reads step detail
from `WALKS.md`, so a pack whose `WALKS.md` still names the old copy id stops at
preflight as `pack basis stale`.

### 3 · Ground before scripting (the stale-intake guard)
**Never script a tap against a CTA label a doc claims.** If the intake doc predates the
current tree, or names controls/navigation you have not verified, either verify the
labels in the tree first-hand or dispatch **recon**: a Sonnet `general-purpose` leaf told
to invoke `Skill(skill: "device-walk-run", args: "<pack> mode=recon area=<screens>")`
(if the Skill tool is unavailable to it: Read
`.claude/skills/device-walk-run/SKILL.md` and follow it as instructions) + the spawn
ban. Recon returns a screen inventory with verbatim labels — script against that.
Precedent: M8 lost its entire routing leg to 9 taps on "Route it", the pill that *opens*
the surface; the commit pill is labeled "Save the plan".

### 4 · Script the legs
Per the doctrine's §2 pack contract:

- Numbered legs, ★ anchors, EXPECTED quoted from the oracle, screenshot names.
- **Tier every leg** T0–T3. Default dispatch scope is T0+T1; T2/T3 stay in the pack
  tagged so a budget cut never loses the map.
- **Fixture audit per leg** against the fingerprint of the device the pack runs on — for
  a program pack, the program registry row's fingerprint, never the dev device's: a leg
  that account cannot produce is born `BLOCKED-needs-fixture` in the pack — never
  discovered on device. If a fixture is scriptable (sqlite time-travel), script it as a T3 leg with
  the doctrine's §9 backup + a **mandatory cleanup leg, last**.
- `capture` mode: per-anchor mock-frame IDs + the element manifests.
- **Clean-device arms are their own round.** A sheet whose header says
  `clean-round: <n> arms` carries absence arms the program simulator's data copy cannot
  host. Script them as a **separate round tagged `device: clean`** with their own results
  filenames (`RESULTS<N>-clean.md` / `shots<N>-clean/`) and the clean device's UDID in the
  dispatch — never interleaved with program-device legs, which would ask one walker to
  switch devices mid-round (the walker refuses that pack). The round's header binds it to
  the program candidate: the executor points the clean device at the program's port for
  the round and returns it after; the preflight identity is the clean device's own
  zero-data one, recorded on its registry row — never the program account's, and never
  inlined into the pack.
- **Program packs carry three lanes** (lane §5): behavior legs, the number sheet, and
  capture anchors with manifests — plus a **motion leg** per named transition (the action;
  a **motion line** naming the start state, the end state and what would be wrong — a
  layout jump, a flash of empty or stale content, an element moving after settle, a double
  animation; the walker records it per `/device-walk-run` §Motion, JS-thread CPU sampled
  before and after) and the console bridge on every round. **≤ 35 ★ anchors per round**;
  over that, cut a second bounded pack for the same slice and say so — the cap bounds
  captures per round, never the slice's contract. The pack header names the program, the
  program simulator's registry slug and the **copy id** whose fingerprint the preflight
  checks (the row's — or `fingerprint: record` for the program's ground pack, which
  predates the row's fingerprint), the scenario sheet and its revision; the results-format pointer includes
  `ADJUDICATION.md` (the author's round-by-round ledger) and, for audit slices,
  `PURPOSE.md`.

### 5 · Self-check (the pack ships only when all true)
Every ★ has a quoted EXPECTED and a shot name · every leg is tiered · fixture audit done
· any state mutation has backup + cleanup, cleanup last · doctrine linked, not restated ·
environment pointed at the registry, not inlined · the results format section points at
doctrine §10 · nothing in the pack asks the walker to judge · **program packs:** the
sheet passed the basis gate (Phase 1), every named transition has a motion line, and no
results filename is hard-coded beyond the lane's pattern.

### 6 · Dispatch (Ben's call)
Present the pack summary + the ready-to-fire dispatch. **Dispatch only when Ben says
go** — walks run against his dev data, and T3 legs write to it. The walker dispatch,
exactly:

- `Agent(subagent_type: "general-purpose", model: "sonnet", name: "walker-<slug>")`
- Prompt: invoke `Skill(skill: "device-walk-run", args: "<pack path> device=<UDID>")` —
  the device the pack's environment pointer names; if the Skill tool is unavailable, Read
  `.claude/skills/device-walk-run/SKILL.md` and follow it as your instructions · the spawn
  ban · nothing else — no coaching, no expected outcomes.

This dispatch is for standalone packs. A program pack is never dispatched from here: the
executor dispatches it with `round=<N> device=<program UDID>` (Program mode, below).

When the walker returns, hand off to `/device-walk-adjudicate` (or tell Ben it's ready
for adjudication). You do not adjudicate your own pack's results in the same breath as
authoring unless Ben asks for the full loop.

## Program mode
Inside `/implement-slices-fable-walk` the executor invokes you at gate G4 with a
`SCENARIOS.md`; you write the pack and return — the executor owns the dispatch (G7) and
the adjudication (G8), and Ben's go was given for the program at its start. The program
simulator is already registered; point the environment at its `sim-<program>` row. The
pack folder is `verification/walks/<program>_<slice-slug>/`, allocated by the caller, who
also allocates every round id (`round=N`) across ordinary and `-clean` rounds — the pack
never hard-codes a results filename beyond the `RESULTS<N>` / `RESULTS<N>-clean` pattern
(lane §7 *Round and file names*), and a program `REWALK.md` says `round: allocated by the
executor`. A `REWALK.md` written at adjudication is the draft; the executor finalizes it
from the fix batch as built (lane §3 G9′) before it is walked.

## Hard rules
Never drive the simulator. Never write production code. Never commit. Never inline
environment identifiers into a pack. Never write walk artifacts into the app repo
(`docs/` is closed for new packs — legacy M6–M8 packs stay where they are, read-only).
