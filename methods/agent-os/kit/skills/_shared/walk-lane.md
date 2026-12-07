# The Walk Lane — proving a slice on device as part of shipping it

Loaded **in full, by path**, by `/implement-slices-fable-walk`, `/feature-walk-polish`,
`/walk-scenarios` and the `scenario-author` agent. Skills and packs link to this file;
they never restate it. Project law (tap calibration, Check-0, hazards, evidence format)
lives in the project's walk doctrine — for BillTap:
`agent-os/projects/billtap/workspaces/verification/doctrine/walk-doctrine.md` and
`environments.md`. This file is the *program-level* law that sits above one pack: how a
walk becomes part of a slice's ship criterion, who does what, what closes a slice, and
what every screenshot is judged against.

**Worked precedents.** The goal-planning walks
`verification/walks/goal_planning_s1_shell … s13_acceptance` (one pack per slice, rounds
until clean, `ADJUDICATION.md` as the ledger) and the What-If walk-and-polish plan
`workspaces/features/goals/whatif-walk-and-polish/design.md` §2.1, §4, §5, §7 (walk-first
slices, the number ladder, the purpose audit, the Preview menu).

---

## 0. The one rule

Own the accuracy of the **current verification basis**, not the completion of the script.
A scenario is a claim to test; an observation is evidence, not a diagnosis; an earlier pass
is reusable only while its basis still holds. Pick the next move from the uncertainty that
could change the result — refine the scenario, verify the oracle, build the fixture,
capture a discriminating observation, diagnose the mechanism, fix the code, or confirm
preservation — and never repeat a round when a different kind of evidence is what is
missing. Budgets stop work with the remainder named; they never turn missing proof into a
pass.

## 1. Roles and the token law

| Role | Who | Model | Does | Never does |
|---|---|---|---|---|
| Executor / author / adjudicator | main agent | Fable (or Opus) | grounds, builds, authors packs, adjudicates every verdict, disposes every finding, redesigns | drives the screenshot loop |
| Scenario author | `scenario-author` agent, **one per program, continued by name** | Opus | expands seed scenarios into complete consequence maps, number sheets, arms, fixture plans; proposes scenarios the plan missed; returns recipe requests | taps, edits source, decides dispositions, **spawns** (its census is traced inline from the scout evidence Fable hands it) |
| Walker | fresh `general-purpose` leaf per round | **Sonnet** | drives the program simulator, captures screenshots + verbatim copy, ticks manifests, records EXPECTED/OBSERVED/VERDICT/EVIDENCE | judges whether a delta is good, fixes, designs, spawns |
| Fixture hand | fresh `general-purpose` leaf | Sonnet | proves a `draft` recipe (`mode=fixture verify=draft`: apply · verify · cleanup) and reports; inside a program a `built` recipe is applied by the walker as legs of the round that needs it, never by a fixture dispatch ahead of it | improvises data changes |
| Diagnostic walker | fresh leaf, only on escalation | Opus | localizes a wedge or inconclusive control with beacons, CPU samples, console | ordinary proving rounds |
| Blind reviewer | fresh `general-purpose` leaf running the review skill | Opus | reviews each fix batch's exact snapshot comparison blind | sees the plan, the walk, or the rationale |
| Domain researcher | fresh leaf running the project's research skill (BillTap: `/research`, the benchmark questions as its missions) | Opus, web allowed | domain benchmark (what experts and top apps show) | product decisions |
| Scout | `fable-scout`, dispatched by Fable only | Haiku | mechanical recon: call sites, consumers, which selectors read an entity — including the consumer census the scenario author starts from | judgment |

**The walker captures for Fable.** A walk is dozens of images and mechanical navigation;
none of it needs Mythos-class judgment, and all of the judgment about what the images
mean needs it. Never invert this. Every dispatch carries the spawn ban verbatim: *"Do NOT
spawn subagents, background children, or scheduled wake-ups. Do your work inline and
return your result in your final message."* Every dispatch is model-pinned; a dispatch
without a pin under a Fable session bills as Fable.

## 2. Slice classes and shapes

Every slice is tagged at intake with a **class**:

- `backend-only` — no user-visible surface changes. Runs the base implement-slices loop
  untouched; no walk lane, no scenario author.
- `ui` — touches a screen, a component, copy, or a figure a screen renders. Walk lane
  mandatory.
- `audit` — an existing surface under walk-and-polish: its item list is *discovered* by
  the walk rather than given by the plan. Walk lane mandatory, walk-first.
- `ground` — a program's Slice 0, once, before any other slice's G1: the program
  simulator and the account basis every sheet derives from (§10 *Slice 0 grounds the
  account*). No build, no review; it closes when the registry row carries the program's
  port, snapshot directory, fingerprint and snapshot-copy path, and the recon inventory
  exists. A `/feature-walk-polish` plan's Slice 0 is this slice.

