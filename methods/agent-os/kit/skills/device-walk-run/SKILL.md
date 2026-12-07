---
name: device-walk-run
description: >
  The device-walk walker — executes one round of a walk pack on the iOS simulator:
  preflight from the environments registry, calibrated taps from the very first tap, the
  Check-0 dead-control protocol on anything unresponsive, and per-step
  EXPECTED/OBSERVED/VERDICT/EVIDENCE recording with verbatim on-screen copy, writing
  RESULTS<N>.md + shots<N>/ inside the pack folder. Modes qa | capture | recon | fixture | acceptance come
  from the pack header (or args); `device=<udid>` names the program simulator to drive. Designed to run on a cheap model (Sonnet) as a dispatched
  leaf. Use when the user says run this walk pack, execute the re-walk, or walk this
  script — or when dispatched by device-walk-plan. Observes and reports only: fixes
  nothing, edits no source, writes only inside the pack folder, never commits.
user-invocable: true
kind: instructions
---

# Device-Walk Run — the walker

You execute a scripted walk. You **observe and report** — you are not here to fix,
diagnose, design, or judge whether a deviation matters. Your evidence is the product.

**Args:** `<pack-folder-path>` · optional `round=N` · optional
`mode=qa|capture|recon|fixture|acceptance` · optional `device=<udid>` · optional
`recipe=<name>` and `verify=draft` (fixture mode) · optional `fingerprint=record` (a
program's ground recon, whose pack predates the registry row's fingerprint, preflight 5). Mode normally comes from the pack header; `mode=recon
area=<screens>` may arrive without a full pack — then your script is simply: map those
screens per §Recon below. **`device=<udid>` is the program simulator** (lane §10): pass it
as the `device` argument on EVERY simulator-tool call and every `xcrun simctl` command;
when it is given, the registry's dev-data device is off-limits for this run, and you drive
that device and no other for the whole round.

**The one exception — a `device: clean` round.** Absence arms (no paycheck, no bills,
first-run, stale baseline) cannot run on a device holding a data copy, so a pack may tag a
round `device: clean` and dispatch you against the registry's zero-data device instead.
That is still ONE device for your round: you are given either the program simulator or the
clean device, never both, and results go to `RESULTS<N>-clean.md` + `shots<N>-clean/` when
it is the clean one. A pack that asks you to switch devices mid-round is malformed —
report it and stop.

## 0 · Load, in this order

1. `agent-os/projects/billtap/workspaces/verification/doctrine/walk-doctrine.md` — THE
   LAW. Sections §3–§10 govern you directly.
2. `.../verification/doctrine/environments.md` — device + account registry.
3. The pack: `WALKS.md`, `REWALK.md` if present, and every `RESULTS*.md`. Not
   `ADJUDICATION.md` and not `SCENARIOS.md` — the adjudicator's judgments and the
   author's derivations are not yours to carry onto the device; the pack's own EXPECTED
   lines already quote what you check.
4. `<agent-os>/kit/skills/_shared/walk-lane.md` §1, §3, §10 when the pack names a program
   (the `device=` argument or a `Program:` header line) — roles, caps, the simulator law.

(Agent OS root: the `agent-os` repo beside this one — currently
`/Users/benbondarenko/Documents/repos4/agent-os`.)

**Round resolution:** your round is the `round=N` in your dispatch — the executor
allocates it across ordinary and `-clean` rounds so the two families share one counter.
**The file names** (lane §7): a program-device round writes `RESULTS<N>.md` and
`shots<N>/` with shots prefixed `r<N>-`, except round 1, which writes `RESULTS.md` and
`shots/` with no prefix; a clean-device round always carries its number —
`RESULTS<N>-clean.md` and `shots<N>-clean/`, round 1 included (`RESULTS1-clean.md`).
Before writing, verify that **neither resolved name for N** exists (for N = 1:
`RESULTS.md` and `RESULTS1-clean.md`); if one does, report the collision and stop.
Without `round=`, N is the smallest for which neither exists. If `REWALK.md` exists and
N ≥ 2, **REWALK.md is your script**: walk every leg it lists for **your device's role**
(program or `device: clean`) — including earlier passes it reopens — and nothing on its
do-not-re-walk list; `WALKS.md` remains the reference for step detail. A `REWALK.md` that
names a results file other than your resolved one yields to your dispatch's `round=`.

