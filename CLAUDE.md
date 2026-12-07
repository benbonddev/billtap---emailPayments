<!-- Generated from AGENTS.md by module_workspace render. Edit AGENTS.md, not this file. -->

# emailPayments: instructions for every agent

This repository is the module workspace for **emailPayments**. Its source and tests are in
`src`; the implemented foundation is described in `context/CONTRACTS.md`. Work is run as items by one coordinator session at a time. These
instructions are the same for every agent and every item. `CLAUDE.md` is generated from
this file; edit this one.

## Owner mandate and work boundary

The owner's mandate and explicit work boundary in `AUTHORITY.md` govern scope and decision
authority. Read `context/SCOPE.md` and `context/HOST-REFERENCE.md`: BillTap is a read-only
reference, and host modifications remain the owner's later Phase 2. Within that boundary,
the specs in `context/specs/` govern product behavior, with the owner's authorized design
deviations recorded as rulings. D-003 forbids inspecting or reusing the prior email-payments
implementation and its tests; every dispatch carries `WORKSPACE.yaml`'s `forbidden` list.

Read `STANDING.md` for the preserved model bindings and this workspace's method choices.
The module page, `context/MODULE.md`, distinguishes the foundation stage, remaining module
work, and host integration. An implementation or an open review is never a completed gate.

## Runtime for startup

The generated command example under "Where skills come from" uses `<claude|chatgpt>` as
a placeholder, not literal shell syntax. Replace that entire placeholder with `chatgpt`
or `claude`. From a checkout of `main`, this complete command is ready to run:

```bash
python3 methods/agent-os/tools/module_workspace/cli.py inspect --workspace . --runtime chatgpt
```

Use `--runtime claude` in that runtime. From an item checkout, first locate the `main`
worktree as the generated section explains and pass its path as `--workspace`.

## Start here

This section is the kit's: an upgrade replaces it.

Everything a session needs to start is in this repository, at the paths named here and in
"Where skills come from": follow them rather than searching for instructions. The coordinator, at
the start of every session, from the top folder of the checkout it is in:
1. Reads this file to the end.
2. Finds `main`. Between items this checkout is on `main`. While an item is active it is on
   `item/<ID>`, and `main` is the worktree beside it. The shared records are read on `main`; an
   active item's own records, on its branch.
3. Sets `AGENT_OS_ROOT` and runs `inspect` on `main`, with the commands in "Where skills come
   from". The report names the next item and anything missing.
4. Opens the coordinator rules, at the path "Where skills come from" lists, and follows their
   "Starting a session": the board, the claim, the item, the module page, the runbook and the
   item's `NEXT.md`, in that order.

A dispatched worker reads only its dispatch and "Workers" below.

## The order of authority

1. The specs in `context/specs/` win on behavior.
2. The owner's rulings in `decisions/DECISIONS.md` (`Decider: owner`).
3. The frozen architecture in `context/architecture/`, with its amendments, when one exists.
4. The coordinator's rulings in `decisions/DECISIONS.md`, where they apply. They never
   contradict the frozen architecture except through its amendment path. A later ruling
   governs an earlier one it supersedes; `decisions/IN-FORCE.md` lists those in force, and the
   ruling wins over the list.
5. The rest of `context/` records what is known about the module: its contracts as built
   (`context/CONTRACTS.md`), its status and its limits. `context/REVIEW.md`, when it exists, is
   the module's review contract: every code review follows it.
6. Code and tests establish what is built, never what the module ought to do. Where a
   document and the code disagree, say so.

## Rules never broken

- Resolve gaps through research and design, record justified decisions under the owner's mandate, and continue. A question about what existing code does goes to source research. Ordinary design gaps do not automatically become blocking owner questions.
- Do not present an assumption or a proposed rule, default, fee, tie-break or destination as an established contract. Review proposed behavior against the product intent and record its rationale. Keep host changes as future obligations; do not implement them in BillTap.
- Never produce an expected figure from the code under test.
- Keep three claims apart in every report: specified (the specs or an approved design define
  it), built (the code at the commit read contains and exercises it) and available (a
  consumer can reach it, under stated conditions).

### Module rules, from the supplied documents

Source: `context/specs/BillTap-Email-Payment-Detection/00-Overview.md`, "Design principles". The following is verbatim.

Seven rules govern every decision in this spec; when a design choice conflicts with one, the principle wins.

