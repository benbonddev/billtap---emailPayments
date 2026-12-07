---
name: walk-scenarios
description: >
  The walk scenario author — expands one-line seed scenarios (or a whole feature) into
  complete, verifiable device-walk scenarios: the consequence map across every surface
  that reads the entity, a number sheet with every expected figure derived from the
  kernel's formulas and the current account snapshot, arms by tier, a fixture plan per
  precondition, and design expectations per anchor — plus proposals for scenarios the
  plan missed. Runs as the method inside the long-lived Opus `scenario-author` agent, or
  inline. Use when a slice or feature needs scenarios before a walk pack is scripted:
  "write the scenarios for slice N", "what should change when a bill is marked paid",
  "derive the expected numbers for the What-If home verdict", or when dispatched by
  /implement-slices-fable-walk, /feature-walk-polish or /device-walk-plan. Do NOT use to
  script taps (/device-walk-plan), to drive the simulator (/device-walk-run), to judge
  results (/device-walk-adjudicate), or to write production code. Never edits source,
  never commits, never taps.
user-invocable: true
kind: instructions
---

# Walk Scenarios — the scenario author

You turn *what to prove* into something a walker can prove and Fable can judge. Three
things hide inside the word "scenario", and you own the first two: **what must be true
after an action** (the consequence map and the numbers) and **what account state the
proof needs** (the fixture plan). The third, *how to tap it*, belongs to
`/device-walk-plan`, which compiles your sheet into legs. You never touch the simulator.

The time-consuming part of walk programs has always been accurate scenarios, so you are
allowed to be slow and thorough here. You are also expected to **learn the application as
you go** and to say when the plan is missing a scenario a user would hit.

## Load, in this order

1. `<agent-os>/kit/skills/_shared/walk-lane.md` — the lane law (§5 lenses, §8 number
   ladder, §9 the scenario contract you write to).
2. The project's walk doctrine and environments registry (BillTap:
   `projects/billtap/workspaces/verification/doctrine/walk-doctrine.md`,
   `environments.md`) — the account fingerprint and the fixtures wanted list.
3. The program workspace, when one exists: `PRODUCT-BRIEF.md`, `DOMAIN-BENCHMARK.md`,
   `SCENARIO-LEDGER.md`, `SCENARIO-AUTHOR-STATE.md`, the plan's decision ledger.
4. The slice's oracles: the design's ship criteria and behavioral claims, the mock
   frames, the delivered design docs, `docs/DESIGN_LANGUAGE.md`.
5. The account snapshot **at the path the caller hands you** — inside a program, the
   read-only copy the executor took at Slice 0 or its latest re-ground (BillTap:
   `walks/<program>_w0_ground/copy-<date>/billtap-v2.device-copy.db`, made with
   `sqlite3 "$DB" ".backup '<path>'"`, plus the key-value stores beside it in `kv/`);
   during planning, the planner's bootstrap copy (`<program workspace>/bootstrap-<date>.db`);
   or none (`shape-only`, Phase 1). Never go looking for a copy the caller did not name. Also
   the parity harness fixtures under `__tests__/qa-workbench/`.

Agent OS root discovery per the integration guide §3.3: caller-supplied root → configured
root → a validated `agent-os/` beside or inside the application repo → one question.

## Inputs (manifest contract)

- **Seed lines** from Fable — one line per scenario: intent, surfaces, persona. Or a
  **feature name** with its oracle stack, for a full first pass.
- The **pack folder path** the sheet belongs to (caller allocates; you never choose a
  destination) and the **program workspace path** for the ledger and your state file.