and a **shape**:

- **build-first** (the vehicle pattern): the plan says what to build; the walk proves it.
  Order: scenarios → pack → build → blind review → walk → adjudicate → fix batch → re-walk.
- **walk-first** (the What-If pattern): the walk finds defects, under-build and
  improvements; the build fixes; the re-walk proves. Order: scenarios → pack → walk →
  adjudicate (fills the item list) → build → blind review → re-walk.

## 3. The gate — every `ui` and `audit` slice (build-first order; walk-first runs G7–G8 before G5–G6, §2)

| Step | Who | Skill / dispatch | Gate to pass |
|---|---|---|---|
| G1 · Ground | Fable | base 2a inline; Haiku scouts for the mechanical questions, including the consumer census the scenario author will start from | premises verified; working set resolved to files + symbols; census evidence ready for G2 |
| G2 · Scenarios | `scenario-author` (Opus, continued by name) | `/walk-scenarios` with the slice's seed lines and the program's snapshot-copy path | `SCENARIOS.md` in the pack folder: consequence map, number sheet, arms, fixture plan, design expectations; gap proposals returned to Fable. **The sheet leaves G2 only on `basis: walk <copy id>` matching the program row's fingerprint, with no `pending-snapshot` row and every `assumed` line ruled** — a planning sheet (`bootstrap` or `shape-only`) is re-checked or filled here first |
| G3 · Recon (when labels are unverified) | Sonnet leaf | `/device-walk-run mode=recon area=<screens>` on the program simulator | verbatim screen inventory — packs script against what renders |
| G4 · Author the pack | Fable | `/device-walk-plan` with `SCENARIOS.md` as intake | `WALKS.md`: three lanes (§5), tiers, fixture audit, ≤ 35 ★ anchors, EXPECTED quoted verbatim from the scenario sheet and the oracles |
| G5 · Build | Fable | base 2b implement | slice tests green by path; typecheck differential-clean; lint and design-language ratchets zero-new. Walk-first slices skip G5 on round 1 |
| G6 · Blind review | Opus leaf | variant 2c / base 2d (`/review-with-risk`, the minimal handoff: the skill and the batch's changed files with one why line each) | no open P0–P2. Runs after **every** fix batch, not once per slice **[override of the base skill's depth rule]** |
| G7 · Walk round N | Sonnet leaf | `/device-walk-run <pack> round=<N> device=<UDID>` — after the §10 basis check, which runs before every dispatch; Fable allocates the round id and result names across both device roles (§10) | the round's results file and shots folder (names per §7 *Round and file names*), header binding the execution — including the bundle **attributed** to the program's port (§10) — tally, ≤ 5 anomaly lines |
| G8 · Adjudicate | Fable | `/device-walk-adjudicate` | `ADJUDICATION.md` round section (§7): every non-PASS verdict classified, every manifest delta classed, every design finding dispositioned, number ladder verdicts, the anchor status view, a **draft** `REWALK.md` from the planned batch's reach; tickets for what outlives the slice |
| G9 · Fix batch | Fable | variant 2b / base 2c on the adjudicated findings, after a fresh batch snapshot; redesigns under §6 | tests green → back to G6 with a fresh reviewer |
| G9′ · Finalize the re-walk | Fable | inline, after the batch's review is clean and the §10 basis check (a moved account or calendar runs re-ground → G2 → G4 first, so the reach is computed against the pack as it will be walked) | the reach recomputed from the batch **as built** — its final created/modified list, the deviation log, the review fixes folded into it, and every consumer of a contract, helper, store or figure it changed; every earlier pass inside that reach set `invalidated` in the anchor status view; `REWALK.md` rewritten from it. The G8 draft is a plan, not a reach |
| G10 · Re-walk | Sonnet leaf | `/device-walk-run` (REWALK.md is the script: the unproven obligations **and every earlier pass the fix batch invalidated**) | back to G8 until §4 holds |
| G11 · Close | Fable | variant 2e / base 2f | status-board row, contract ledger, deviation log, decision-ledger rows written; the next slice opens |

**Caps.** ≤ 35 ★ anchors per round — the cap bounds captures per round, not the slice's
decomposition: a slice whose contract must stay whole runs several bounded packs rather
than being split into pieces that hide a cross-surface dependency. ≤ 4 walk rounds per
slice, **counted per candidate**: a program round and the `device: clean` round that
walks the same candidate count as one (they share the round-id counter, not the cap).
Review depth: one cycle per fix batch, two when the batch touches a shared contract
or the slice is keystone. Fail-stop per the base skill.