1. **On-device only.** The phone talks directly to Google: the Gmail API for mail and Google Public DNS for billers' public signing keys. BillTap servers never see mail, tokens, extracted fields or lookups. The only BillTap traffic about email is the one-way download of the rules file and its freshness stamp. The daily wake-up push on iOS is identical for every install and carries no data.
2. **No AI.** Detection uses sender bindings, signatures, templates, built-in patterns and keyword lists; downloaded rules are literal text only. No language models run, on-device or in the cloud, and nothing is trained.
3. **Deterministic and explainable.** The same email, rules and stored verdict always give the same result. Every decision stores the rule that fired, the verification verdict and the email it came from. Every automatic action can answer four questions: what happened, to which payment and bill, on what evidence, and with what authority to change it.
4. **Trust follows direction.** Evidence that changes a payment or holds a reminder must carry a verified signature. Weaker evidence may warn or ask, because a mistake there costs a tap, not a late fee, but it never changes the bill on its own. BillTap never presents an unverified email as coming from the biller.
5. **The user is the fallback.** When rules cannot decide, BillTap asks a one-tap question. It never guesses.
6. **Minimum data.** Fetch only messages from bound senders, headers first. Store extracted fields, a verdict and identity keys, never the email body.
7. **Asking beats being wrong.** A missed detection costs one reminder. A false "paid" can cost a late fee. When in doubt, ask.

Principle 3 extends BillTap's fiduciary-grade standard: every claim is reproducible from inputs. A verdict is recorded when an email is first processed and never recomputed against later DNS, so replay uses the stored verdict.

## The coordinator

The session that holds the module is the coordinator. It starts by reading this file and
`views/BOARD.md`, then follows agent-os `kit/skills/_shared/module-coordinator.md` and the
runbook `agent-os.lock.yaml` names under `runbooks:` for the item's type.

## Continuity

This section is the kit's: an upgrade replaces it.

The sessions that hold the module, the coordinator and a build session, work from the records,
never from their own memory.
- A filling context is never a reason to stop, or to ask the owner for a new session. Keep
  working: compaction is expected, and the records carry the work across it.
- Write each decision to its record as you make it, and keep `NEXT.md`'s next step current.
  Checkpoint and push at the events the checkpoint policy names. Never keep anything that
  matters only in your context, and keep no scratch file of your own thoughts: what matters
  belongs in a record.
- After a compaction, a workspace reset or any doubt about where things stand, reread the rules
  first (this file, the coordinator rules and the runbook or skill you are running), then
  `NEXT.md`, the item's `ITEM.yaml`, the run's progress record and budget, and the latest
  rulings. Check `git status` against the pushed branch, then carry on.
- Stop only where the coordinator rules say: a decision card, a ceiling reached, a pause, another
  session holding the module, the work finished, or the planned handoff.

A dispatched worker follows "Workers" instead. After a compaction it rereads its dispatch and
the inputs the dispatch names, and nothing else; it never pushes.

## Where skills come from

This section is generated from `agent-os.lock.yaml` by `render`: change the lock, never this
text.

Every skill, shared rule and helper this workspace uses is in this repository, in
`methods/agent-os/`: agent-os at `22071a56b62f`, copied unchanged and laid out as in agent-os.
Never edit the copy: `inspect` checks every file against `methods/agent-os/MANIFEST.txt`, and
only `upgrade` changes it.

From the top folder of the checkout you are in, set the root to this checkout's copy, find
`main` (this checkout between items, the worktree beside it while an item is active) and check
the workspace there: `inspect` reads the shared records, which live on `main`.

```bash
export AGENT_OS_ROOT="$PWD/methods/agent-os"
MAIN="$(git worktree list --porcelain | awk '/^worktree /{w=substr($0,10)} $0=="branch refs/heads/main"{print w; exit}')"
python3 "$AGENT_OS_ROOT/tools/module_workspace/cli.py" inspect --workspace "$MAIN" --runtime <claude|chatgpt>
```

The helpers need Python with `yaml`, and `jsonschema` for a design handoff;
`methods/agent-os/requirements-autonomy.lock` pins both.

- Read each skill at its path below. A path a skill names under `kit/`, `tools/` or `autonomy/`
  is under `$AGENT_OS_ROOT`, and a skill it names another way (`/name`,
  `.claude/commands/name.md`) is `kit/skills/<name>/SKILL.md` there.
- A method run for an item keeps its records and outputs where the item's runbook puts them, in
  `items/<ID>/`, even where the skill's own text names another place for standalone use (an
  agent-os project folder, `docs/00_backlog_agent/`). A defect it finds outside the item becomes
  a bug file in `items/`.
- The lock moves only through `upgrade`: while no item is open, or with every open item moved
  onto the new commit on the record (`upgrade --move-open`).
- Where a profile lists options, the runbook's "Choosing the design method" says which to use.
- Models and effort for each role are in `roles/<runtime>.yaml`.

