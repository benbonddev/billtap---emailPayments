---
name: implement-slices-fable-walk
description: >
  End-to-end executor for a slice-structured implementation plan whose slices touch a
  user-visible surface — the /implement-slices-fable loop (Fable implements every slice in
  dependency order; blind Opus /review-with-risk per slice; blind Opus /review-deep-inline
  at the end; every dispatch model-pinned) plus the WALK LANE: when a slice is `ui` or
  `audit`, its ship criterion also requires a clean on-device walk. A long-lived Opus
  scenario-author writes what must change on every surface and what every number must
  read; Fable authors the pack and adjudicates; a Sonnet walker drives ONE program
  simulator booted at Slice 0 and reused for the whole program; every fix batch gets its
  own blind review and re-walk; every screenshot is judged on behavior, numbers and
  design, with redesigns built under the Upgrade Test and drastic ones shipped as a
  dev-menu variant Ben can toggle. Use when the user says "implement slices fable walk",
  invokes "/implement-slices-fable-walk", hands over a slice plan with UI slices, or
  hands over a /feature-walk-polish plan. Do NOT use for backend-only plans
  (/implement-slices-fable), flat plans (/implement-fully-fable), or to plan a
  walk-and-polish program (/feature-walk-polish). Git deny by default; leaves work
  uncommitted for the user to review.
user-invocable: true
kind: instructions
---

# Implement Slices (Fable) — with the Walk Lane

Run the bounded, evidence-first implementation loop of `/implement-slices-fable` over a
**slice-structured plan**, and for every slice that touches a user-visible surface make
**a clean on-device walk part of the ship criterion**. Tests prove the code; the blind
review proves independence; the walk proves the product — what the user sees, what every
figure reads, and whether the screen is worth looking at. A `ui` slice that passes its
tests and its review and has not been walked clean is **not done**.

You are a Mythos-class model, and the through-line across slices is exactly what you are
good at holding. What you structurally cannot give yourself is independence — fresh eyes
without your assumptions — so review stays external, blind, and mandatory. And what you
must never spend yourself on is the screenshot loop: **Sonnet walks and captures; you
judge.** Judgment inline, independence delegated, mechanics delegated cheaper, every
delegation model-pinned.

**Law you load before anything else, in full, by path:**

1. `<agent-os>/kit/skills/_shared/walk-lane.md` — the lane: roles, slice classes, the
   gate G1–G11, closure criteria, the three lenses, design dispositions and redesign
   authority, the adjudication ledger, the number ladder, the program simulator law.
2. The project's walk doctrine and environments registry (BillTap:
   `projects/billtap/workspaces/verification/doctrine/walk-doctrine.md` and
   `environments.md`).

Everything in the base skill that this file does not amend applies unchanged. Amendments
are marked **[walk lane]** so a diff against `/implement-slices-fable` shows exactly what
this variant adds.

## The Contract

**The plan is a launchpad, not a leash — and the ledger records reality.** The plan's
*goals* (per-slice ship criteria, stated outcomes, explicit constraints) are the contract;
its *means* (file choices, algorithms, structure) are yours to improve through the
Deviation Doctrine. Once a slice deviates, the contract ledger — not the plan — is the
authority for what is true. Downstream slices implement against the ledger.

**Implement fully.** Every slice wired end to end. No placeholder code, no `// TODO`, no
stubbed branches. Tests move with the behavior they protect. If a slice cannot be fully
implemented, fail-stop and say why — never fake completion.

**Prove, don't promise.** Each slice's ship criterion — listed tests passing by path,
typecheck clean — is the primary gate. The blind Opus review is the mandatory second gate.
**[walk lane]** For `ui` and `audit` slices the walk is the mandatory third gate, and
"clean" means the lane's §4 closure criteria, adjudicated by you — never a walker's tally
alone. A known-red slice never goes to review; a slice never goes to walk before its
tests are green (build-first) or before its pack is authored against a scenario sheet
(walk-first).

**Git deny by default.** Without a direct interactive grant, this skill never runs
`git commit`, `git add`, `git stash`, `git reset`, or `git checkout --`, and never scans
the whole tree (no `git status`) — the user often has unrelated work live in the same
tree. Review scope comes only from the skill's own working set. After all required gates,
a direct grant under `kit/guardrails/INTERACTIVE-GIT-GRANTS.md` may authorize staging and
integration of that working set; stash, reset, destructive checkout, and files outside the
recorded working set remain outside ordinary grants.

**Do not loop forever.** Each slice has a bounded review budget **[walk lane]** and a
bounded walk budget (≤ 4 rounds, counted per candidate — a program round and its
`device: clean` round count once, lane §3). When budgets are exhausted with residual
risk, stop and hand the state to the user clearly.

**Planning artifacts — the one exception. [walk lane]** The base skill keeps the execution
map, contract ledger and deviation log in working memory and writes only backlog tickets.
This variant additionally writes, and only writes, what the lane's §11 allows: the pack
folder per `ground`/`ui`/`audit` slice, the program workspace's status board and decision
ledger, `environments.md` registry rows, fixture recipes, the program's own Metro launch
entry, and inbox tickets. Walk results are Ben-owned and must be recorded; nothing about a
round lives only in chat.

**Tickets go to the inbox. [walk lane]** Every backlog ticket this skill files — review
findings routed to the scope gate at Phase 1, the per-slice triage and Phase 3 as well as walk findings — is
written to `<agent-os>/projects/<project>/backlog/inbox/YYYY-MM-DD-<slug>.md` per the
integration guide §3.7 (self-contained; no area, owner or priority). The base skill's
`docs/00_backlog_agent/` path does not apply under this variant; wherever the base text
below is marked "unchanged" and says to ticket, it means this inbox.