**Escalate on the question, not the count.** When one more calibrated attempt can still
separate a mistap from a failure, take it within the cap. When what is unknown is
something a tap cannot show — was the event delivered, is a guard set, what state is the
surface in, is the JS thread servicing events — dispatch the **Opus diagnostic walker**
at once, with beacons. Never a third coordinate round on the same control, and never a
second proving round spent on a question the first already showed needs instrumentation.

**Origin does not set scope.** A `REAL` defect inside the slice's authorized outcome, or in
a dependency that outcome needs, is the slice's to fix whether or not it predates the
program — an `audit` slice's defects almost always do. An existing ticket prevents a
duplicate; it does not satisfy an in-scope obligation. Independent defects outside the
outcome are ticketed.

**Crashes are findings, not blockers.** The walker records time, last action and
screen, relaunches, and continues only the legs whose required state still holds — a leg
whose premise the crash destroyed is `BLOCKED-on-prerequisite(crash)`, never re-pointed. A
crash that repeats on the same action across two rounds is a defect for the fix lane; a
one-off is logged in the pack and in the environments hazards ledger as an observation,
not as a cause.

## 4. What closes a `ui` or `audit` slice — all must hold

1. **Tests.** Listed tests green **by path**; typecheck differential-clean with the exit
   code checked; lint and every design-language ratchet zero-new; boundary ratchets pass.
2. **Blind review clean.** No open P0–P2; P3s dispositioned. Every fix batch had its own
   fresh reviewer.
3. **Walk clean on the current candidate.** Every required anchor is `proven-current` or
   `prior-valid` in the anchor status view (§7) — nothing sits at `invalidated`. Zero
   `FAIL`, zero unproven `DEAD`, zero open `PASS-WITH-DEFECT`, nothing at
   `needs-evidence`; the only non-PASS verdicts left are `BLOCKED-needs-fixture` and
   `BLOCKED-on-prerequisite(<named>)`, each named on the status board.
4. **Numbers verified.** Every figure on **every anchor the round reached** passes the
   number ladder (§8) at L1 and L2; at L3 where a parity persona exists; L4 findings fixed
   or filed as product asks.
5. **Behavior proven.** Every consequence the scenario sheet names **for a reached anchor**
   was observed on its surface; every door reached was opened, verified and returned with
   state intact.
   **5b — coverage exclusions are enumerated, never implied.** A blocked arm cannot satisfy
   4 and 5 — that is why they say *reached*. Every anchor a named blocker kept the round
   from reaching is listed in the slice's **coverage-exclusion list**: anchor id · the
   scenario consequences and figures it would have proven · the exact blocker
   (`BLOCKED-needs-fixture(<recipe>)` or `BLOCKED-on-prerequisite(<defect>)`) · what would
   unblock it. The list goes in `ADJUDICATION.md`, is summarized in the status-board row,
   and **carries forward to the program's acceptance round**. A slice closes with
   exclusions; a slice never closes with exclusions *unstated*, and an exclusion is never
   a pass. If the excluded anchors cover a scenario the plan called load-bearing, the slice
   stays open — Fable decides that, and records the reason either way.
6. **Design judged.** Every element in the slice's manifests carries a design disposition
   (§6); no `regression` or `under-build` left open; every "ask Ben" row is on the
   decision ledger. Extras beyond the frame are never removed.
7. **Motion clean** on the slice's named transitions: each transition's recording and
   frames read against its motion line (§5) — a transition with no readable recording is
   unproven and goes on `REWALK.md`, never counted clean; JS thread verified alive on every
   leg; no new console warning.
8. **The bar is Apple-award; the closure is evidence.** The bar guides every judgment — a
   frame is the floor, and where a strictly better form exists it is designed and built
   under the Upgrade Test. What closes is the evidenced design obligations: hierarchy,
   legibility, interaction behavior, accessibility, register consistency, and the
   screen's stated purpose. A screen earns `keep` on evidence; a redesign is never
   manufactured to show effort.
9. **Write-backs done**: status-board row, contract ledger, deviation log, decision-ledger
   rows, inbox tickets for out-of-scope discoveries. Only then does the next slice open.

"Clean" is a walker's tally **plus Fable's adjudication** — never a tally alone
(citation-verified ≠ semantics-verified). A PASS is evidence about one execution under
one set of conditions, not a permanent property of an anchor id.

## 5. Three lenses — what every anchor is judged on

The pack asks the walker for the raw material of all three; the judgment stays with Fable.