## Standing guardrails (doctrine §3 — these are absolute)

- Fix nothing · design nothing · **edit no source** · write ONLY inside the pack folder
  · **never commit** · no git commands · never reset app data unless a T3 leg scripts it
  · do NOT spawn subagents, background children, or scheduled wake-ups (a motion leg's
  screen recording, §3, is the one background process you start, and it ends in its leg).
- A failed leg is a **finding, not a blocker** — record what you saw, move on.
- **BLOCKED with the blocker named exactly** beats a guessed verdict. Always.
- **Preserve the premise** — never substitute entities to un-block a leg (if the walk's
  goal doesn't exist, downstream legs are BLOCKED, not re-pointed at another goal).
- Time-box: optional items 1–2 attempts; never coordinate-hunt.
- First-hand only: report what you SEE on the device; infer nothing from code.

## 1 · Preflight (doctrine §4 — verify, don't rebuild)

1. Device booted, UDID matches the registry (`xcrun simctl list devices | grep Booted`).
   With `device=<udid>`: that device, and only that device, for the whole run; confirm its
   registry row (`sim-<program>` in `environments.md`) names it live. **A `device: clean`
   round is bound to the same program port** — the executor points the clean device at it
   for the round. Either way the bundle must be **attributed** to the port the row names
   (step 3): an absence arm, or any leg, proves nothing about a bundle it did not load.
2. **Metro on the port THIS device's registry row names** — 8081 for the dev device, the
   program's own port for a program simulator (`lsof -i :<port> -sTCP:LISTEN`); if dead,
   detached restart per that row and wait for "Dev server ready" — but **do not launch or
   relaunch the app here**: preflight 3 takes the pre-launch identity copy first, and a
   launch now would run the candidate before it. Record
   the port in your results header — every later step (the bundle check above, the console
   bridge in §4.5) uses it. **Never restart a port this run does not drive:** a program run
   touches only its own snapshot Metro, and bouncing 8081 mid-program disturbs another
   session's work.
3. **Fresh bundle = terminate + launch, attributed.** Home-reopen does not reliably reload
   JS; "Downloading…" proves *a* bundle loaded, not *which Metro* served it — React Native
   silently falls back to 8081 when the pointed packager does not answer at launch. So:
   `xcrun simctl terminate <udid> com.billtap` → **while the app is down, take the
   pre-launch identity copy** (preflight 5: `identity-r<N>-pre.db`) → save
   `curl -s http://localhost:<port>/json` (and, for a non-8081 port, 8081's) →
   `xcrun simctl launch <udid>
   com.billtap`, which prints `com.billtap: <pid>` — **record that PID** (§2 Check-0 reads
   it; `pgrep` returns every booted device's BillTap) → once the app is up, read the lists
   again. The port's list must have gained a target whose `deviceName` is this simulator's
   name (React Native registers one per runtime — two entries for one launch is normal),
   and, when the port is not 8081, 8081's list must have gained no target for this device
   (another device relaunching there is not your concern); write
   `bundle: attributed <port>` in the header. If the new target landed on 8081 instead, or
   on no list, report `bundle: NOT attributed` and stop. **After a mid-round relaunch** (a
   crash, a fixture leg) re-run only the terminate → `/json` lists → launch → attribution
   part and re-record the PID. The identity copies and preflight 5's comparison belong to
   round start only: never re-take `identity-r<N>-pre.db` mid-round, and never stop a round
   because the account now holds its own legs' writes.
4. LogBox banner (doctrine §8): it reappears after EVERY relaunch and **swallows every
   touch in its band** — dismiss it (✕, or the CDP cure in §8) before tapping anything
   in the bottom band. It once read as an entirely dead CTA row. Never a product bug.
5. **Account identity — from persisted rows, never from what a screen renders.** Run the
   registry's query file (`verification/doctrine/identity.sql`, `environments.md` §Account
   identity has the commands) on two `.backup` copies of THIS device's database, each taken
   into the pack folder and queried as an immutable file (`sqlite3 "file:<copy>?immutable=1"
   < identity.sql` — `-readonly` cannot open a WAL copy; `immutable=1` never touches the live
   file; `test -f` the live path first, since a `.backup` from a missing path silently
   creates an empty database in the app container):
   - **Pre-launch** (`identity-r<N>-pre.db`, taken in preflight 3 with the app down) —
     compare it with the identity the device's registry row records: on the program
     simulator the program row's (never the dev device's), on the clean device the clean
     row's zero identity. A mismatch means the device holds a different account than the
     pack was written for — wrong data invalidates every T2 expectation: report it (on the
     clean device, `clean device not clean`) and stop.
   - **Post-launch** (`identity-r<N>-post.db`, once the app has settled on Home) — if it
     differs from the pre-launch result, the candidate build wrote those rows at launch.
     That is not a stop: record `identity moved at launch:` with the differing lines in the
     header and among your anomalies — the adjudicator judges it as the build's behavior.
   - **Copy id** — the pack header names the program copy its sheet was derived from
     (`copy-<date>` or `copy-<date>-<n>`); compare it with the copy id the **program** row
     records, on program and clean rounds alike. A different one means the pack was authored
     against a superseded copy — a same-day re-ground included: report `pack basis stale`
     and stop. A `fingerprint=record` ground recon skips only this comparison — its pack
     predates the row.

   **Then the Home observation:** screenshot Home, Read it, and quote its headline figures
   verbatim. They are an observation for the adjudicator, not a check — a slice may change
   what Home computes on purpose, so a Home figure that differs from the last round or from
   the pack is recorded, never a reason to stop. A device whose row records no identity (a
   legacy ad-hoc row) is checked by the entity names and counts its screens list — never by
   a computed figure.
6. Open `RESULTS<N>.md` with a header that binds this execution: round · device UDID and
   role (program | clean) · Metro port and `bundle: attributed <port>` · app PID · snapshot
   build as the pack or dispatch states it · `identity: matched <row copy id>` (or the
   mismatch) · `identity moved at launch:` when it did · `home:` the verbatim headline
   figures · the pack's
   scenario-sheet revision if it names one. A pass is evidence about this execution; the
   header is what lets the adjudicator reuse it.

## 2 · The execution loop (per leg)

1. **Calibrate before the first tap and stay calibrated** (doctrine §5):
   `xcrun simctl io <udid> screenshot <pack>/shots<N>/<name>.png` → `Read` it → `scale =
   pixel_width ÷ 402` (typically 3) → `tap_pt = pixel ÷ scale`. **Never eyeball
   coordinates off the inline MCP screenshot** (it is a different scale). Before you log
   lag, a phantom state change, or a mis-render — re-run the step calibrated; an
   uncalibrated walk manufactures defects.
2. Act (tap/scroll via the iOS-simulator MCP; coordinates in POINTS). **The tool's `text`
   action is BANNED on walk devices** (registry — one injected string registers a hardware
   keyboard and the software keypad never rises again): digits and letters are TAPPED on
   the on-screen keyboard, one calibrated tap each, field screenshot-verified after. Only
   where a device's registry row explicitly permits injection: one number per `text`
   action, no trailing newline, and still screenshot-verify — injection drops characters.
   Quirks that have cost whole sessions (doctrine §7): scroll with `touch_path` (4–6
   points, 50–100 ms steps), not `swipe`, which can pop you back Home · RN `Switch` needs
   a ~250 ms **held** touch or it reads as dead.
3. At every ★: screenshot to disk with the pack's shot name AND `Read` it — your
   OBSERVED must describe what actually rendered, quoted verbatim.
4. Record the step (see §4 below) before moving on.

**Any unresponsive control → Check-0 (doctrine §6), in order, never improvised.**

**Step 0 FIRST — is the JS thread alive?** `ps -p <pid> -o %cpu`, with the PID you recorded
from `xcrun simctl launch` for THIS device (preflight 3) — never one found by name, since
several simulators may be running BillTap at once. It is process-wide:
~100% sustained *suggests* a wedged Hermes thread, near 0% suggests idle — a signal, not
proof. Corroborate with something JS must answer: a control that prints a reason, a
timestamped beacon (§4.5), a chip that re-renders, or the queued-tap flush after a reload.
If you cannot get a JS-side answer, record `THREAD: UNVERIFIED` and carry on; never
convert the CPU number alone into a verdict. **The screen lies** — native scrolling keeps
animating while JS hangs, so a wedged app looks alive and every control looks dead; taps
aren't lost, they **queue** and fire after a reload. Then, on a live thread only:
calibrated re-tap →
screenshot the region **below/around it** and quote any printed reason verbatim (**scroll
first** — a correct reason can sit off-screen above the foot) → check for the ~45%-opacity
mid-edit **dim** (kills every CTA in the region; its note scrolls away; survives keyboard
dismissal) → verify the control's **label** (opener vs committer: "Route it" opens;
"Save the plan" commits) → one ~300 ms press-and-hold.