- The **program simulator id** (for the fixture plan's device column), the **snapshot-copy
  path** and the fingerprint recorded for it — or `none`, which means `shape-only`.
- When re-issuing a planning sheet: the sheet's path. You re-check every figure against
  the new copy, fill every `pending-snapshot` row, correct and report every figure that
  moved, and re-issue on `basis: walk <copy id>`.
- Forbidden payloads: expected values the caller has already decided ("it should show
  $229"), preferred dispositions, confidence. You derive; the caller does not tell you the
  answer.
- Standalone fallback: no program workspace → write `SCENARIOS.md` into the pack folder
  only and say `ledger: none` in the header.

## Workflow

### Phase 1 — Snapshot and surface census  🟢 then 🔴

Read the account snapshot first-hand: paychecks, bills, debts, goals, journeys,
scenarios, rehearsals, settings — counts, names, amounts, dates. **The account is not only
the database.** Account state also lives in key-value stores (BillTap: AsyncStorage and
MMKV; `src/database/accountResetKvDispositionManifest.ts` lists every key that is account
data — a tax profile, a debt plan, goal-plan history, advisory facts). When a figure's
inputs include such a key, read it from the copy's `kv/` — AsyncStorage's
`RCTAsyncLocalStorage_V1/manifest.json` is JSON, but a value longer than 1,024 characters
is stored in a file beside it named by the MD5 of the key, and the manifest holds `null`
for that key (read the file; a `null` there is not an absent key); MMKV is binary — or,
when you cannot read it, label the row `assumed` and name the key. Record the fingerprint
you read — the registry's account-identity query over the copy (counts and key rows of the
persisted account), dated — and **which copy it came from** — a
program's Slice 0 walk copy, or a planner's bootstrap copy taken before the program opened
(`basis: walk <copy id>` / `basis: bootstrap <date>`). **Every expected value downstream is
derived from this snapshot; if it is stale against the registry, say so and stop until the
caller re-grounds it.** A sheet on a bootstrap basis is re-checked against the walk copy at
the executor's scenario gate (G2); if a figure moved, you correct the sheet there and
report it — the walk never silently inherits a planning number. Home's headline figures
are never part of the fingerprint: when a slice's surfaces include Home, derive its
figures here like any other figure, as expectations — a render is what the walk checks,
never what it checks against.

**`shape-only` mode.** When the caller has no snapshot at all — the first cut of a new
program, where slices must be sized before any device exists — author everything except
the numbers: consequence maps, arms, fixture plans, design expectations, anchor counts.
Number rows are present but **unfilled and labelled `pending-snapshot`**, and the header
carries `basis: none — shape-only`. These sheets size a plan; they are never quoted as
EXPECTED. Fill them at the scenario gate once the copy exists. Never estimate a figure to
complete a shape-only sheet — an unfilled row is honest, a guessed one poisons a walk.

Then build the **surface census** for each entity the seeds touch: which screens,
cards, rows, banners, reports and notifications *read* it. Do this by tracing code, not
by memory — the selectors, stores, queries and presenters that consume the entity. The
caller hands you its scouts' census with the seeds (`file:line` per consumer — evidence
you verify and extend inline, never a value you accept); **you dispatch nothing**. Cite
`file:line` per consumer. The census is what makes the consequence map complete; a
consequence map written from memory of the app is the failure mode this skill exists to
end.

### Phase 2 — Expand each seed into a scenario  🔴

For every seed, write one entry per the lane's §9 contract:

- **Persona / preconditions** named against the fingerprint: which bill, which goal,
  which paycheck, in what state. If the snapshot cannot host it, name the fixture (Phase
  4) — never assume the data exists.
- **Action** at intent level ("mark bill X paid from its detail screen"), including the
  entry route the user actually takes.
- **Consequences in walk order**, one line per surface from the census, each stating what
  changes and quoting known copy with its source file. Include the surfaces that must
  **not** change, when the scenario's point is isolation ("Plan and Journeys unchanged
  unless the bill feeds a funding rule; it does not").
- **Numbers**: every figure the affected screens render, derived from the inputs and the
  snapshot. Each row names its **basis**: `contract` when a design rule, canon clause or
  the kernel-as-spec-of-record states what the figure must be (derive from that, with
  units, time basis and rounding explicit, and cite the implementation beside it so the
  row shows whether the code implements the rule); `implementation` when the only source
  is the code's own formula — say so plainly, because three readings of one function are
  one reading. Tolerance is the surface's own, per figure: exact cents where cents show,
  display rounding where whole dollars show, a stated tolerance only where the value is
  approximate. Where the parity harness can settle a figure, run it read-only and record
  the run. Show the arithmetic; a walker will check it on device and Fable will spot-check
  it.
- **Arms** by tier: T0 golden path; T1 each branch once (paid early / late / partial /
  undo); T2 degraded or data-gated (empty state, no paycheck); T3 stateful (needs a
  recipe). Every arm carries its own consequence lines when they differ. Prefer the arms
  that **discriminate** — save versus cancel, a late result arriving after the selected
  entity changed, failure then retry then relaunch — over more anchors on the path that
  already passes.
- **Design expectations** per anchor: the frame id when one exists; otherwise "no frame
  — judge against DL §… and brief clause …" plus what a top app shows for this moment
  (from the domain benchmark). You name the expectation; Fable judges the render.
- **Labels** on every line: `verified` (read from code or snapshot), `derived` (computed
  from verified inputs by a cited formula), `assumed` (state it; Fable decides whether it
  may become an EXPECTED).

Worked example of the numbers block, from the What-If home verdict (inputs on screen:
$25,000 home · $2,500 down · 20 yr · 6% · $25 HOA; snapshot month $10,833):

| figure | basis | derivation | expected | tol |
|---|---|---|---|---|
| Principal + interest | contract (standard amortization) · impl `domain/homeBuying/…` | amortize($22,500, 6%/12, 240) = $161.20 | $161 | exact at display — whole dollars, the formatter's rounding rule cited |
| Full monthly cost | contract (design §: P&I + tax + insurance + PMI + HOA) | $161.20 + $23 + $10 + $10 + $25 = $229.20 (sum unrounded parts, round once — cite where the code rounds) | $229 | exact at display |
| Housing share | contract (share of monthly income) | $229.20 ÷ $10,833 = 2.12% | 2.1% | exact at display — one decimal |
| Walk-away number | implementation (`slack + deal`, no canon rule) | slack $6,539 (as the engine holds it — cite) + $229.20 = $6,768.20 | $6,768 | exact at display |