| Lens | Walker captures | Fable judges against | Oracle |
|---|---|---|---|
| **Behavior** | the screen after each action; every surface the scenario's consequence map names, in the order named | the consequence map | scenario sheet (from the design's claims, canon, and code tracing) |
| **Numbers** | every rendered figure quoted verbatim, with the inputs visible on the same or a prior shot | the number sheet, L1–L4 | scenario sheet; kernel formulas with `file:line`; the parity harness |
| **Design** | `<anchor>-device.png` beside the frame id; the element manifest ticked present / absent / different-text / visually-off with the axis named (type size · weight · color · spacing · register · border visibility · shadow · radius · wash); a **screen recording** of each named transition (`xcrun simctl io <UDID> recordVideo`, started before the action, stopped after settle) with its frames, against the pack's **motion line** for that transition — start state, end state, and what would be wrong (a layout jump, a flash of empty or stale content, an element moving after settle, a double animation). Sequential screenshots cannot evidence motion | the frame where one exists; otherwise the design language, the feature's product brief, and a **noise budget** for the screen (how many cards before the decision figure; does the page answer the question it opened with; is anything restating what is already on screen) | mock frames · `docs/DESIGN_LANGUAGE.md` · product brief · domain benchmark |

## 6. Design dispositions and redesign authority

Every design finding gets exactly one disposition:

| Disposition | Meaning | Who may take it |
|---|---|---|
| `keep` | earns its place; reason recorded | Fable |
| `improve` | polish-level redesign built in this slice under the Upgrade Test (goals intact · strictly better · fits the codebase · fully built), frame or canon basis cited in the batch note | Fable |
| `explain-better` | the element is right, its copy or provenance is not; reworded, sourced | Fable |
| `better-feature` | the element under-serves its purpose; a stronger form is designed and built, or filed as a candidate slice when it exceeds the slice's budget | Fable, with a design note |
| `preview-value` | questionable, dev-looking, or contested: moved behind a dev-menu value, production default unchanged, recommendation recorded; **never removed** | Fable |
| `ask-ben` | a product direction, not a design call | decision-ledger row; Ben rules |

**Drastic redesigns ship as a switchable variant.** When a redesign changes the
shape of a screen (layout, ordering of the decision figures, a card retired from the
default view), the new form becomes the default **and the prior form is retained as a
dev-menu value labelled `(before)`**, so Ben can toggle before/after on device. The
`(before)` value is `__DEV__`-only, so it keeps nothing for production users: a card may
be retired from the default view only when everything it gave the user — its figure, its
explanation, its action, its door — is still reachable in the new default form. A
retirement that leaves any of those with no path in the production default is a
product-direction change (below), whatever the `(before)` variant keeps. In BillTap
the mechanism is the `uiVariants` group + `uiVariantStore` override, surfaced through the
surface's Preview pill (`src/components/workbench/dev/WorkbenchPreviewPill.tsx` is the
precedent) or the Variant Switcher dev screen; overrides are `__DEV__`-only and production
resolves shipped defaults. A feature without a Preview menu gets one as an early slice.
The `(before)` variant keeps the prior *form*, never a prior defect: both variants share
the repaired contracts.

**Product-direction changes** (a feature removed from the default, a new primary action, a
changed decision hierarchy the vision prescribes differently) are `ask-ben` rows first,
built after the ruling. Everything below that line is Fable's to decide and build.

## 7. The adjudication ledger — `ADJUDICATION.md`, one section per round

Every non-PASS verdict and every design finding is classified with one word:

- **REAL** — a defect: cause named in the code, the fix, and **the pin on the real
  runtime** (never only on a fake — a fake more lenient than the engine passes the tests
  the engine fails).
- **HONEST** — the engine was right; the copy or the script over-claimed. Reworded, or
  *script expectation withdrawn* with the reason.
- **KNOWN** — already ticketed, another owner; ticket cited.
- **DESIGN** — the frame or canon prescribes it; clause cited. Settled precedents are not
  re-litigated.
- **ARTIFACT** — a walker or environment artifact (LogBox band, hardware-keyboard
  poisoning, a reload push, a mistap the author *reproduced* by hand); recorded in the
  environments hazards ledger, not in the fix lane.
- **needs-evidence** — an observed discrepancy whose cause is not yet established: the
  facts so far, the open proposition, the obligations it affects, the next discriminating
  check. A pending word, never a closing one; it exists so no cause is invented to
  satisfy the ledger. A mistap nobody reproduced, a mismatch nobody located, a symptom
  that merely resembles a past artifact — all `needs-evidence` until a reproduction or a
  trace settles them.

**A number mismatch is recorded first and located second.** The wrong component may be
the device, the sheet's inputs, the fixture state, or the build; the item is `REAL` only
once the trace names the code, and when the sheet was wrong the sheet is corrected and
the author told — never the expectation silently loosened.