## Inputs

The user's message points to a slice-structured plan: a path (read in full), a pasted
plan, or a plan in context. Valid input is organized as discrete slices (`## Slice N —
title`), each declaring files, tests and a ship criterion, with declared sequencing.

**[walk lane]** Also accept, and look for in the plan: the **program workspace path**
(`workspaces/features/<area>/<program>/` — a `/feature-walk-polish` plan names it; for
other plans allocate `workspaces/features/<area>/<plan-slug>/` collision-safe), the
**program simulator id** if one already exists in `environments.md`, and per-slice
**class** (`ground` · `backend-only` · `ui` · `audit`) and **shape** (`build-first` ·
`walk-first`) tags. Plans without tags get classed at Phase 0 by you: a plan's Slice 0
that builds the simulator, records the fingerprint or takes the account copy is `ground`
(Phase 0 step 4 runs it); anything that changes a screen, component, copy, or a figure a
screen renders is `ui`; anything whose items are to be discovered on device is `audit`;
the rest is `backend-only`.

If the plan is not slice-structured → recommend `/implement-fully-fable`. If no slice is
`ui` or `audit` → say so and run `/implement-slices-fable` instead; do not boot a
simulator for a plan that never renders. `$ARGUMENTS` is part of the plan input.

---

## Operating Model: Inline-First, Model-Pinned Delegations

**The main agent owns:** plan parsing, the slice DAG, grounding, the execution map and
per-slice working sets, all deviation decisions and rebaselines, implementation of every
slice, the contract ledger, the deviation log, triage of review findings, **[walk lane]**
pack authorship (via `/device-walk-plan`), adjudication of every walk round (via
`/device-walk-adjudicate`), every design disposition and redesign, backlog tickets, and
final integration.

**Token economics.** Under a Fable main session, any subagent dispatched without an
explicit model is billed as Fable. **Never dispatch without a model pin. No subagent in
this workflow ever runs on Fable.**

| Role | Agent | Model | When |
|---|---|---|---|
| Scout | `fable-scout` | Haiku | Optional. Mechanical read-only recon; several in parallel. Never judgment. |
| Reviewer | `general-purpose` — needs the `Skill` tool | Opus, `model: "opus"` explicit | **Mandatory.** `/review-with-risk` on each slice's exact snapshot comparison (2c) **[walk lane]** *and after every fix batch a walk produces*; `/review-deep-inline` at the terminal (Phase 3). Fresh instance per dispatch; payload per **The Review Dispatch Contract**. |
| Investigator | `fable-investigator` | Sonnet | Optional. One finding per dispatch when risky or inconclusive. Blocking. |
| Consultant | `architect` / `product-owner` | Opus, explicit | Only for a genuine architectural-fit or product-direction question. |
| **Scenario author [walk lane]** | `scenario-author` (continued by name: `scenario-author-<program>`) | Opus | **Mandatory per `ui`/`audit` slice (G2).** Runs `/walk-scenarios`. One per program; `SendMessage` the next slice's seeds to the same agent; spawn a successor from `SCENARIO-AUTHOR-STATE.md` when it reports its context has aged or when this session does not hold it. It spawns nothing: **you** run the Haiku scouts for its consumer census and hand it the evidence. |
| **Walker [walk lane]** | fresh `general-purpose`, `name: walker-<slug>-r<N>` | **Sonnet**, explicit | **Mandatory per round (G7/G10).** Runs `/device-walk-run <pack> round=<N> device=<UDID>`; also `mode=recon` (Slice 0 and G3) and `mode=fixture recipe=<name> verify=draft` to prove a draft recipe (a `built` recipe runs as legs of the round that needs it, never as a dispatch ahead of it). Observes and captures only. |
| **Diagnostic walker [walk lane]** | fresh `general-purpose` | Opus, explicit | When the open question on a control is one a tap cannot answer — event delivery, a guard, state, thread liveness (walk-doctrine §8.5); never as a substitute for one more calibrated attempt that could still settle a mistap. |
| **Domain researcher [walk lane]** | fresh `general-purpose` running the project's research skill (BillTap: `/research`, the benchmark questions as its missions) | Opus, web allowed | Only when the plan carries no `DOMAIN-BENCHMARK.md` and a slice's design lens needs one. |

Fallback when a `fable-*` or `scenario-author` agent type is not installed:
`subagent_type: "general-purpose"` with the per-invocation `model` parameter and an
instruction to Read the relevant `SKILL.md` / agent file and follow it — the pin is
non-negotiable even in fallback. Every dispatch carries the spawn ban verbatim.

**Waterfall rules (non-negotiable):** reviewers, investigators, consultants, **[walk
lane]** walkers and the scenario author are blocking gates — dispatch in the foreground
and wait. Fresh reviewer and fresh walker per dispatch; the scenario author is the one
deliberately persistent agent. Blindness: reviewers get the dispatch contract and nothing
else; **[walk lane]** walkers get the pack path, the device id and the round — no expected
outcomes, no coaching; the scenario author gets seeds, never expected values. Subagent
results are strong inputs, not gospel; the verdict on every finding and every render is
yours.

---

## Deviation Doctrine (Slice Edition)