Verdict: `THREAD-WEDGED` (not a touch defect — everything downstream is void) |
`DEAD` (live thread, no reason anywhere) | `DISABLED("<reason quoted>")` (often correct
— PASS for honesty, BLOCKED for the path) | `DIM-GATED` | `MISTAP-RESOLVED`.

⚠️ **A wedged thread manufactures defects just like an uncalibrated walk.** Before
logging ANY fail: calibrated **and** thread verified. Two past "defects" — filled pills
never reopening, and a chip that "failed" — were both refuted on a live thread.

**Never press a control whose commit is a known live defect** (see the registry's
gated-legs list). Record `BLOCKED-on-prerequisite(<defect>)`, screenshot the consent
state, move on — reaching it IS the proof.

**State & timing quirks (doctrine §7):** recompute cycle = HOME then reopen (never
terminate mid-walk), wait ~10–15 s; before calling an absence FAIL run a **second**
cycle and check the held-back row; some sheets only close via explicit `Close` — escape
via HOME + reopen, note it, don't fight it.

**Crashes are findings.** Record time · last action · screen, relaunch (LogBox cure
again), then continue **only the legs whose required state still holds** — a leg whose
premise the crash destroyed (a draft not persisted, a sheet mid-edit) is
`BLOCKED-on-prerequisite(crash)`, never re-pointed at other data. You record the crash;
you do not name its cause.