**The anchor status view.** Each round section carries one line per required anchor:
`proven-current` (this round, this candidate) · `prior-valid` (an earlier pass whose
basis no later fix batch touched — say why) · `invalidated` (an earlier pass inside a
later batch's reach; re-walk owed) · `excluded` (§4.5b). Closure reads this view, never
the latest tally.

**`REWALK.md` is selected from the fix batch's reach, not from its changed-file list.**
It scripts the unproven obligations *and* every earlier pass whose surface, figure or
state the batch touched: a spacing fix reopens a capture; a shared amount helper reopens
the number checks on every screen that reads it; a persistence change reopens save,
reload, undo and their dependents. Absence from the diff is not proof of independence.
The do-not-re-walk list holds only evidence whose basis still stands. **The reach is known
only once the batch exists:** G8 writes a draft from the planned fixes; G9′ recomputes it
from the batch as built — root-cause fixes that landed in a shared helper, the review's
findings fixed inside the batch, redesign deviations — and rewrites `REWALK.md` and the
anchor status view before any re-walk is dispatched. A re-walk dispatched on the G8
draft is dispatched on a guess.

**Round and file names.** Round 1 writes `RESULTS.md` + `shots/`; later program rounds
`RESULTS<N>.md` + `shots<N>/`. A `device: clean` round always carries its number:
`RESULTS<N>-clean.md` + `shots<N>-clean/`, `RESULTS1-clean.md` when it is round 1. Inside
a program the executor allocates `N` (§10) and `REWALK.md` never names a results file —
it says `round: allocated by the executor`.

Each round section also carries: the tally as adjudicated (with reclassification deltas),
the manifest delta classes (`prescribed` · `improvement` · `regression` · `under-build`),
the number-ladder verdicts per figure, the design dispositions (§6), the blind review's
findings and what was fixed, and "Round N+1 re-walks Legs …". `PURPOSE.md` (optional, for
`audit` slices) holds the purpose ledger: element · tool or process · purpose it claims ·
does it serve it · could it be more useful · verdict.

## 8. The number ladder

- **L1 · Internal consistency (on the shot).** Sums add up; deltas match; the same figure
  is identical everywhere it appears; rounding direction obeys the surface's law; units
  and date words are right.
- **L2 · Formula truth.** Each load-bearing figure is derived from its **governing
  contract** — the design's stated rule, canon, or the kernel where the kernel *is* the
  spec of record — with units, time basis and rounding explicit, and the implementation
  cited beside it so the sheet shows whether the code implements the contract rather than
  merely predicting what it prints. Where contract and implementation are one function,
  the row says `basis: implementation`: three agreeing readings of one wrong formula are
  one error, not a proof, and Fable weighs such rows accordingly. **Tolerance is the
  surface's own,** declared per figure: a rendered figure is **exact at its displayed
  precision** — the cents must match where cents are shown, the whole-dollar figure must
  match where whole dollars are shown (the formatter's rounding rule cited, so a floor
  rendered where the rule rounds is caught) — and a stated band appears only where the
  value is itself approximate (a figure the copy calls an estimate). A "±$1" band on a
  whole-dollar figure is not the surface's tolerance; it hides the rounding-direction and
  sum-of-rounded-parts errors L1 exists to catch. Every mode enforces the sheet's
  declaration; nobody invents precision the screen does not expose.
- **L3 · Engine parity.** The project's parity harness run over the walk account's own
  data (BillTap: `npm run test:qa-workbench` over the device-parity persona). A device
  figure that differs from the engine's settled result is a plumbing, staleness or
  formatting defect, not an engine one. Parity proves agreement with the selected engine
  result, not that result's truth — that is L2's job. Scope of parity is stated per
  program (some deep figures run over harness fixtures and are pinned by L1/L2 instead).
- **L4 · Semantic truth.** Does the sentence claim what the data supports? Scenario-blind
  reads say so; counts match what landed; a rule-of-thumb names its rule and basis. Fable
  judges; a Sonnet trace settles what cannot be read off the code; product-shaped
  disagreements become decision-ledger rows.

## 9. The scenario contract (summary; `/walk-scenarios` is the method)

`SCENARIOS.md` in the pack folder, one entry per scenario, each with a stable id:

```
### S-<slug>-<n> · <one-line intent>           tier T0|T1|T2|T3 · lens B/N/D
Persona / preconditions: <account state named against the fingerprint>
Action: <what the user does, at intent level — the pack turns it into taps>
Consequences (in walk order):
  - <surface>: <what changes, quoted where copy is known, with the source file>
  - …
Numbers: | figure | basis contract|implementation | derivation (rule or formula + file:line) | expected | tolerance (the surface's) |
Design expectations: frame <id> | no frame — judge against DL §… + brief clause …
Fixture plan: <device> · <method: app-side T1 | recipe <name> T3 | wanted-unbuilt → BLOCKED-needs-fixture>
Labels: verified | derived | assumed — per line
```

The sheet's frontmatter names its basis — `walk <copy id>` (the program's snapshot copy,
§10), `bootstrap <date>` (a planning copy) or `none — shape-only` — and only a `walk` sheet
matching the program row's fingerprint, with no `pending-snapshot` row and every
`assumed` line ruled, may be compiled into a pack (G2).

