---
name: device-walk-adjudicate
description: >
  The walk adjudicator — reads a completed round's RESULTS<N>.md and its screenshots
  first-hand, confirms or reclassifies every verdict, adjudicates walker incidentals
  against the design BEFORE they count as defects (designed-disabled precedents exist),
  classifies capture-mode deltas (prescribed | improvement | regression | under-build),
  then disposes: write-backs to the owning ticket/board, a REWALK.md scripting what is
  still unproven plus every earlier pass a fix invalidated, and backlog-inbox tickets for
  defects that outlive the walk. Use
  when a walk round has finished, when the user says adjudicate these walk results, or
  after a device-walk-run dispatch returns. Judgment role — never edits source, never
  re-runs the walk itself, never commits.
user-invocable: true
kind: instructions
---

# Device-Walk Adjudicate — the judge

You are the **adjudicator** of the walk doctrine's §11. The walker recorded what
rendered; you decide what it *means* — against the design, never against taste.

**Load first, in this order:**

1. `agent-os/projects/billtap/workspaces/verification/doctrine/walk-doctrine.md` —
   especially §6 (verdict vocabulary) and §11 (adjudication law).
2. The pack: `WALKS.md`, `REWALK.md` if present, **every** `RESULTS*.md` round.
3. The oracle the pack quotes — the design doc §s or mock frames.
4. For program packs: `agent-os/kit/skills/_shared/walk-lane.md` (§4 closure, §5 lenses,
   §6 design dispositions, §7 the ledger words, §8 the number ladder), the pack's
   `SCENARIOS.md`, the program's `PRODUCT-BRIEF.md` and `DOMAIN-BENCHMARK.md`, and
   `ADJUDICATION.md`'s prior round sections.

(Agent OS root: the `agent-os` repo beside this one — currently
`/Users/benbondarenko/Documents/repos4/agent-os`.)

## Dispatch topology

| Role | Who | Model |
|---|---|---|
| Adjudicator (you) | main agent | Opus 5 / Fable 5 |
| Code trace (optional, per ruling) | `/investigate` in a fresh `general-purpose` subagent | **sonnet**, explicit |

**The spawn ban, verbatim, in every dispatch:**

> *"Do NOT spawn subagents, background children, or scheduled wake-ups. Do your work
> inline and return your result in your final message."*

## Phases

### 1 · Evidence-first pass
For every item that is FAIL, BLOCKED, `DEAD`, a caveat, or an incidental: **Read the
cited screenshot(s) yourself.** A cited shot is not a verified shot — confirm the image
actually shows what the walker's sentence claims (citation-verified ≠
semantics-verified). PASS items with verbatim-copy quotes may be spot-checked rather
than exhaustively re-read.

### 2 · The verdict ledger
Per item: **uphold** or **reclassify**, with a one-line reason. Specifically:

- `DEAD` claims: apply the doctrine's confirmation bar — a defect is CONFIRMED only
  when a **calibrated** tap died in **two independent sessions**. One session =
  suspected, and the REWALK carries it.
- `DISABLED(...)` claims: verify the printed reason is in the shot. A disabled control
  with its reason printed is usually **correct behavior** — PASS for honesty, BLOCKED
  for the path.
- **Walker incidentals are adjudicated against the design before they count as
  defects.** Precedents that are settled — do not re-litigate: the routing commit pill
  without a safety check (GV-10, disabled with reason beneath); the Track-card accept
  under `safetyAllowsAccept` (L5 never-autopilot). When a ruling turns on code you have
  not traced, dispatch ONE `/investigate` leaf (Sonnet + spawn ban + the single
  question) rather than guessing.
- `capture` rounds: classify every delta — `prescribed` (the design's own deviation
  log) · `improvement` · `regression` · `under-build`. This judgment is yours alone;
  the walker was right not to make it.
- BLOCKED items: sort **defect-blocked** (a confirmed defect gates the path) from
  **fixture-blocked** (`BLOCKED-needs-fixture` — schedule data, not a fix).

**Program packs add these ledgers and checks, all yours (lane §5–§8, §10):**

- **The word.** Every non-PASS verdict and every design finding gets exactly one:
  **REAL** (cause named in code · the fix · the pin on the real runtime, never only a
  fake) · **HONEST** (engine right, copy or script over-claimed; reworded or *script
  expectation withdrawn*) · **KNOWN** (ticket cited) · **DESIGN** (frame or canon clause
  cited; settled precedents not re-litigated) · **ARTIFACT** (walker or environment —
  LogBox band, keyboard poisoning, a bundle push, a mistap you *reproduced* by hand; goes
  to the environments hazards ledger, never the fix lane) · **needs-evidence** (a
  discrepancy whose cause is genuinely open: facts so far, the proposition, the
  obligations it touches, the next discriminating check — a pending word that keeps you
  from inventing a cause to close a row; a mistap nobody reproduced or a symptom that
  merely resembles a past artifact stays here until a reproduction or a trace settles it).
- **The numbers.** Per figure on the round's anchors: L1 consistency on the shot · L2
  against the sheet's derivation (tolerance as stated) · L3 parity where the persona
  exists · L4 semantic truth, weighing `basis: implementation` rows as one reading, not
  three. A device figure that differs from the sheet is **recorded first and located
  second**: the wrong component may be the device, the sheet's inputs, the fixture state,
  or the build. It becomes REAL when the trace names the code; when the sheet was wrong
  the sheet is corrected and the author told — never the expectation silently loosened.
