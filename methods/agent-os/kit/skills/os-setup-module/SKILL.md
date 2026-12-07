---
name: os-setup-module
description: Set up a module workspace for fix, feature or review work in a new or empty repository, or one holding only what the owner uploaded. Asks at most three short questions (what it is for, the inputs for that purpose, the default mandate), then builds the whole workspace, with its own copy of the agent-os methods and a filled-in module page, in two pushed commits and reports what is ready and the one runbook to run. Inputs can come later; intake takes them. Use for "set up a module workspace for …".
user-invocable: true
---

# OS Setup: Module workspace

Follow `_shared/setup-pattern.md` with `kit/templates/setup/module/DEFINITION.yaml`:
understand, discover, ask only what is missing and required, create, report. The workspace
layout and record formats are in `_shared/module-workspace-contract.md`; what is committed is
in `_shared/checkpoint-policy.md`.

**The one exception to the setup pattern:** this setup commits and pushes. A module
workspace exists so that work is saved to GitHub, so setup makes the workspace's two setup
commits on `main` and pushes them. It commits nothing else and pushes nowhere else.

## The conversation

Take everything the owner already said. Then ask only what is still missing, one question
at a time, at most these three:

1. **What is this workspace for:** fix, feature or review work?
2. **The inputs for that purpose:**

   | Purpose | The owner supplies | Setup makes from it | First runbook |
   | --- | --- | --- | --- |
   | Feature | The request, rough or detailed; any design documents (specs, high-level design); and the module source if it exists. A request alone is enough: the architecture phase works from it | The request as `FEAT-001`'s request; the documents, read-only, in `context/specs/`; one feature stage item, `FEAT-001` | `module-coordinator-feature` |
   | Review | The module source, any overview documents, and the review contract to use if there is one | The documents in `context/`, the contract as `context/REVIEW.md`; one review item, `RV-001`, with the whole module as its scope | `module-coordinator-review` |
   | Fix | The module source, and bug reports or findings, or a review's board | One queued bug item per report | `module-coordinator-fix` |

   An input that will come after setup is fine: the owner says so, setup records it as pending
   (`--later source`, `--later bugs`), and `intake` takes it when it arrives (*When inputs arrive
   later*, below). Nothing stands in for it in the meantime: no empty folder, no made-up item.

   In the same question, ask for any repository the work should read but not change (the host
   application, a sibling module) and anything off-limits (a prior implementation the owner has
   ruled out). Each reference becomes a `depends_on` entry with `use: reference` and its
   permission; each off-limits source goes in `forbidden` (`_shared/module-workspace-contract.md`).
3. **The default mandate,** shown as one line: "Carry each item through to landing; gaps are
   resolved through design and recorded rulings; stop only for decision cards." The owner accepts
   it or says it their way. Record their words. In the same question, ask what of the module is
   already in use outside the repositories: real users, saved states, issued files, promises of
   compatibility. Each answer is a deployment fact in `AUTHORITY.md`, in their words and dated
   (`--deployment-fact`), and "nothing yet" is one too. A design that turns on one then cites it
   instead of stopping to ask.

A review contract supplied for any purpose goes to `context/REVIEW.md`: every code review in
the workspace follows it.

Ask for the repository only if the owner has not named one. It must be new, empty, or hold
only what the owner uploaded for this workspace (the module source, documents, bug reports),
which is then commit 1 as it stands. Adopting a repository with other history is not built yet,
so one that is not already a module workspace is refused, with that reason. If it does not exist, ask the owner to create
it, or create it as private if they say so.

All three profiles are always available. The answer to the first question decides only what
the owner hands over and what the first item is, so a review workspace can take on fixes later
without being set up again.

Everything else is discovered or defaulted, never asked: the module name, the source path,
the validation commands (from package scripts, a makefile or the supplied documents), the
handback method, rules from the supplied documents, and the agent-os commit. A value that does
not resolve is reported as a gap, never invented.

## The build

After the answers, build everything without further questions. `<agent-os>` below is the
agent-os checkout at `$AGENT_OS_ROOT`.