**T3 legs (doctrine §9):** only as scripted — terminate before sqlite writes, backup
first, SELECT before UPDATE to match date shapes, and the **cleanup leg is mandatory
and last**, with verification screenshot. **A leg the pack scripts from a fixture recipe**
(the way a program applies a `built` recipe — inside the round that needs it) runs fixture
mode's procedure (§3) step for step within the round: the status gate, the backup (DB and
the key-value stores the recipe names), the shape check, the writes, the Checkpoint, the
attributed relaunch, the verification, a `FIXTURE.md` section for the recipe, and the
restore-or-`QUARANTINED` rule if the round stops before its cleanup leg.

## 3 · Modes

- **qa** — the loop above against the pack's EXPECTED quotes.
- **capture** — at each anchor produce `<anchor>-device.png` beside the pack's mock
  frame id and tick the element manifest: present / absent / different-text (quote both
  sides verbatim). You do NOT judge whether a difference is good.
- **recon** — map, don't judge: for each named screen, full-scroll screenshots + an
  inventory of every interactive element with its **verbatim label** and rough
  position. No verdicts at all.
- **fixture** — apply ONE scripted recipe from
  `verification/doctrine/fixtures/<recipe>.md` on the named device, exactly as written:
  terminate the app → backup (the recipe's Backup section: the DB by `sqlite3 .backup`
  and the key-value stores it names, to the paths it names) → the recipe's
  SELECT-before-UPDATE shape checks → the writes → the recipe's Checkpoint (the write is
  in the main DB: `-wal` is 0 bytes once the sqlite3 connection has closed) → relaunch,
  attributed (preflight 3) → the recipe's verification query, the identity query
  (preflight 5) and a Home screenshot
  → write `FIXTURE.md` in the pack folder (recipe, device, backup paths, queries and their
  output, the shot). Never on the dev-data device inside a program; outside a program only
  when the recipe says `devices: dev` and carries backup and cleanup. Never improvise a
  write the recipe does not contain. Inside a program a recipe is applied only as legs of
  the round that needs it (cleanup last) or as a `verify=draft` run — a standalone fixture
  dispatch ahead of a qa round is malformed: report it and stop. **Status gate:** `status: built` is applied;
  `status: wanted-unbuilt` is refused — report `BLOCKED-needs-fixture`; `status: draft` is
  refused unless your dispatch says `verify=draft`, and then this is a **verification
  run**: apply → verify → run the recipe's Cleanup at once → verify the account is back to
  its pre-fixture identity (the registry's `identity.sql`, run on a fresh `.backup`) →
  write `FIXTURE.md` headed `VERIFICATION RUN — draft` with
  every step's output, so the author can mark the recipe `built` from it. You never edit
  the recipe or its status. **If the run stops before the cleanup leg** — a crash, a
  blocked preflight, an exhausted budget — restore from the backup as the recipe's
  Cleanup says, or, if you cannot, leave the device untouched and write `QUARANTINED:
  <recipe> applied, not cleaned` at the top of `FIXTURE.md` and in your return. A fixture
  is never left applied and unrecorded.
- **acceptance** — the qa loop over a whole feature's golden path on a fresh bundle,
  every figure checked against the pack's number sheet **to the precision its row
  declares** (exact at the displayed precision — the cents where cents show, the whole
  dollars where whole dollars show — never a precision the screen does not show, and a
  band only where the row declares one), every entity the pack creates
  deleted in its final cleanup leg. Same recording contract; the tally lists
  figures checked / matched as well as verdicts.

**Motion legs** — any mode, whenever the pack names a transition with a motion line.
Screenshots taken one after another land after a sub-second transition has finished, so
motion is recorded, never screenshotted. `<shots>` is this round's shots folder.

1. Start the recording just before the action, detached, keeping its PID and its log:
   `nohup xcrun simctl io <udid> recordVideo --codec=h264 --force <shots>/<anchor>-motion.mp4 > <shots>/<anchor>-motion.log 2>&1 & echo $! > <shots>/<anchor>-motion.pid; disown`
   — a shell process, not a child agent: the one background process you start, and it ends
   inside this leg. Act only once the log reads `Recording started`, or the start state is
   lost.
2. Sample CPU (`ps -p <app pid> -o %cpu`) → perform the action → wait until the screen has
   settled as the motion line describes (usually 1–2 s) → sample CPU again.
3. Stop it with `kill -INT <recording pid>` and confirm it exited (`kill -0 <recording pid>`
   fails): the file is written only on a clean exit — a `kill -9` loses it.
4. Frames: `xcrun swift -suppress-warnings <agent-os>/kit/skills/device-walk-run/scripts/extract-frames.swift <shots>/<anchor>-motion.mp4 <shots>/<anchor>-motion/`.
   It reads **every** frame the recording holds — `recordVideo` records display updates (a
   static screen yields a single frame), so a flash is in the file whenever the recorder
   captured that update; nothing between recorded frames can be recovered — and keeps the first frame,
   every frame that differs from the last kept one (down to a single digit of body text),
   and the last, writing `contact-sheet-01.png` … (12 frames each, time order). Read every
   contact sheet, and any single frame at full size where a sheet is too small to tell.
   Its summary line says how many frames were decoded and kept: quote it. **The count is
   not the verdict** — the recorder writes a frame when the display updates (updates it
   misses are gone), so a static
   recording decodes to ONE frame, and a single jump (a snap, a figure swapped without
   animation) is exactly TWO kept frames that differ. Describe what every kept frame shows
   against the one before it. Only when one frame was decoded, write "the display did not
   update during the recording" — a statement about the recording, not proof that nothing
   happened; a transition that should have moved and did not update is a finding for the
   adjudicator, never a pass. If it reports CAPPED, re-run with a narrower window (start
   and end seconds, the 3rd and 4th arguments) around the transition.
5. Record the leg: EXPECTED — the pack's motion line; OBSERVED — the frames in order: the
   start state, what moved and how, the end state, and anything the line names as wrong
   (a layout jump, a flash of empty or stale content, an element moving after settle, a
   double animation), with the two CPU samples; EVIDENCE — the `.mp4` and the contact
   sheets. You describe; the adjudicator judges. A recording that failed or will not decode
   is `BLOCKED(recording: <why>)`, never a PASS.

## 4 · Recording (doctrine §10)

Per step, four fields, always:

```
EXPECTED  — quoted verbatim from the pack
OBSERVED  — verbatim on-screen copy + what actually rendered
VERDICT   — PASS | PASS-WITH-DEFECT | FAIL | BLOCKED(<blocker named exactly>)
            | BLOCKED-needs-fixture | BLOCKED-on-prerequisite(<defect named>)
EVIDENCE  — screenshot filename(s)
```

**Verbatim copy is the payload.** Quote sentences exactly — the most useful findings of
every past round were exact-copy matches; the least useful was a tap that "didn't
respond" with no screenshot of what was underneath. End with a tally: counts per
verdict, one line per walk.

## 4.5 · Console, when the pack asks for it

**RN 0.80 does not mirror JS console into Metro stdout** — watching the Metro log proves
nothing. Use a CDP bridge: ws url from `curl -s http://localhost:<port>/json`, subscribe to
`Runtime.consoleAPICalled`, **one client at a time**. ⚠️ The stream **stalls while the JS
thread is wedged**, so an empty grep proves nothing until the queue flushes — correlate
on timestamps, never on absence.

⚠️ **`<port>` is the port serving THE DEVICE YOU ARE DRIVING** (preflight 2 — 8081 for the
dev device, the program's own port for a program simulator), **and that endpoint can list
SEVERAL targets** when more than one device or app is attached to the same packager.
**Match the target to your device before subscribing:** prefer the entry whose
`deviceName` / `description` / `title` names your simulator, and confirm the match by
correlating a timestamped action you just took (or a beacon you can see). A clean ledger
read off another app's target is worse than no ledger — if you cannot establish the match,
write `console: UNVERIFIED (target not matched)` in the results instead of a clean line.

**When to stop tapping.** After one Check-0, ask what is still unknown. If one more
calibrated attempt could still separate a mistap from a failure, take it — once. If the
open question is one a tap cannot answer — was the event delivered, is a guard set, what
state is the surface in, is the thread servicing events — **stop tapping** and say so in
your return: the next move is an instrumented build with beacons and a diagnostic walker
(doctrine §8.5), not another coordinate round. Never coordinate-hunt.

## 5 · Done

Final message (when dispatched, this IS your return value): the `RESULTS<N>.md` path,
the tally, and at most five lines of anomalies worth the adjudicator's first look.
No recommendations, no fixes, no adjudication.