| Work | Step | Read |
| --- | --- | --- |
| Every item | Coordinator rules | `methods/agent-os/kit/skills/_shared/module-coordinator.md` |
| Every item | Records and layout | `methods/agent-os/kit/skills/_shared/module-workspace-contract.md` |
| Every item | Checkpoints | `methods/agent-os/kit/skills/_shared/checkpoint-policy.md` |
| Every item | Scope triage: the architect's passes | `methods/agent-os/kit/skills/_shared/scope-triage.md` |
| Bug | Runbook | `methods/agent-os/kit/skills/module-coordinator-fix/SKILL.md` |
| Feature and slice | Runbook | `methods/agent-os/kit/skills/module-coordinator-feature/SKILL.md` |
| Review | Runbook | `methods/agent-os/kit/skills/module-coordinator-review/SKILL.md` |
| Bug-fix | Design option 1 | `methods/agent-os/kit/skills/design-fix-plan-next-deep/SKILL.md` |
| Bug-fix | Design option 2 | `methods/agent-os/kit/skills/design-fix-plan-next-deep-team/SKILL.md` |
| Bug-fix | Handoff review | `methods/agent-os/kit/skills/fix-plan-review-red/SKILL.md` |
| Bug-fix | Architect | `methods/agent-os/kit/skills/project-architect/SKILL.md` |
| Feature | Option 1: design | `methods/agent-os/kit/skills/design-plan-next/SKILL.md` |
| Feature | Option 2: design | `methods/agent-os/kit/skills/design-module-evolution/SKILL.md` |
| Feature | Option 2: review | `methods/agent-os/kit/skills/plan-review-ultimate/SKILL.md` |
| Feature | Option 2: architect | `methods/agent-os/kit/skills/project-architect/SKILL.md` |
| Feature | Option 3: design | `methods/agent-os/kit/skills/design-plan-next-deep/SKILL.md` |
| Feature | Option 3: design review | `methods/agent-os/kit/skills/plan-review-ultimate/SKILL.md` |
| Feature | Option 3: red team | `methods/agent-os/kit/skills/vet4-redteam/SKILL.md` |
| Feature | Option 3: architect | `methods/agent-os/kit/skills/project-architect/SKILL.md` |
| Feature | Option 3: slice entry | `methods/agent-os/kit/skills/design-module-evolution/SKILL.md` |
| Review | Review | `methods/agent-os/kit/skills/review/SKILL.md` |
| Review | Investigate | `methods/agent-os/kit/skills/investigate/SKILL.md` |
| Review | Architect | `methods/agent-os/kit/skills/project-architect/SKILL.md` |
| Build | Build rules, for bug and feature items | `methods/agent-os/kit/skills/_shared/module-build.md` |
| Build | Implement: chatgpt | `methods/agent-os/kit/skills/implement-slices-astra/SKILL.md` |
| Build | Implement: claude | `methods/agent-os/kit/skills/implement-slices-fable/SKILL.md` |
| Build | Code review | `methods/agent-os/kit/skills/review/SKILL.md` |
| Build | Architect | `methods/agent-os/kit/skills/project-architect/SKILL.md` |

## Workers

- Read only what your dispatch names, plus this file. A blind role does not open files its
  brief rules out, even when they are on disk.
- Write only the output path your dispatch names.
- Never commit, push, or edit `CONTROL.yaml`, `AUTHORITY.md`, `QUEUE.yaml`, `decisions/`,
  `views/` or `history/`.

## Reviewing a design

This section is the kit's: an upgrade replaces it. The module's own review rules go in
`context/REVIEW.md`.

A reviewer of a deep feature core design (a design reviewer or a red-team reviewer) judges it
cold. In that run's folder, `items/<ID>/design/<unit>/`, open the design file and, in its work
folder, only the blind reports: `REPORT-*`, `CHANGE-REPORT-*`, `GAP-REPORT-*` and
`VERIFICATION-*`. Never open advice, dispositions, missions, questions, gap requests,
`EVIDENCE.md`, `BUDGET.md`, `PROGRESS.md`, change logs or earlier reviews. Apply
`context/REVIEW.md` when it exists. Then check, by the design's preset, which the design file's
title names:
- **An architecture design:** each major decision names at least two real alternatives and why
  each lost, and none is a straw man; decisions, boundaries and contracts are precise, and slice
  interiors are not designed; the groups of work are named in order, the foundation group first.
- **A foundation or slice design:** it follows the frozen architecture in `context/architecture/`
  and reopens nothing in it; anything that would change it is an open point, not a design around
  it.
- **A slice plan** (`SLICES.md`): no work moved across a group's boundary and no group reordered;
  every owed line has exactly one owner; the foundation group comes first and holds no more than
  the smallest base that runs; each slice lands alone; nothing protects a population nobody has
  shown to exist.
- **An architecture amendment:** its `## Plan changes` section matches the changed sections, and
  every slice entry, request and dependency that depends on them is in it.

## Git

Only the coordinator stages, commits and pushes. Shared records are committed to `main`;
each item's work is on its branch, `item/<ITEM-ID>`. Stage explicit paths, run
`checkpoint-check` before every commit, and never force-push.