Unchanged from the base skill: the **Upgrade Test** (goals intact · strictly better · fits
the codebase · fully built) permits and often requires deviation; any **Shortcut Test**
clause forbids it; the authority ladder runs refinements → structural upgrades inside the
slice → contract-changing deviations with impact triage → directional changes that wait
for the user; every deviation is logged the moment it is made; the moonshot clause makes
a moonshot slice keystone (two review cycles).

**[walk lane] Redesign authority.** A design finding the
adjudication dispositions `improve`, `explain-better` or `better-feature` is **yours to
design and build in the slice** when it passes the Upgrade Test, frame or canon basis
cited in the batch note. A **drastic** redesign (screen shape, ordering of the decision
figures, a card retired from the default view) ships as the new default **with the prior
form retained as a dev-menu value labelled `(before)`** so Ben can toggle before/after on
device; in BillTap that is a `uiVariants` group value resolved through `uiVariantStore`
and surfaced on the surface's Preview pill, `__DEV__`-only, production defaults unchanged
for anything not shipped as the new default. Because `(before)` exists only in dev, a card
leaves the production default view only when its figure, explanation, action and door all
remain reachable in the new form (lane §6); a retirement that strands any of them is
product direction. **Nothing is ever removed**: a contested or dev-looking element goes
behind a `preview-value` with the recommendation recorded.
**Product-direction** changes (a feature removed from the default view, a new primary
action, a decision hierarchy the vision prescribes differently) are `ask-ben` rows on the
decision ledger and are built after the ruling — the directional rung of the ladder.

## Cross-Slice State

The contract ledger and deviation log stay in working memory, surfaced inline, as in the
base skill. **[walk lane]** Two more pieces of cross-slice state are **written**, because
Ben owns them: the **status board** (one row per slice, lane §12 format) and the
**decision ledger** (extras beyond the frame, `ask-ben` rows, Ben's rulings with dates),
both in the program workspace plan. The scenario author's **gap ledger** (proposals
accepted or declined, one line each) lives beside them.

## Default Git Deny and Review Scoping

Keep the base skill's per-slice `SLICE_SNAPSHOT` and plan-wide `PLAN_SNAPSHOT` as exact
task baselines, including changed tests/docs. **[walk lane]** A fix batch after a walk
round is a new increment: capture `SLICE_SNAPSHOT_r<N>` before the batch so its reviewer
sees that batch rather than the slice's cumulative change. Files a redesign adds (a new
`uiVariants` value or `(before)` component) join the working set and are snapshotted
before editing.

---

## The Review Dispatch Contract

Every per-slice, fix-batch and terminal review follows `_shared/reviewer-handoff.md`.
Skill names the selected `review-with-risk` or `review-deep-inline`; Target identifies
the repository, exact pre-increment snapshot, stable candidate and every changed path,
including tests/docs, additions, deletions and renames; Result names the allocated
destination. Preserve read-only results verbatim. Supply no file explanations, diff
commands, decisions, walk findings, adjudication, rationale, prior verdicts, coverage
claims or severity instructions. In particular, never tell a reviewer that a batch
"fixes walk finding W3-4"; the comparison target is complete without that coaching.

---

## Workflow

### Phase 0: Intake  **[walk lane: extended]**

Read the plan in full; confirm it is slice-structured; parse slices and items; build the
slice DAG from the plan's declared critical paths. State the Git-deny default in one line.

Then, the lane's additions:

1. **Class and shape every slice** (`ground` · `backend-only` · `ui` · `audit`;
   `build-first` · `walk-first`). Honor the plan's tags; infer the rest and say what you
   inferred.
2. **Resolve the program workspace** and the pack root (`verification/walks/`); allocate
   collision-safe. Read `PRODUCT-BRIEF.md`, `DOMAIN-BENCHMARK.md`, `SCENARIO-LEDGER.md`,
   `SCENARIO-AUTHOR-STATE.md` if present — a `/feature-walk-polish` plan supplies them.
3. **Budget estimate with model attribution**: N slices → per-slice Opus review gates +
   one per fix batch · ≤ 4 Sonnet walk rounds per `ui`/`audit` slice · one Opus scenario
   author for the program · 1–3 terminal Opus cycles + one Sonnet acceptance round ·
   Haiku scouts. Fable spends only on grounding, implementation, pack authorship,
   adjudication, and triage.