**What the workspace must give a session from the start.** A session opened on the workspace
alone, with nothing else, finds everything it needs to begin: `AGENTS.md` "Start here" names what
to read and in what order; "Where skills come from" says where every method is and which step
uses it; and the module page, `context/MODULE.md`, says what the module is for, which of its own
documents to read first, where it sits in the app, how it is checked and what is still to come.
Setup writes all three; nothing is left for the first session to discover or add, and `inspect`
does not report ready while the page has a section unfilled.

1. **Get the agent-os checkout.** Use the one at `$AGENT_OS_ROOT` if it is clean; a commit
   that is not on agent-os `main` is reported as a gap. If there is none, clone agent-os
   beside the workspace (`../agent-os`), check out the tip of its `main`, and set
   `AGENT_OS_ROOT` to it. It is read-only; its commit is the one the lock pins. Setup copies
   it into the workspace, at `methods/agent-os/`, so no session needs it afterwards: the whole
   kit and the tools its module methods run, unchanged, with a manifest. Only if the owner asks
   for a separate checkout instead, pass `--agent-os-mode checkout`.
2. **Commit 1: what was supplied, exactly as received, alone, on `main`** (`git branch -M
   main` in a new repository). When the owner uploaded it to the repository themselves, their
   commits are commit 1; when nothing has been supplied yet, there is none. Place the module source at its source path and the documents
   in `context/` (design documents in `context/specs/`). Stage them and run
   `cli.py checkpoint-check --workspace . --supplied`: anything it refuses (a secret, an
   archive, a dependency folder) is left out, and each warning is judged, leaving out what is
   a real secret. The commit message gives the provenance: the repository and commit, or the
   archive and its SHA-256, and everything left out. Every later diff against it shows only
   what the workspace changed. Bug reports are not placed here: each becomes a queued item,
   verbatim, in commit 2, whose message names where the reports came from.
3. **Create the workspace files and first items:**

   ```bash
   python3 <agent-os>/tools/module_workspace/cli.py setup --workspace . \
     --purpose review --module <module> \
     --repository <owner>/<workspace repository> \
     --source-path <source path> \
     --mandate "Carry each item through to landing; gaps are resolved through design and recorded rulings; stop only for decision cards." \
     --supplied "<app> at <commit>, <source path>" \
     --validation "npm test" --doc context/OVERVIEW.md
   ```

   It copies agent-os into `methods/agent-os/`; fills `README.md`, `AGENTS.md`,
   `WORKSPACE.yaml`, `agent-os.lock.yaml`, the role files, `CONTROL.yaml`, `AUTHORITY.md`,
   `QUEUE.yaml` and `.gitignore` from `kit/templates/module-workspace/`; writes the first items;
   and renders `CLAUDE.md`, `AGENTS.md`'s "Where skills come from" and the board. Per purpose: `--spec` for each design document (feature; none is needed when
   `--request` carries the owner's request), `--doc` for each overview document (review), `--bug`
   for each report (fix), and `--later source` or `--later bugs` for what comes after setup. `--request` carries the owner's
   own words for the first item, if they gave any. `--domain-rules` takes a file of rules
   never broken found in the supplied documents, kept in their words. It creates nothing that
   exists and overwrites no record, so running it again is safe.
4. **Fill in the module page,** `context/MODULE.md`. Each section with a `fill:` note is written
   from the supplied documents: what the module is for, in their words and with where each is
   from; which of its own documents to read first, in order, linked and never copied; and where it
   sits in the app (its path there and how that maps to the source path here, what it depends on
   and what depends on it, and what the upload left out and what that blocks). What the documents
   do not say is written as not supplied, with who holds it, never guessed. The sections on the
   source, the checks and the inputs still to come are generated from `WORKSPACE.yaml`.
5. **Read what it wrote** and correct anything discovery got wrong by editing those files
   directly, before commit 2. Record the references and off-limits sources from question 2 in
   `WORKSPACE.yaml` here. Only `CLAUDE.md`, `AGENTS.md`'s "Where skills come from", the module
   page's generated sections, `views/BOARD.md`, `views/FACTS.md` and `decisions/IN-FORCE.md` are generated: after an edit,
   run `cli.py render --workspace .` instead of editing them. The copy in `methods/agent-os/` is
   never edited.
   A supplied file over the size limit that the module needs is named under `checkpoint:
   exceptions` in `WORKSPACE.yaml`, with the claim it supports.