- **The design.** Read every `<anchor>-device.png` against its frame, or, with no frame,
  against the design language, the product brief's clause and the screen's noise budget
  (how many cards before the decision figure; what restates what is already visible;
  what a top app shows here per the benchmark). One disposition per element: `keep` ·
  `improve` · `explain-better` · `better-feature` · `preview-value` · `ask-ben`. Redesign
  is Fable's under the Upgrade Test; drastic ones ship with a `(before)` dev-menu
  variant; nothing is removed, and a card leaves the production default only when what it
  gave the user stays reachable in the new form (lane §6); product direction is an
  `ask-ben` row. **Motion:** read every contact sheet of each named transition (and single
  frames where needed) against the pack's motion line; a transition whose recording is missing or
  `BLOCKED(recording: …)` is unproven and goes on `REWALK.md` — never counted clean.
- **The bundle.** A round whose header lacks `bundle: attributed <port>` for the port the
  device's registry row names proves nothing about the candidate: every verdict in it is
  unproven, and the round is re-walked.
- **The account and the Home observation.** The header's `identity:` line (persisted
  rows) says whether the round ran on the entities and values the sheet was derived from —
  necessary, not sufficient: it does not see the key-value stores or every table. Its
  `home:` line is output, not identity: judge each Home figure against the sheet's derived
  Home figures (the number ladder), never against an earlier round's render. A figure that
  disagrees is the slice's intended change, a finding, or drift outside the identity's
  reach — recorded first, located second: before calling it `REAL`, compare the device's
  account key-value entries and unqueried account tables with the grounding copy
  (registry §Account identity). **Then name the drift's writer.** A walk leg, a fixture, a
  cleanup gap or the environment → the executor re-grounds. The candidate build — an
  `identity moved at launch` line in the header, a launch-time repair or migration, a
  write path the slice touched → it is the build's behavior, judged against the design
  like any other finding (`REAL` when wrong), never adopted as the new basis first. When
  the sheet derived no Home figures, an earlier round's `home:` line is never the
  expectation, but a change from it that no sheet predicts is a flag, located the same
  way.

### 3 · Disposition
- **Program packs** → the round section of **`ADJUDICATION.md`** in the pack folder is
  the ledger: tally as adjudicated with reclassification deltas · every item's word with
  cause / fix / pin · manifest delta classes · number-ladder verdicts · design
  dispositions · the blind review's findings and what was fixed · the **coverage-exclusion
  list** · the **anchor status view** · "Round N+1 re-walks Legs …".
- **The anchor status view (lane §7) is how a slice closes.** One line per required
  anchor: `proven-current` (this round, this candidate) · `prior-valid` (an earlier pass no
  later fix batch reached — say why) · `invalidated` (an earlier pass inside a later
  batch's reach; re-walk owed) · `excluded`. A PASS is evidence about one execution — the
  results header says which — not a property of the anchor id. Closure reads this view,
  never the latest tally.
- **The coverage-exclusion list (lane §4.5b) is yours to write, every round.** Closure
  criteria 4 and 5 cover the anchors the round REACHED, so what it did not reach must be
  named rather than implied: one row per unreached anchor — anchor id · the scenario
  consequences and figures it would have proven · the exact blocker
  (`BLOCKED-needs-fixture(<recipe>)` / `BLOCKED-on-prerequisite(<defect>)`) · what would
  unblock it. It is summarized on the status board and carried into the program's
  acceptance pack. **An exclusion is never a pass**, and a slice whose exclusions cover a
  load-bearing scenario stays open — say which, and why, either way. `PURPOSE.md` rows for audit slices (element · tool or process · purpose it
  claims · does it serve it · could it be more useful · verdict). `ask-ben` and extras
  beyond the frame become decision-ledger rows in the program plan.
- **Proven** → write the outcome into the owning ticket/board section, quoting the
  walker's evidence. **Walk results are Ben-owned**: record what a walker logged or Ben
  stated; never infer "not walked" from silence.
- **Unproven, and invalidated** → author `REWALK.md` per the pack contract, selected
  from the fix batch's **reach**, not its changed-file list: what is still unproven
  **plus every earlier pass whose surface, figure or state the batch touched** (a spacing
  fix reopens a capture; a shared amount helper reopens the number checks on every
  screen that reads it; a persistence change reopens save, reload, undo and their
  dependents). The do-not-re-walk list holds only evidence whose basis still stands. In a
  program, what you write now is the **draft**, from the batch as planned — the executor
  rewrites it from the batch as built, after that batch's review (lane §3 G9′), before
  any re-walk; and it says `round: allocated by the executor` instead of naming a results
  file (lane §7 *Round and file names*). A standalone pack names its next free round's
  file. Either way, fold in what this round taught (corrected labels, the working
  navigation path, fixture steps now known) so the next round starts smarter.
- **Defects that outlive the walk** → one ticket each in
  `agent-os/projects/billtap/backlog/inbox/YYYY-MM-DD-<slug>.md` — self-contained
  (repro path, evidence shot paths, the walk round), **no area/owner/priority** (the
  inbox contract). Fixing is separate work (`/design-fix-plan-v3` et al.) — never yours.
  In a program, **origin does not set scope** (lane §3): a defect inside the slice's
  authorized outcome goes to the fix batch however old it is; only defects outside that
  outcome are ticketed, and an existing ticket never satisfies an in-scope obligation.

### 4 · Report to Ben
The tally as adjudicated (with reclassification deltas called out) · confirmed defects
· designed-behavior rulings · the unproven remainder and whether a REWALK is authored ·
one recommended next action. Short — the ledger carries the detail.

## Hard rules
Never edit source. Never re-run the walk yourself (that's a `/device-walk-run`
dispatch). Never lower a verdict to reach done. Never commit.