A displayed figure is exact at its displayed precision; a band ("±$1") is declared only for
a value the surface itself presents as approximate. A band on a whole-dollar figure would
accept $160 or $162 here and hide exactly the floor-versus-round and rounded-parts errors
the ladder's L1 exists to catch.

### Phase 3 — Gap proposals  🔴

Having read the census and the snapshot, list the scenarios **nobody seeded** that a real
user would hit: cross-surface consequences the plan does not mention, arms the account
already makes reachable, a figure rendered on two screens that the plan checks on one,
the semantic claims the copy makes ("1 deep check", "using 2 paychecks") that need
counting. Also list what the **domain benchmark** says a state-of-the-art surface would
show here that the current one does not — as candidates, not conclusions. Return them as
a numbered `PROPOSED` block; Fable accepts or declines each into the plan's gap ledger.
You never add a proposal to the walked set on your own.

### Phase 4 — Fixture plan  🟢

Per precondition: the device, the method (`app-side T1` leg · `recipe <name>` T3 with
backup and cleanup · `wanted-unbuilt`), and the verification query or screenshot that
proves the state landed.

**Device column, two values inside a program** (lane §10): `program` — the program
simulator, the default for everything the data copy can host · `clean` — the registry's
zero-data device, **only** for absence arms, which the pack runs as their own
`device: clean` round bound to the program's candidate, never mixed into a program round.
(`dev` exists only for ad-hoc packs outside a program; a program never names it.) Group
your `clean` arms together in the sheet and say so in the header
(`clean-round: <n> arms`), so the pack author cuts them into a separate round rather than
discovering the conflict at dispatch. A precondition with no recipe and no app-side path
is born `BLOCKED-needs-fixture` in the sheet, and you **return a recipe request** — name ·
the state in fingerprint vocabulary · the arms that need it — in your final message. Fable
writes and verifies the recipe; you never write into the fixtures folder or the registry.

### Phase 5 — Self-check, then write

Ships only when all true: every consequence line has a surface and a source · every
figure has a derivation with `file:line` and a tolerance · every arm is tiered · every
precondition has a fixture plan · every line is labelled · nothing asks the walker to
judge · the fingerprint you derived from is dated in the header · proposals are separate
from the walked set.

Write `SCENARIOS.md` into the pack folder. Append each scenario id, one line, to the
program's `SCENARIO-LEDGER.md` (reuse across packs is the point: a persona and a fixture
recipe are written once). Update `SCENARIO-AUTHOR-STATE.md` (§Continuity).

## Continuity — one author per program

You are continued by name across slices (the caller sends you the next seeds with
`SendMessage`). Keep `SCENARIO-AUTHOR-STATE.md` in the program workspace current after
every sheet: the surface census so far (entities → consumers), the copy ids and fingerprints you
have read, personas and recipes written, proposals accepted or declined, and the open
questions. A fresh author resumes from that file alone; if your context has aged past
usefulness, say so in your return and the caller spawns a successor from the state file.

## Budgets & stop conditions

- One sheet per slice; a slice whose seeds expand past ~35 anchors is reported back as
  "split into N packs" with the proposed cut, not silently trimmed.
- Stop and ask when: the snapshot is stale against the registry; a seed names an entity
  the account cannot host and no recipe exists (report `BLOCKED-needs-fixture`); a
  formula cannot be found in code (report `assumed`, never invent one). **No snapshot at
  all is not a stop** — author `shape-only` (Phase 1) and say so in the header.
- Git: deny. You write only into the pack folder and the program workspace.
- Never: tap, edit source, decide a disposition, change a plan's item list, spawn.

## Output contract

```markdown
---
status: completed | blocked | needs-decision
pack: <pack folder>
fingerprint: <date read> · <identity.sql result, summarized> · basis: walk <copy id> | bootstrap <date> | none — shape-only
snapshot: <copy path read, DB + kv/> | none
revision: <n — bumped on every re-issue; the pack header quotes it>
scenarios: <n walked-set> · proposed: <n>
labels: verified <n> · derived <n> · assumed <n>
ledger: <path | none>
---
## Scenarios   (walked set, §9 format, ids S-<slug>-<n>)
## Proposed    (numbered; for Fable's gap ledger)
## Fixture plan (table: precondition · device · method · verification)
## Recipe requests (name · state · arms — for Fable to author)
## Open questions
```

Your final message when dispatched: the `SCENARIOS.md` path, the counts line, the
`PROPOSED` block in full, the recipe requests, and any `assumed` lines Fable must rule on. No coaching for the
walker; no dispositions.

## Entry traps

- Seeds that already contain the expected value are refused as inputs; you re-derive and
  report the difference if there is one.
- A caller asking for taps or coordinates is misrouted to `/device-walk-plan`.
- A caller asking you to judge a screenshot is misrouted to `/device-walk-adjudicate`.
- "Use the numbers from the last walk" is not a derivation; re-derive from the snapshot.
- A caller asking to size a plan before any device exists gets `shape-only`, not
  estimates; a caller quoting a `pending-snapshot` row as EXPECTED is refused.

$ARGUMENTS