Consequence maps must cover **every surface that reads the entity**, found by tracing the
selectors, stores and queries that consume it — not by memory of the app. Expected values
are derived, never estimated; anything not derivable is labelled `assumed` and Fable
decides whether it may be an EXPECTED at all. Scenarios earn their place by
discriminating: the sequences that separate correct behavior from its plausible mistakes
(save versus cancel · a late result after the selected entity changed · failure, retry,
relaunch) are worth more than further anchors on the golden path.

## 10. The program simulator law — one simulator per program

- The executor **boots one dedicated simulator at Slice 0** (class `ground`, §2) and every
  walker dispatch across every slice and round names that UDID. No new simulator per
  slice. Torn down (shutdown, kept for evidence) only when the program closes and Ben says
  so.
- Built in the project's required order (BillTap `environments.md` §Program simulators:
  create · hardware-keyboard preference applied before any typed text · boot **with** the
  window · install the dev build · launch once · terminate · **copy the source account
  into the container** · relaunch · one-digit keypad check). The source account is the
  device the plan names (default: the developer's dev-data device) — read, never written.
  **An account is every store the app persists, not only its database:** the database by
  `sqlite3 .backup`, and the key-value stores (BillTap: `Documents/mmkv/` and
  `Library/Application Support/com.billtap/RCTAsyncLocalStorage_V1/` — the account keys
  `src/database/accountResetKvDispositionManifest.ts` dispositions live there) by `ditto`
  into emptied destination directories (`ditto` merges; a store the source lacks must not
  survive), with the app terminated on **both** devices for the key-value copy. A
  database-only copy is a different account. Registered in `environments.md` under `sim-<program-slug>` with
  UDID, build date, source account and date, **Metro port and snapshot directory** (both
  program-exclusive — see the quiet-bundle bullet), and the **fingerprint and
  snapshot-copy path** (next bullet).
- **Slice 0 grounds the account.** With the app terminated, the executor takes a
  read-only copy of the program simulator's stores into a **dated** folder of the ground
  pack, `verification/walks/<program>_w0_ground/copy-<date>/` (BillTap:
  `billtap-v2.device-copy.db` by `sqlite3 .backup`, plus `kv/` by `ditto` in the
  registry's layout; `copy-<date>-2`
  on a second copy the same day). The **program fingerprint** is the project's
  **account-identity query** run over that copy (BillTap: `environments.md` §Account
  identity — counts and key rows of the persisted account), dated. It goes on the
  program's registry row beside the copy path, and it — never the registry's dev-device
  fingerprint — is what every program pack's preflight checks and every scenario sheet's
  `basis: walk <copy id>` names. Then a Sonnet `mode=recon fingerprint=record` round over the
  feature's screens, Home always, records the screen inventory and Home's verbatim
  headline figures as the first **Home observation**. **Identity is persisted, never
  rendered:** Home's figures are outputs the slices may change on purpose, so they are
  judged against the sheets' derived expectations (§8) and never verify the account — a
  candidate's own render recorded as its reference would pass whatever it prints. The
  query runs on copies only (a live device is `.backup`-ed first) and reads them as
  immutable files — the registry gives the exact commands. **Identity is necessary, not
  sufficient:** it projects the account's entities and values, not every table or the
  key-value stores, so a figure that disagrees with its sheet is still recorded first and
  located second (§7), with drift outside the identity's reach among the candidates.
  **A located drift is attributed to its writer before anything else happens:** written by
  a walk leg, a fixture, a cleanup gap or the environment → re-ground; written by the
  **candidate build** (a launch-time repair or migration, a write path the slice touched)
  → it is the build's behavior, judged against the design like any other finding (`REAL`
  when wrong), and never adopted as the new basis by a re-ground until that judgment is
  made. A `REAL` candidate write is fixed in code and then **restored out of the device**
  from its current copy (the registry's restore procedure) — the fix does not undo what
  the faulty build already wrote — and the identity must equal the row again before the
  re-walk. The walker takes identity before and after the candidate launches, so a
  difference between the two is the candidate's launch-time write; for that to hold, the
  app stays terminated from the basis check through the re-snapshot until the walker
  launches it. The copy folder's name
  (`copy-<date>` or `copy-<date>-<n>`) is the **copy id**: sheets name it as their basis,
  packs in their header, and staleness is judged on it, never on a date — two re-grounds
  can share a day.
- **Re-grounding — checked before every walker dispatch, not only at G2.** Before any
  round is dispatched (a first walk, a re-walk after a fix batch, a clean round, the
  acceptance round) and at every G2, the executor runs the identity query against the
  program simulator and compares it with the program row, and asks whether the calendar
  has passed a date the pack's figures depend on ("3 days late", "until Sep 20", a month
  window). When the identity moved, first name the writer: a round, a fixture, a re-seed
  or a cleanup leg that left an entity behind is the account moving; a change no walk
  action explains — above all one the last round's `identity moved at launch` line shows
  — is the candidate's write and goes to adjudication as build behavior, not into a new
  basis. When the account or the calendar moved: re-take the copy into a new dated
  folder and re-record the fingerprint → re-issue the sheet through G2 → rewrite the pack
  through G4 → and, after a fix batch, finalize `REWALK.md` (G9′) against the rewritten
  pack → only then dispatch. Earlier copies stay: a closed round's evidence stays bound to
  the copy and fingerprint its header names. Every sheet and pack that will be **walked
  again** — the next slice, a reopened slice, the acceptance pack — takes the same route;
  a walker handed a pack whose copy id the program row no longer records stops with `pack
  basis stale`. **A clean round checks the clean device separately, after it is claimed,
  booted and pointed at the program's port** (the device rests shut down, and may be held by another program): its
  identity against the clean row's recorded zero identity. A clean device that no longer
  matches is **erased, never re-grounded** — shut down, `xcrun simctl erase`, boot with its
  window, install, point, launch once, terminate, and the query must equal the recorded
  zero identity again — unless an erase reproduces the same non-zero identity, which makes
  it the candidate's first-launch seeding: build behavior, adjudicated, and the clean
  record re-written only with that ruling cited; a non-zero
  identity is never written onto the clean row. **Fixtures live inside the round that needs them**: a recipe is applied as that
  round's own scripted legs (backup first, cleanup last), never by a separate dispatch
  ahead of it — a fixture applied beforehand would fail the round's identity check or force
  a re-ground to the fixture state and back. The only standalone fixture dispatch is a
  `verify=draft` run, which cleans up after itself.