6. **Commit 2: the setup.** Run
   `python3 <agent-os>/tools/module_workspace/cli.py checkpoint-check --workspace .` on the
   staged files, commit with the trailer `State: set up`, and push `main` (commit 1 with it).
   The copy is in this commit: `checkpoint-check` passes its files because the manifest lists them.
7. **Inspect and report.** Run `inspect` as a session will, with the commands `AGENTS.md`
   "Where skills come from" gives: with a copy, its own helper, and no checkout needed. Print, as
   the setup pattern says: what was created, what was defaulted, what did not resolve, the one
   next action and the state reached:
   - `ready to invoke`: the first item can run;
   - `waiting for inputs`: the work needs something still to come, which it names, with the
     `intake` that takes it;
   - `paused`: a pause in `AUTHORITY.md` that names no item holds the whole module;
   - `blocked`: work remains but none of it can run, and it names what holds each item (a
     decision card waiting on the owner, a parked item, a dependency);
   - `nothing to start`: nothing is queued or open, and nothing is to come;
   - `configured`: something is wrong or missing, which it names. A runbook that is not in the
     pinned agent-os yet, or a module page section not filled in, leaves the state here.
   A missing validation command or handback is a note, not a stop: investigation and design can
   go ahead, and the builds and the final merge wait for them.
8. **Offer the agent-os inventory change:** a `repos.yaml` row for the workspace and a link
   to its board from the project's folder in agent-os (`projects/<project>`). They change another repository, so they are offered
   as an agent-os change and made only if the owner says so.

If the owner says go, start the first runbook on the first item.

## When inputs arrive later

An input setup recorded as pending, or more bug reports for any workspace, go in through
`intake`, never by running setup again:

1. Commit what arrived, exactly as received and alone, with its provenance in the message, as
   commit 1 was: the source at its source path, bug reports anywhere outside it.
2. Run `python3 <agent-os>/tools/module_workspace/cli.py intake --workspace .` with `--source`
   for the source (and `--source-path <where it landed>` when an upload extracted somewhere else),
   and `--bug <file>` for each report, in the order to take them; `--more-to-come` when more
   reports will follow. It records the source and the commit that brought it in, makes each
   report a queued bug verbatim, numbered after the highest in use or with its own header's ID,
   and takes each input off the pending list. A report is known by its own ID or, without one, by
   its text against the bug reports already filed, never by what another item quotes. One
   already filed adds nothing, so running it twice is safe, and one whose queue entry an
   interrupted intake never wrote gets it back. An ID already holding a different report, a queue
   that cannot be read, or a new source while an item is open is refused before anything is
   written.
3. When the source arrives, finish what setup would have done with it:
   - Set `WORKSPACE.yaml`'s `validation`, and `requires` and `handback` where the source says,
     from what it holds; `intake` lists its package scripts, make targets, build files and
     documents. A command the source does not show is never invented: none found stays a gap.
   - The module page's three sections written before it are marked to be checked against it:
     update each from the source and its documents, and remove the note.
   - A source that landed somewhere other than planned (`--source-path`) is followed there in
     the files setup wrote and in queued feature and review requests; `intake` names anything
     else that still names the planned path, such as a bug report, to check by hand.

   Then render. An order or dependencies the owner gave with the reports (a board) go into
   `QUEUE.yaml` as they gave them; `intake` adds its entries at the end, leaving every other
   line as it was.
4. Run `checkpoint-check`, commit with the trailer `State: intake`, push, and `inspect`.

## Running it again

Re-running on an existing workspace changes nothing that is already right. It renders the
generated files again and reports. It never rewrites `AUTHORITY.md`, `CONTROL.yaml`,
`QUEUE.yaml`, the lock, the copy of agent-os, the role files or any item. An interrupted setup
is finished only from the agent-os commit its lock already pins: from any other, setup refuses
before changing anything and names the commit to check out.

Setup writes `QUEUE.yaml` last, after the first items, so a workspace with a manifest but no
queue is an interrupted setup. Re-running the same command finishes it: it keeps every file
already written, makes the first items still missing with the same IDs, and writes the queue.

## Upgrading a workspace already set up