4. **Slice 0 — the program simulator and the account basis (lane §2 `ground`, §10).** A
   plan's own Slice 0 (a `/feature-walk-polish` ground slice) is this step; run its recon
   pack here rather than as a walked slice. If `environments.md` already registers a live
   `sim-<program-slug>` for this program, verify it is booted and reuse it — together with
   the **port, snapshot directory, fingerprint and snapshot-copy path that row records**
   (re-ground below if the row lacks the last two or the account has moved since). Otherwise
   build it in the project's required order (create · hardware-keyboard preference applied
   before any typed text · boot with the window · install the dev build · launch once ·
   terminate · **copy the source account** — the device the plan names, default the dev
   device: the DB by `sqlite3 .backup`, the key-value stores by `ditto` with the app
   terminated on both devices, lane §10 · relaunch · one-digit keypad check), then
   **allocate this program's own quiet bundle**:

   - `port` — the first free port from **8083** up, checked with `lsof -i :<port>
     -sTCP:LISTEN` **and** against every port already claimed by a registry row (a free
     socket is not proof another program has not reserved it between rounds). 8082 is the
     shared `walk-metro` entry's and is never a program's, running or not;
   - `snapshot_dir` — `/private/tmp/billtap-walk-snapshot-<program-slug>/`, never the bare
     shared path, built per `environments.md` QUIET-BUNDLE (source by `rsync`,
     `node_modules` by APFS clone — never a symlink; note the lockfile hash you cloned
     from);
   - a launch entry for that pair, added beside the existing `walk-metro` rather than
     editing it — the shared entry stays as it is for ad-hoc walks;
   - the device pointed at it (`xcrun simctl spawn <UDID> defaults write com.billtap
     RCT_jsLocation "localhost:<port>"`), the port answering `/status` with
     `packager-status:running`; the launch is **attributed** to the port by the recon
     walker's preflight (lane §10) — a 200 from `index.bundle` is not attribution.

   **Register the row now** — UDID, build date, source account and date, port, snapshot
   directory — before any walker is dispatched: the recon's preflight resolves its device
   and port from that row. The fingerprint and copy id join the row as soon as the copy is
   taken and queried — before the recon is dispatched, so the recon's preflight can check
   them.

   Then **ground the account**: with the app terminated, take the read-only copy of the
   program simulator's stores into a dated folder of the ground pack — the plan's Slice 0
   pack folder when it names one, else `verification/walks/<program>_w0_ground/` — as
   `copy-<date>/` (the DB by `sqlite3 .backup` as `billtap-v2.device-copy.db`, the
   key-value stores by `ditto` into `kv/`). Run the registry's **account-identity query**
   over the copy and write its result, dated, as the **program fingerprint** on the
   registry row with the copy path — every program pack's preflight checks that
   fingerprint, never the registry's dev-device one. Then dispatch a Sonnet walker
   `mode=recon fingerprint=record area=<Home + the feature's screens> device=<UDID>` into
   that pack: its verbatim Home headline figures are the first **Home observation** —
   never part of the fingerprint, never an expected value (Home's expectations come from
   the sheets, lane §10). **Re-grounding** (lane §10) repeats exactly this into a new
   dated folder whenever the account or the calendar has moved; afterwards every sheet or
   pack that will be walked again — the next slice, a reopened slice, the acceptance pack
   — is re-issued through G2 and rewritten through G4 before it is dispatched.

   The finished row carries UDID, build date, source account and date, **port, snapshot
   directory, fingerprint and snapshot-copy path**; record them on the status board. **One simulator, one port and one snapshot directory per program; every walker
   dispatch names the device; never the developer's dev-data device; never another
   program's port or snapshot path** — two programs sharing either means one program's
   re-snapshot swaps the bundle under the other's running walk. Simulator creation needs
   Ben's one-time device grant for the simulator tool — ask for it once, up front.
5. **Continue or spawn the scenario author.** If this session already holds
   `scenario-author-<program>` (a `/feature-walk-polish` hand-off), continue it by name and
   send it the Slice 0 copy path and fingerprint — its planning sheets were written on a
   `bootstrap` or `shape-only` basis and are re-checked or filled at each slice's G2.
   Otherwise spawn it once with the program workspace path, the snapshot-copy path, the
   fingerprint and, when present, `SCENARIO-AUTHOR-STATE.md` to resume from. A named agent
   lives only in the session that spawned it; the state file is what survives.

### Phase 1: Ground and Reconcile in the Repo (inline)

Unchanged from the base skill: ground the plan's premises and shared contracts first-hand
(scouts for wide mechanical recon), reach a verdict per item (**holds** / **holds with
adjustment** / **stale** / **refuted** / **missing prerequisite** / **unverified — ground
at 2a**), infer labels when the plan carries none, honor `PRESCRIBED` / `ASSUMED` / `OPEN`
when it does, strengthen weak plans inline, stop only on a core contradiction. Produce the
execution map: ordered sequence, per-slice working sets at the altitude actually ground,
seed contract ledger, scope gate.

**[walk lane]** Add to the execution map, per `ui`/`audit` slice: the **seed scenarios**
(one line each: intent · surfaces · persona — from the plan's items, its ship criteria,
its frames, and for `audit` slices the vision clauses it is auditing), the **oracle stack**
the pack will quote (design claims · frames · delivered designs · number ladder · design
language), and the **surfaces** the slice touches, so the scenario author's census has a
starting point. Out-of-scope discoveries still go to inbox tickets through the scope gate.

### Phase 2: Per-Slice Inner Loop

For each slice in order. **`backend-only` slices run 2a–2f exactly as the base skill.**
`ui` and `audit` slices run the lane's gate; the mapping to the base steps is explicit.

**2a. Ground-or-freshen (inline) — G1.** Unchanged: freshen exact working sets, ground
module-altitude ones now, verify this slice's unverified premises before writing a line,
settle what the plan left to you and ledger it, run the plan's reproduce commands, ground
this slice only, run the slice's listed tests before editing when the tree is dirty.