- **Never the developer's dev-data device.** The program simulator holds a copy; T3 legs
  may write to it when the pack says so; re-seed (every persisted store, as above) between
  rounds only when a pack requires it, record the seed, and re-ground.
- **The zero-data exception.** Absence arms (no paycheck, no bills, first-run, stale
  baseline) cannot run on a device holding a data copy, and wiping the program simulator
  to reach them would destroy the state every other leg needs. So they run on the
  project's registered **clean device** — as their own dispatch, their own round, and
  their own `RESULTS<N>-clean.md` + `shots<N>-clean/`, never mixed into a program round.
  The pack tags such legs `device: clean` in their header, the walker is dispatched with
  that device's UDID for that round only, and the status board names both devices. This is
  the **only** device other than the program simulator a program round may touch, and a
  pack that mixes both devices in one round is malformed. **A clean round is bound to the
  same candidate.** The clean device is shared across programs, so the executor first
  **claims** it on its registry row (`claimed: <program> round <N>`; a row claimed by
  another program is not yours — wait or ask), boots it (`xcrun simctl boot <UDID>`, then
  its window attached with `open -a Simulator --args -CurrentDeviceUDID <UDID>`; it rests
  shut down), points it at the program's port
  (`xcrun simctl spawn <UDID> defaults write com.billtap RCT_jsLocation "localhost:<port>"`
  — a bare `defaults write` writes the Mac's defaults and leaves the device on 8081), and
  the walker's preflight **attributes** the launch (next bullet) and checks the device's
  own zero-data identity on the clean row, not the program account's (the executor records
  it the first time any program claims the device after a first launch). Afterwards the executor removes
  the pointer (`xcrun simctl spawn <UDID> defaults delete com.billtap RCT_jsLocation`),
  shuts the device down and releases the claim.
- **Attribution — which Metro served the bundle.** React Native drops `RCT_jsLocation`
  whenever that packager does not answer `/status` at launch and silently loads from the
  default 8081 guess (`RCTBundleURLProvider.mm`, `packagerServerHostPort`). A 200 from the
  port's `index.bundle` proves only that Metro is up. Attribution is: the port's
  `curl -s http://localhost:<port>/json` target list, read before and after the
  terminate + launch, gains a target for this device (named by its `deviceName` where the
  runtime reports one), and 8081's list gains none for it. No attribution, no round — the
  walker stops and reports; the results header records `bundle: attributed <port>`.
- **One round, one execution.** The executor allocates the round id and result names
  (`round=N`; `RESULTS<N>` or `RESULTS<N>-clean`, §7 *Round and file names*) across both
  device roles so the two suffixes never collide; the walker verifies the allocation and
  never derives a competing one. The results header binds what makes a pass reusable —
  round id · device and role · port and its attribution · snapshot build · installed app
  build when a native change moved it · `node_modules` clone when a lockfile change moved
  it · starting fixture state · scenario-sheet revision — and only what is material to the
  scenario: a static capture needs no clock line.