A newer agent-os can change what a workspace's own files should say: the order of authority in
`AGENTS.md`, keys in the lock, roles in the roles files, and the copy of agent-os itself. Moving the lock does not change them, and
running setup again leaves them alone. So the coordinator upgrades only while no item is open:
none active and none parked. Every item then starts and finishes on one commit, and a feature,
its slices and any amendment run on one version of the core. The command refuses otherwise,
naming the open items, except at the lock's own commit: that moves no item, so it runs whenever
needed, to restore an edited copy, add a missing rule, or make the copy with `--vendor`. `inspect` flags an open item whose recorded start commit differs from the
lock, the sign of a lock moved by hand.

**When an open item needs a kit fix.** A phased feature stays open from its architecture to its
last slice, and the fix it needs may be in a newer kit. Then the coordinator moves the open items
onto the new commit deliberately, at a step boundary: right after a checkpoint, with the active
item's worktree clean. Nothing needs parking first.

Run it in the `main` worktree (`../<repo>-main` while an item is active), never in the item's
checkout:

```bash
git -C <agent-os> fetch origin && git -C <agent-os> checkout --detach <the commit with the fix>
python3 <agent-os>/tools/module_workspace/cli.py upgrade --workspace <main worktree> \
  --agent-os <agent-os> --move-open "<why: the fix this feature needs>"
```

Each open item's `ITEM.yaml` gets the new `started_on.agent_os_commit` in a commit on its own
branch, with the old commit, the date and the reason kept under `started_on.moved_from`, and the
trailers `Item:` and `State:`. A branch held by a worktree is committed there; one held by none
gets a temporary worktree.

It checks everything before touching any branch: that each branch is in this clone, that each
record can be edited safely, and that each worktree holding one is clean. Any failure stops it
with nothing moved. A rerun after an interrupted move skips the items already moved and still
lists their branches. Run with the lock's commit checked out and every item on it, it has nothing
to move and says so.

Then, in this order:
1. Commit the upgrade on `main` as above, and push it with the branches it lists.
2. **Merge `main` into each moved branch.** The upgrade's own changes (the lock, `AGENTS.md`,
   `CLAUDE.md`) are on `main` only, and an item's checkout reads its own branch. Merge the active
   item's now, in its checkout; a parked item's when it resumes. `inspect` flags a moved item
   whose branch still has the old kit's files.
3. Reread `AGENTS.md`, the coordinator rules and the item's runbook from the new checkout before
   the next step. The active item carries on where it stood, and a parked one resumes by its usual
   rule. Use the flag only for a fix an open
item needs: the item's earlier records were written under the old kit, and the move says so on
the record.

```bash
git -C <agent-os> checkout --detach <the new commit>
python3 <agent-os>/tools/module_workspace/cli.py upgrade --workspace . --agent-os <agent-os>
```

It pins the lock to the checkout's commit; makes the copy in `methods/agent-os/` the checkout's
files at that commit, adding, replacing and removing files as its manifest says, and naming under
"Do by hand" any file in the copy agent-os does not have; adds the lock keys and the roles the
template has and the workspace lacks, with the template's pins, never changing a pin already set;
replaces "Start here", the order of authority, "Continuity" and "Reviewing a design" in
`AGENTS.md` with the template's, adding any that is missing, since they are the kit's (the
module's own review rules go in `context/REVIEW.md`); names
under "Do by hand" any key or hidden path the kit's binding template has and the workspace's
`context/MODULE-BINDING.yaml` lacks, since that binding is the workspace's own and is never edited;
and renders, which writes "Where skills come from" for the new commit. It keeps `AUTHORITY.md` (the mandate,
pauses and deployment facts), `CONTROL.yaml`, `QUEUE.yaml`, every item, every other section of
`AGENTS.md` (the module's own rules included) and every recorded model choice or substitution.
A mode an item started in stays its mode until it ends. Anything it cannot place it lists under
"Do by hand". Review the diff, run `checkpoint-check`, commit it alone with the trailer
`State: upgraded`, push, and `inspect`.

**A workspace on a separate checkout, or with a copy made by hand.** Add `--vendor` to the upgrade:
it makes the copy in `methods/agent-os/`, switches the lock to it, and names under "Do by hand"
any file of a hand-made copy that agent-os does not have, and any lock key it does not know. The
same upgrade, at the lock's own commit, restores a copy that was edited.

## Boundaries

Everything under `never` in the definition is refused by name: no force-push, no adopting a
non-empty repository, no changes to agent-os skills, no invented validation command or
handback, and no runbook started without the owner's go.