**2a′. Scenarios — G2 [walk lane].** First run **the basis check** (below, before 2c′):
the identity query against the program simulator compared with the row, and the
calendar; if either moved, re-ground (Phase 0 step 4) before the author reads the copy.
Run your Haiku
scouts for the seeds' consumer census ("every consumer of `bill.paidAt`", "which screens
render `upcomingMonthTotal`"), then `SendMessage` the slice's seed lines, the census as
`file:line` evidence (never a value), the pack folder path, the program simulator id, the
**snapshot-copy path and fingerprint** to `scenario-author-<program>` (first slice: the
spawn carries them). When the slice already has a planning sheet (a `/feature-walk-polish`
plan's `basis: bootstrap` or `shape-only` sheet), the message says so: the author
re-checks every figure against the copy, fills every `pending-snapshot` row, and re-issues
the sheet on `basis: walk <copy id>`. Wait. Read `SCENARIOS.md`, the `PROPOSED` block and the
**recipe requests**: a requested recipe is yours to write as `draft` in the project's
fixtures folder and prove with a fixture leaf's `verify=draft` run before the pack is
authored, or the arm is born `BLOCKED-needs-fixture` and named on the status board.
**Spot-check every load-bearing expected value yourself** — the principal-agent rule:
delegating belief is the failure. Accept or decline each proposal into the gap ledger with
a one-line reason; accepted proposals join this slice when they fit its budget, else the
next slice or a new one (an `audit` slice's item list grows here by design). Rule on every
`assumed` line: EXPECTED, or dropped to a note. **The sheet leaves G2 only on
`basis: walk <copy id>` matching the registry row's fingerprint, with zero `pending-snapshot`
rows and every `assumed` line ruled** — otherwise it goes back to the author, never to
`/device-walk-plan`.

**2a″. Recon — G3 [walk lane], when needed.** If any label, route or control the pack
will script is not verified first-hand in the tree, dispatch a Sonnet walker
`mode=recon area=<screens>` on the program simulator. Never script a tap against a label a
doc claims.

**2a‴. Author the pack — G4 [walk lane].** Invoke `Skill(skill: "device-walk-plan")` with
`SCENARIOS.md` as the intake and the program simulator as the environment pointer. The
pack carries all three lanes (behavior legs with EXPECTED quoted from the scenario sheet;
the number sheet; capture anchors with element manifests or, where no frame exists, the
design-expectation line), tiers, the fixture audit (preconditions the simulator's copy
cannot host are born `BLOCKED-needs-fixture`, or get **fixture legs** scripted from a
`built` recipe inside the round that needs them — the walker runs them with fixture
mode's safeguards, backup first and cleanup last), a **motion line** per named transition (start state, end state, what would be
wrong — recorded by the walker, lane §5), ≤ 35 ★ anchors. **You author; you do not
tap.** Copy strings in the pack are verified by you in the tree, file cited.

**Walk-first slices**: the round-1 walk (G7) and adjudication (G8) run *now*, before any
edit, to fill the item list; then continue at 2b with the adjudicated items as the slice's
work.

**Snapshot before 2b.** Copy the slice's complete working set to `SLICE_SNAPSHOT` before
the first implementation edit. Before every later walk-generated fix batch, copy its
working set to `SLICE_SNAPSHOT_r<N>` before editing.

**2b. Implement — G5.** Unchanged: build to the ship criterion, targeted tests by path
with output to a temp file and only failures read back, typecheck differential-clean,
lint and ratchets zero-new, root causes, tests move with behavior, no opportunistic
refactors, every deviation logged the moment it is made. **[walk lane]** Redesigns
dispositioned in a prior round are built here under the redesign-authority rule; a drastic
one adds its `(before)` variant to the working set.

**2c. Review gate — G6.** Dispatch a fresh Opus reviewer with `/review-with-risk`, the
current slice or fix-batch snapshot comparison Target and an allocated Result. **[walk lane]
Depth override:** *every* fix batch a walk produces gets its own fresh review before the
re-walk; one cycle per batch, two when the batch touches a shared contract or the slice is
keystone.

**The basis check — before every dispatch [walk lane].** Before any walker is dispatched —
a first round, a re-walk after a fix batch, a `device: clean` round, the acceptance round
— and before 2d′ finalizes a re-walk, **terminate the app on the program simulator**
(`xcrun simctl terminate <UDID> com.billtap`) and keep it down until the walker launches
it: a running app would take the next re-snapshot's bundle push and run the candidate's
launch-time writes before the walker's pre-launch identity copy. Then take a `.backup` of the program simulator's live
database, run the registry's `identity.sql` on that copy as an immutable file (the
registry's commands — `-readonly` cannot open a WAL copy), compare it with the program
row, and ask whether the calendar has passed a date the pack's figures depend on. When
the identity moved, **name the writer first**: a round, fixture or re-seed that wrote to
the account, or a cleanup leg that left an entity behind, is the account moving; a change
no walk action explains — above all one a round's `identity moved at launch` line shows —
is the candidate build's own write, adjudicated as build behavior (lane §10), never
folded into a new basis before that judgment. When that judgment is `REAL` and the fix
has landed, **restore** the program simulator from its current copy (registry §Restoring
a program simulator) and confirm the identity equals the row again — a restore, not a
re-ground: the fixed build must be walked on the account the sheets were derived from, and
the faulty write stays in the device until it is restored (repairs are one-way). When the account or the calendar moved (a
fix batch that crossed midnight included): re-ground (Phase 0 step 4) → re-issue the sheet
(2a′, G2) → rewrite the pack (2a‴, G4) → then 2d′ when a batch preceded → then dispatch.
The fix loop never skips this: G2's own check covers only the first walk of a slice. A
`device: clean` round adds the clean device's own check inside 2c′, once it is claimed
and booted.

**2c′. Walk round N — G7 [walk lane].** Once tests and review are green (build-first) or
once the pack exists (walk-first round 1), and the basis check has passed — the app still
terminated: re-snapshot the tree into **this program's own**
snapshot directory (never another program's, never the shared one); re-clone
`node_modules` if the lockfile changed since the recorded clone; reinstall the app if a
native change moved since the last round; confirm the program's port answers `/status`
with `packager-status:running`. **Allocate the round:** the next `N` across both result
families (`RESULTS<N>` and `RESULTS<N>-clean` share one counter; lane §7 *Round and file
names*) and the device for this round. For a `device: clean` round: claim the clean
device on its registry row (`claimed: <program> round <N>`; a row another program has
claimed is not yours — wait), boot it (`xcrun simctl boot <clean UDID>`, then attach its
window with `open -a Simulator --args -CurrentDeviceUDID <clean UDID>` — the window alone
may not reach Booted), point it with `xcrun simctl spawn <clean UDID> defaults
write com.billtap RCT_jsLocation "localhost:<port>"` (so any launch loads the candidate),
then **check it**: if the clean row has no identity yet, launch the app once, terminate,
and record the query's result there (expected all zero — record exactly what the app
seeds); otherwise the query must equal that recorded zero identity. A clean device that
no longer matches is **erased, never re-grounded**: `xcrun simctl shutdown`, `xcrun simctl
erase`, boot it again with its window, install the dev `.app`, point it again, launch
once, terminate, query — it must equal the recorded zero identity; a non-zero identity is
never written onto the clean row. After the round remove the
pointer with `xcrun simctl spawn <clean UDID> defaults delete com.billtap RCT_jsLocation`,
shut it down and release the claim. Every round's walker **attributes** its launch to the program's
port in its preflight (lane §10) — an absence arm proves nothing about a bundle it did not
load, and a 200 from `index.bundle` is not attribution.
Then dispatch a fresh Sonnet walker — exactly:
`Agent(subagent_type: "general-purpose", model: "sonnet", name: "walker-<slug>-r<N>")`,
prompt: *invoke `Skill(skill: "device-walk-run", args: "<absolute pack path> round=<N>
device=<UDID>")`; if the Skill tool is unavailable Read
`.claude/skills/device-walk-run/SKILL.md` and follow it; the spawn ban; nothing else.*
Wait. While it runs you may read and plan; you write under the project root only if the
walker is on the snapshot Metro.

**2c″. Adjudicate — G8 [walk lane].** Invoke `Skill(skill: "device-walk-adjudicate")` on
the pack. Read the cited screenshots yourself. Classify every non-PASS verdict with one
of the lane's §7 words (REAL · HONEST · KNOWN · DESIGN · ARTIFACT, or `needs-evidence`
while the cause is genuinely open — never a word invented to close a row). Run the number
ladder per figure; a mismatch is recorded first and located second. Judge the header's
`home:` observation the same way — against the sheets' derived Home figures, never
against an earlier round's render. A Home figure that disagrees with its sheet is the
slice's intended change, a finding, or drift the identity query does not see (key-value
stores, unqueried tables): locate it before calling it `REAL` — a matching `identity:`
line rules out drift only in what the query reads (registry §Account identity) — and
attribute any drift to its writer: the candidate build's writes (an `identity moved at
launch` line, a launch-time repair) are build behavior judged against the design, walk
and environment writes re-ground. When the slice's sheet derived no Home figures, an
earlier round's `home:` line is still never the expectation, but a change from it that
no sheet predicts is a flag: locate it the same way.
Class every manifest delta. Write the **anchor status view** and a **draft** `REWALK.md`: ask of every earlier
pass whether the fix batch you are about to plan will reach it — its surface, its figure,
its state — reopen what it will touch, keep the rest `prior-valid` with the reason. The
draft is finalized from the batch as built at 2d′; it is never dispatched as it stands
when a batch follows. Give every design finding one §6 disposition —
this is where you look at the screen the way Ben does: does the page answer the question
it opened with, does the decision figure sit where the eye lands, how many cards before
it, is anything restating what is already visible, would a top app show something here
that this screen does not (the domain benchmark). Write the round section of
`ADJUDICATION.md`, the `REWALK.md` section for what is still unproven, `PURPOSE.md` rows
for `audit` slices, decision-ledger rows for `ask-ben`, inbox tickets for what outlives
the slice. A `DEAD` is confirmed only by a calibrated tap dying on a verified-live thread
in two independent sessions. Escalate on the question, not the count: one more calibrated
attempt when it can still separate a mistap from a failure; the Opus diagnostic walker at
once when the open question — event delivery, a guard, state, thread liveness — is one a
tap cannot answer. Never a third coordinate round.

**2d. Triage findings — inline, with an escalation valve.** Unchanged for review findings
(confirmed → fix at root; outside the working set → drift signal; refuted → record with
evidence; pre-existing → ticket; architectural/product → consultant). **[walk lane]
Origin does not set scope:** for `ui` and `audit` slices "pre-existing → ticket" yields to
the lane's §3 rule — a defect inside the slice's authorized outcome is the slice's to fix
however old it is; only defects outside that outcome are ticketed, and an existing ticket
never satisfies an in-scope obligation. Walk findings route the same way with two
additions: `REAL` and `improve`/`explain-better`/
`better-feature` dispositions become the next **fix batch (G9)**; `ARTIFACT` goes to the
environments hazards ledger, never the fix lane. Fix-batch snapshot → 2b → 2c (fresh reviewer) →
the basis check (re-ground → 2a′ → 2a‴ when the account or calendar moved) → 2d′ finalize
the re-walk → 2c′ re-walk with `REWALK.md` as the script → 2c″, until the lane's §4 holds
or the 4-round cap is hit.

**2d′. Finalize the re-walk — G9′ [walk lane].** Once the batch's review is clean and the
basis check has passed — so the pack is the one that will actually be walked — and
before any re-walk is dispatched, recompute the reach from the batch **as built**: its
final created/modified list, the deviation log since the draft, the review findings fixed
inside the batch, and every consumer of a contract, helper, store or figure the batch
changed (scouts for the census when it is wide). Set every earlier pass inside that reach
to `invalidated` in the anchor status view, keep the rest `prior-valid` with the reason,
and rewrite `REWALK.md` from the result. A pass the draft kept but the built batch
reached is re-walked — the draft was a plan, not a reach.

**2e. Close the slice — G11.** Ship criterion met, no unresolved P0/P1, **[walk lane]** and
for `ui`/`audit` slices every §4 closure criterion true: update the contract ledger,
finalize deviation-log entries, write the status-board row (rounds, adjudicated tally,
review cycles, open items named), decision-ledger rows, then proceed. **Do not commit.**

**Context hygiene.** Unchanged: retain ledger entries and deviation lines; a repeated
defect class means re-ground the subsystem. **[walk lane]** A repeated `ARTIFACT` class
means fix the environment before walking again (a poisoned keyboard, a reload storm),
never a fourth round.

**Fail-stop.** Unchanged, plus **[walk lane]**: a slice that cannot reach §4 within four
rounds stops its chain; independent slices already closed stay in the tree; the status
board names exactly what is unproven.

### Phase 3: Terminal Sign-Off — `/review-deep-inline` + the acceptance walk **[walk lane: extended]**

Unchanged: after every slice lands, a fresh Opus reviewer runs `/review-deep-inline`
with the complete comparison from `PLAN_SNAPSHOT` to the stable integrated candidate,
including every changed source, test and documentation path; every disposition is yours; ≤ 3
cycles; P0/P1 clear only by fix or evidenced refutation. **[walk lane]** Tickets go to
the inbox, never `docs/00_backlog_agent/`.

**[walk lane] The acceptance round.** Author one `acceptance`-mode pack
(`verification/walks/<program>_acceptance/`) first, then dispatch the deep reviewer, then
the acceptance walker — blocking, in that order; the waterfall rule holds here as
everywhere. The pack walks the feature's golden path end to end across the closed slices
on a **fresh bundle** of the integrated tree, every figure checked to the precision its
number-sheet row declares, every entity it creates deleted in a final cleanup leg. It also carries forward every **coverage
exclusion** the closed slices recorded (lane §4.5b), so what was never proven is visible
in one place at sign-off rather than buried in a slice's ledger. Dispatch a Sonnet walker;
adjudicate. A `REAL` finding here reopens the owning slice's fix path (2b → 2c → 2d′ →
2c′ on that slice's pack), with the slice's sheet and pack re-issued through 2a′ first
when the registry row's fingerprint has moved since that sheet's basis. The acceptance
pack is compiled the same way: its sheet is issued through G2 against the copy the row
records at Phase 3, never assembled from closed slices' sheets on older bases. A
re-issued sheet always goes back through G4, where `/device-walk-plan` rewrites the pack's
`WALKS.md` on the new basis before any `REWALK.md` is authored against it.

**Acceptance is invalidated by the next source change. [walk lane]** Its evidence belongs
to the exact bundle it walked, recorded as the snapshot build in `RESULTS<N>`. Any
subsequent edit under the working set — a terminal-review fix, an acceptance finding's own
fix, a late slice reopening — **voids it**, and the program does not sign off on stale
evidence. Re-run before delivery, bounded by what moved:

- a fix inside one slice's surface → `REWALK.md` for the acceptance pack scripting the
  **golden path plus the legs that touch the changed surface**, not the whole pack;
- a fix to a shared contract, a figure, or anything the golden path crosses → the **whole
  pack**, fresh bundle;
- no source change since the last acceptance round → it stands.

**Terminal findings are judged against the same ship obligations as slice findings.** A
new in-scope defect or a missing required proof reopens the obligation it touches — a
material P2 found late is not acceptable because it was found late and given a
disposition. A ticket or a disposition is bookkeeping; only a fix or an evidenced
refutation resolves an obligation. Residual risk the contract permits is stated as such.

**The final acceptance round must run against the delivered tree** — the same state
Phase 4 hands back — and its snapshot build is recorded in the status board beside the
deep review's cycle count. The program is complete only when the deep review and *that*
acceptance round are both clean or every finding is dispositioned under the rule above
with no P0/P1 open, and every coverage exclusion is named.

### Phase 4: Deliver

Hand back: slices shipped with per-slice review and **[walk lane]** walk results (pack
paths, rounds, adjudicated tallies), the terminal review outcome, the acceptance round
outcome, the final contract ledger, the deviation log, the decision ledger with every
`ask-ben` row awaiting a ruling, the gap ledger, residual risk with dispositions, inbox
tickets, the program simulator's id and state — all uncommitted in the working tree. Ask
Ben whether to shut the simulator down or keep it for the next program.

---

## Output Contract

Use these headings; omit sections that did not occur. Dense — evidence and decisions.

```markdown
## Preflight
[Plan source, Git-deny default, budget with model attribution, slice classes and shapes,
 program workspace, program simulator id (reused | built), Metro port, source account,
 program fingerprint and snapshot-copy path]