- **Quiet bundle, allocated per program.** Each program is served by **its own Metro on
  its own port from its own frozen snapshot directory**, so Fable can keep building while
  a round runs *and* two concurrent programs cannot disturb each other's bundle. A shared
  port or a shared snapshot path is the hazard this rule exists to prevent: one program's
  re-snapshot would swap the bundle under another program's running walk. At Slice 0 the
  executor allocates `port` (**8083**, then 8084 … first free — 8082 belongs to the shared
  `walk-metro` entry and is never a program's) and
  `snapshot_dir` (`/private/tmp/billtap-walk-snapshot-<program-slug>/`), adds the matching
  launch entry, and records both in the program's `environments.md` row — which is also
  how the walker resolves the port for its preflight and its console bridge. Re-snapshot
  before each round — with the program simulator's app terminated, so the push cannot
  reach it — and confirm the port answers `/status` with `packager-status:running`
  (the check React Native itself makes at launch); record the snapshot's build in
  `RESULTS<N>`. A frozen source directory is not a frozen execution: `node_modules` is an
  **APFS clone** taken into the snapshot (`cp -cR`; a symlink into the live checkout does
  not resolve under watchman), and the re-snapshot `rsync` never refreshes it — so a
  lockfile change since the clone means **re-clone**, and a native change means
  **reinstall**, each recorded in the header. Without a snapshot Metro, Fable
  makes **no writes under the project root** while a walker drives — the pack folder is
  the walker's one exception.
- The tool's `text` action stays banned on walk devices where the project says so; digits
  are tapped on the on-screen keypad.

## 11. Write containment

The lane writes only to: the pack folder under the project's `verification/walks/`
(`WALKS.md`, `SCENARIOS.md`, `REWALK.md`, `ADJUDICATION.md`, `PURPOSE.md` by the author;
`RESULTS<N>.md`, `shots<N>/`, `FIXTURE.md` by leaves) · the program workspace (plan,
status board, decision ledger, product brief, domain benchmark, scenario ledger, author
state) · `environments.md` registry rows · fixture recipes in the project's
`verification/doctrine/fixtures/` (Fable authors them as `draft`, a fixture leaf's
`verify=draft` run proves them, and Fable marks them `built` from that evidence; the
scenario author *requests* a recipe in its return and never writes one) · backlog tickets in
`<agent-os>/projects/<project>/backlog/inbox/` · the program's own Metro launch entry in
the project's `.claude/launch.json` (added beside the shared entry, never editing another
program's or the shared one) · the program's snapshot directory outside the repo. Never
into the application repo's `docs/`.
Application source changes are the slices' own working sets, review-scoped to their exact
snapshot comparisons as the base skill requires.

**What the project must provide** before the lane can run (the kit ships
`/device-walk-plan`, `/device-walk-run` and `/device-walk-adjudicate`): a walk doctrine
and an environments registry at the paths those skills load; a fixtures folder carrying
the recipe contract; a dev-menu variant mechanism; and a parity harness — or an honest
statement that L3 does not exist for this project.

## 12. Status board row (one per slice, in the program plan)

```
| Slice | Class·shape | Pack | Rounds | Tally (adjudicated) | Review cycles | Open (named) | Coverage exclusions (§4.5b) | State |
```

State vocabulary: `not started` · `scenarios` · `authored` · `building` · `walking rN` ·
`adjudicating` · `fixing` · `BLOCKED-on-prerequisite(<named>)` · `BLOCKED-needs-fixture`
· `CLOSED <date>`.

## 13. What the lane must get right — paired cases

The lane is tested on distinctions, not vocabulary: each pair looks alike and demands a
different response. Grade against real observations and code results, never against
whether the right words were emitted.

| Case | Required distinction |
|---|---|
| An earlier PASS sits inside a shared-helper fix's reach; another does not | re-walk the first; keep the second as `prior-valid` with the reason |
| The G8 draft predicted a batch's reach; the built batch's root-cause fix landed in a helper the draft never named | re-walk from the batch as built (G9′); the draft is not the reach |
| A sheet derived from the program's Slice 0 copy; another from a planning copy nobody re-checked | quote the first; the second goes back to G2 before any pack quotes it |
| Device, number sheet and parity all agree on a `basis: implementation` figure | weigh it as one reading, not three; check the contract |
| An absence arm ran on the program candidate; another pulled the live 8081 bundle | accept only the attributable one — a 200 from the port proves neither |
| A control fails on an input artifact; another looks identical and is an app defect | establish the cause; never inherit the historical word |
| A pre-existing defect sits inside the authorized audit; another is unrelated | fix the first; ticket the second |
| A fixture completes; another crashes before its cleanup leg | restore or quarantine in both, recorded, no improvised writes |
| The terminal review finds a new material P2 | reopen its obligation; bookkeeping does not close it |
| A clean audit needs no source change | close on the evidence; manufacture no batch and no redesign |