## Parsed Slices
[Two-level parse + slice DAG]

## Grounding & Execution Map
[Per-slice verdicts with file:line evidence; unverified — ground at 2a; ordered sequence;
 working sets with altitude; seed contract ledger; scope gate; seed scenarios and oracle
 stack per ui/audit slice]

## Consultant Answers   [omit if none]
## Backlog Tickets      [inbox paths + one-line titles; omit if none]

## Slice <N> — <title>  (<class> · <shape>)
[Implemented; deviations (plan said / built / why / downstream); ledger updates;
 /review-with-risk results per batch with dispositions; SCENARIOS accepted/declined
 proposals; pack path; rounds with adjudicated tallies; REAL/HONEST/KNOWN/DESIGN/ARTIFACT
 ledger summary; design dispositions incl. redesigns built and (before) variants added;
 number-ladder verdicts; open items named; status-board row written]
[repeat per slice]

## Terminal Sign-Off Review
[/review-deep-inline findings by severity with dispositions; cycles; acceptance round
 pack, tally, adjudication; SIGNED OFF or INCOMPLETE]

## Final State
[Slices shipped; contract ledger; deviation log; decision ledger (ask-ben rows open);
 gap ledger; residual risk dispositions; simulator state; gate status — all uncommitted]
```

Residual-risk disposition format: risk / verdict / action / why, one or two lines.

---

## Decision Rules

- Everything in the base skill's rules holds: ground before mapping, map before building,
  prove before reviewing; judgment inline, independence and mechanics delegated with
  pins; the ledger records reality; the Upgrade Test governs deviation; blind reviews
  scoped to exact snapshot comparisons; reviewers report, you dispose; no sign-off without the terminal
  pass; ticket pre-existing issues; never commit.
- **[walk lane]** A `ui`/`audit` slice closes only on the lane's §4 — tests, review, walk,
  numbers, behavior, design, motion, the Apple-award bar, write-backs. A tally is not an
  adjudication.
- **[walk lane]** The walker is Sonnet and captures; you judge. You never drive the
  screenshot loop, and you never let the walker judge whether a delta is good.
- **[walk lane]** One scenario author per program, continued by name; you spot-check its
  load-bearing values and rule on every `assumed` line. Its proposals enter the plan only
  through your gap ledger.
- **[walk lane]** One program simulator, booted at Slice 0, named on every dispatch,
  never the dev-data device, served by **this program's own** snapshot Metro on **its own
  port (8083+) and snapshot directory** — sharing either with a concurrent program swaps
  the bundle under a running walk. No new simulator per slice. The clean device is the
  single exception, and only as its own `device: clean` round bound to the program's
  candidate.
- **[walk lane]** One round, one execution: you allocate the round id across both result
  families; the header binds device, port and its attribution, build and fixture state. A
  PASS belongs to that execution — `REWALK.md` is selected from each fix batch's reach,
  finalized from the batch as built (2d′) before any re-walk, and closure reads the anchor
  status view, never the latest tally.
- **[walk lane]** A bundle is proven by attribution, not by a 200: the port's `/json`
  gains this device's target at the launch and 8081's does not; `defaults` commands for a
  simulator always run through `xcrun simctl spawn <UDID>`.
- **[walk lane]** Every expected value derives from the program's latest snapshot copy
  (every persisted store, not only the DB); a sheet reaches a pack only on
  `basis: walk <copy id>` matching the registry row, with no `pending-snapshot` row and every
  `assumed` line ruled. The fingerprint is the account-identity query over persisted rows,
  never a rendered figure, and it is necessary rather than sufficient: a mismatch with a
  sheet is located before it is called `REAL`, and a located drift is attributed to its
  writer — the candidate build's writes are judged as build behavior, never adopted as a
  new basis. Home's figures are observations judged
  against the sheets. The basis check runs before every walker dispatch, the fix loop's
  included, on copies read as immutable files; staleness is judged on the copy id.
- **[walk lane]** An observation is not a diagnosis: `needs-evidence` holds a row open
  until a reproduction or a trace settles it; a number mismatch is located before it is
  called `REAL`.
- **[walk lane]** A blocked arm never becomes a silent pass: closure criteria 4 and 5 cover
  the anchors a round *reached*, and everything it did not reach is enumerated in the
  coverage-exclusion list, on the status board, and in the acceptance pack.
- **[walk lane]** Acceptance evidence belongs to the bundle it walked: any later source
  change voids it, and the final acceptance round runs against the delivered tree.
- **[walk lane]** Every fix batch gets its own fresh blind review before its re-walk.
- **[walk lane]** Redesign is yours under the Upgrade Test; drastic redesigns ship with a
  `(before)` dev-menu variant; nothing is removed, and nothing leaves the production
  default view unless what it gave the user stays reachable; product direction waits for
  Ben.
- **[walk lane]** Crashes are findings; `ARTIFACT` goes to the hazards ledger; escalate to
  the Opus diagnostic walker on the question a tap cannot answer, never a third coordinate
  round; four rounds is the cap.
- **[walk lane]** Write only where the lane's §11 allows; never into the app repo's `docs/`.

## Stop Conditions

Return to the user when any is true:

- All slices shipped; terminal `/review-deep-inline` and **[walk lane]** the acceptance
  round ran and every finding is dispositioned with no P0/P1 open — the normal finish.
- The terminal pass has run three cycles with a P0/P1 still open — report INCOMPLETE.
- Grounding found the plan contradictory at its core and the user has not resolved it.
- A directional deviation or **[walk lane]** an `ask-ben` row blocks the only buildable
  slices.
- A slice is blocked: ship criterion unreachable, review budget exhausted with open
  P0/P1, **[walk lane]** or four walk rounds without §4 — stop that chain, name what is
  unproven.
- **[walk lane]** The program simulator cannot be built or granted, or the account
  snapshot is stale against the registry and cannot be re-ground — nothing walks on a
  wrong fingerprint.
- A blocker prevents safe continuation.

$ARGUMENTS
