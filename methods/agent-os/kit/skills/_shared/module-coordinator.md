# Module coordinator rules

The rules every module runbook follows (`module-coordinator-review`,
`module-coordinator-fix`, `module-coordinator-feature`). The layout and formats are in
`module-workspace-contract.md`; what to commit and when is in `checkpoint-policy.md`.

The coordinator is the main session. It claims the module, picks the next item, sends work
to fresh workers, folds what comes back, keeps the item's records, and saves to GitHub. It
never does a method's internal bookkeeping for it: review counters, findings and clearance
belong to the method.

**Coordination is the coordinator's to decide and record, never a question for the owner:**
- which session builds, and when work hands off;
- review budgets within a method's ceilings, and when to stop reviewing (only reaching a
  ceiling becomes a card);
- slice cuts, ordering and dependencies within what the design allows.

Record each such choice with its reason in the item's records or as a ruling.

`<agent-os>` below is agent-os at the lock's commit: the copy inside the workspace
(`methods/agent-os/` by default) or a separate checkout, as `AGENTS.md` "Where skills come
from" says, with `AGENT_OS_ROOT` set to it. The lock moves only while no item is open, so every item starts and finishes on one
commit, unless the coordinator moves the open items onto the new commit deliberately, for a kit
fix they need (`os-setup-module`, *Upgrading a workspace already set up*); `cli.py` is `<agent-os>/tools/module_workspace/cli.py`.

## Checkouts

`main` holds the shared records; an item's work lives on its branch, `item/<ID>`. While an
item is active, the repository's checkout is on the item branch, and a second worktree of
`main` sits beside the repository at `../<repo>-main` (`git worktree add ../<repo>-main
main`, unless it is already there). Shared records are edited, rendered and committed only
there. It sits outside the repository so that test runners never see a second copy of the
source.

While an item's design runs, a third, detached worktree at `../<repo>-src` holds the source
the design reads, at the item's `started_on.source_commit` (`git worktree add --detach
../<repo>-src <source_commit>`). It is removed when the design merges, and whenever the item
parks or ends, and recreated from `source_commit` when the design resumes.

Between items, and while no item is active, there is one checkout, on `main`, and no other
worktree.

## Starting a session

1. Read `AGENTS.md` and `views/BOARD.md` on `main`, and run `inspect` there with the commands
   in `AGENTS.md` "Where skills come from". The board shows who holds the module, the active
   item, your mandate, any item mandate and any pause; the report names the next item and
   anything missing. Module page sections it names to fill in (after an upgrade, or a source's
   arrival) are yours to write, from the module's own documents, before picking the item: the
   page is a coordinator record, so filling it takes no decision card and is no reason to stop.
2. **Claim the module** in `CONTROL.yaml` on `main`: if `held_by` is empty, make a claim
   token, your runtime and the UTC time to the second (`claude-2026-12-06T17:05:09Z`). Write it
   as `held_by.session` with the time, and alone into the clone's own Git folder
   (`"$(git rev-parse --git-common-dir)/module-claim"`), which no commit carries and every
   worktree of the clone shares. Render, commit and push. After a compaction, a `held_by` whose
   session matches that file is your own claim: carry on (`inspect` says which it is). A reset
   loses the file, so after one the claim reads as another's, as below. The token tells one
   clone from another, not two sessions in the same folder: never run two coordinator sessions
   in one clone. If `held_by` names
   another session that never released:
   - a session the owner started takes the module over without asking, since the owner
     starting it is the go-ahead, and writes the claim with `took_over_from: <that session>`;
   - a session started any other way, such as by a schedule, leaves the claim alone and
     reports it to the owner.

   A session that finds `held_by` naming another at any save stops and pushes nothing more.
3. Honor any pause that covers the module or the item. If the board lists stale fact
   citations, run the fact pass before picking the item (*Merging to `main`*, below).
4. **Pick the item** `inspect` names: the active item if there is one; otherwise, in queue
   order, a parked item ready to resume, since open work is finished before new work starts;
   otherwise the first `QUEUE.yaml` entry that is not open (not in `open_items`) and whose
   dependencies are complete. A pause naming an item holds it wherever it is: a paused active
   item holds the module until it is parked, and a paused queued item is passed over. A parked
   item is ready when no open decision card and no pause holds it, and what it waits for is
   done:
   - a feature with design work of its own (its design or a phase gate still pending, before
     its slices are cut or during an amendment): nothing more, it goes on with that work;
   - a feature whose design is done: all its slices complete;
   - a slice: its feature's design clear (no design gate pending, so an open amendment holds
     it), and the dependencies its queue entry names, such as a corrective slice;
   - any other item: the dependencies its queue entry names.

   When nothing can run, `inspect` reports `blocked` and names what holds each item.
5. If the item has a branch, `git fetch`, switch the checkout to it (`git switch item/<ID>`)
   and add the `main` worktree. Read the item's files only from its branch.
6. Read the module page, `context/MODULE.md`, when there is one, and the documents it lists to
   read first. Load the runbook the lock names for the item's type, then read the item's
   `NEXT.md` and the artifact it names. AGENTS.md, the board, the module page, the runbook,
   `NEXT.md` and that artifact are the way in.

Read `AUTHORITY.md` again before each merge to `main`, and at no other time. Anything the
owner types into the session applies at once. A source or bug reports the owner hands over go in
through `intake`, as `os-setup-module` *When inputs arrive later* says, never as items written by
hand.

## Starting work on an item

1. Create `item/<ID>` from `main` and switch to it. Add the `main` worktree.
2. `mkdir -p items/<ID>`, then `git mv items/<ID>.md items/<ID>/REQUEST.md` (`BUG.md` for a
   bug), and commit the move alone, so Git keeps the file's history.
3. Move the file's header into `items/<ID>/ITEM.yaml`, with `state: active` and `started_on`
   set to the lock's commit, the chosen method and the `main` commit the branch started
   from, and the request below it unchanged. Write
   `NEXT.md`. Commit and push the item branch.
4. In the `main` worktree, set `active_item`, add the item to `open_items`, render, commit
   and push.

## Sending work

- Every dispatch names: its role and model from `roles/<runtime>.yaml`, its brief or skill,
  its inputs and the files it must not read, the commit it reads, and **one output path**:
  the output's final place in the item folder if it is kept, `.work/<dispatch>/` if not.
- **Reference and forbidden sources.** A research or design dispatch registers each
  `WORKSPACE.yaml` `depends_on` entry, at its pinned revision, as a read-only root, with its
  `use` (`contract` or `reference`) and its `permission` line. Every dispatch carries the
  `forbidden` list: sources no worker reads, whatever its brief says.
- Inside a method's run (deep, a design method), the method's own dispatch layout and
  finding dispositions govern; these rules cover what the runbook dispatches itself.
- Workers start fresh with only their declared inputs. Workers never commit.
- Never tell a worker what to look for, what you suspect, or what an earlier worker
  concluded. Anything every worker of a role must know belongs in its brief.
- Record each dispatch in `NEXT.md` `## In flight` until it is folded.

## Folding and claims

- Fold every return the way its method or runbook says, and dispose of every finding.
- **Check a builder's claim before review.** Re-run the module's validation commands
  yourself and compare the results with the report. Anything red never goes to review.
- A gate's result names the commit it cleared. If that code changes, the gate runs again.

## Questions for the owner

Ask only what is the owner's to decide: product meaning, scope, policy, a fact only the owner
holds, a change to an external boundary, or a ceiling reached. Write it as a decision card in
`NEXT.md`, park the dependent work, and carry on with anything else. A stop for budget offers
less scope beside more budget, with the architect's view of the open work.
When the owner answers, write it under the card at once, as `Answered: <date>: <the answer, in
their words>`, on the item's branch: the card is then closed, and the item can resume. When that
item is parked and the checkout holds another, write it from a worktree of its own branch
(`git worktree add ../<repo>-<ID> item/<ID>`), commit and push there, then remove that
worktree and render on `main`. Record
the answer as a ruling with the owner as decider, and remove the card when the item folds it.
**Never ask the owner what the code does:** a question about existing behavior goes to blind
research.

## Saving

Follow `checkpoint-policy.md`. Before every commit, run
`python3 cli.py checkpoint-check --workspace <checkout>` on the staged files.

- Stage explicit paths, never `git add -A`. Never force-push.
- Commit subjects name one purpose ("Record design review findings and required
  amendments"). Trailers: `Item: <ID>` and `State: <where the item stands, in a few words>`,
  then the repository's own attribution lines.
- Push the item branch first. Then, in the `main` worktree, update the shared records,
  `python3 cli.py render --workspace ../<repo>-main`, commit and push. The board reads each
  open item's `ITEM.yaml` and `NEXT.md` from its branch, so it is current once the branch is
  pushed.
- An item's new files reach `main` only by a merge, so a queue entry or ruling that names a
  file on the item branch is written in the merge that brings that file.
- At the end of each session, add a few lines to `history/LOG-YYYY-MM.md` on `main`: what was
  done and which items it touched.

## Merging to `main`

A bug-fix item merges twice, once for its design and once for the rest; a feature's parent
and slices, and a review, merge as their runbooks say. Before each merge, read
`AUTHORITY.md`. In the `main` worktree:

```bash
git merge --no-ff --no-commit item/<ID>
# edit the shared records this merge brings, such as queue entries for its new bug files
python3 cli.py render --workspace .
git add <the shared records you edited> views/BOARD.md views/FACTS.md   # and decisions/IN-FORCE.md if it exists
python3 cli.py checkpoint-check --workspace . [--design-merge]
git commit && git push
```

Whenever you render, stage every file `render` reports writing, so the next session reads the
same board and fact index you did.

Two passes of `_shared/scope-triage.md` ride on the merge:
- **New bug files.** When the merge brings bug files the item filed (a fix design's chips, a
  build's tickets, a stage terminal review's findings), send one `architect` with the preset
  `queue` before you write their queue entries, and save its return as
  `items/<ID>/QUEUE-PASS.md`. Place each bug as the contract says: queued with a reason, or
  `state: backlog` and out of `QUEUE.yaml`. A review places its bugs in its own step instead.
- **Stale fact citations.** Run the fact pass whenever the board lists stale citations, before
  the next item starts or the next merge, whichever comes first; and whenever `checkpoint-check`
  refuses a merge for one. It refuses the merge of an item that holds a stale citation, whether
  this merge brings it or an earlier one did.
  - **Sending it.** One `architect` with the preset `queue`, occasion `facts`: every stale
    citation the board lists, and any the refusal names.
  - **Keeping it.** Append the return under `## Pass <date>`, never removing an earlier pass: in
    `decisions/FACT-PASS.md` on `main` when the board started it, committed before the item is
    picked; or, when a refused merge started it, abort the merge (`git merge --abort`) and append
    to `items/<ID>/FACT-PASS.md` on the item branch.
  - **Every citation the pass reassessed is cleared, whatever the outcome.** Where its record may
    change (a bug's header), rewrite it. Everywhere else, mark it under the pass as
    `- Reassessed: <path> · DF-01 <old date> -> <new date> · <outcome>`; a frozen design is never
    edited. A mark may name an item's folder (`items/BUG-001/`) to cover every copy of the call
    beneath it, and may keep the `:<line>` a refusal printed.
  - **A call the fact still covers** keeps its disposition: rewrite or mark the citation with the
    new date, then merge again.
  - **A call it no longer covers.**
    - A backlog bug returns to the queue at its recorded severity: `state: queued`, the pass's
      disposition in its header, and its `exposure` line removed, or rewritten if the new call
      rests on a fact too.
    - A Non-goal becomes a new bug file; the Non-goal's citation is marked with that outcome.
    - Where it is a call in an open item's design, the gate that rests on it is held
      (`result: pending`, with the pass as its reason) and the design is reopened for that part,
      as its runbook says. Other gates stay valid. The item merges when its design clears again.

- **Design merge:** the cleared design, its evidence and the item's records; run with
  `--design-merge`, which refuses any source change. An experiment that needed a source change
  stays as a patch or fixture under `evidence/`.
- **Final merge:** code, tests, verification and handback. Verification must apply to the
  exact candidate entering `main`; if a conflict or dependency changes it, re-run the checks.

A feature built in slices lands each slice as its own item.

## Ending an item

- **Complete:** set `state: complete` in `ITEM.yaml` before the final merge. After it, in the
  `main` worktree: clear `active_item`, remove the item from `open_items` and `QUEUE.yaml`,
  render, commit and push. Then remove the `main` worktree, switch the checkout to `main`,
  and delete the item branch, locally and on origin, in that order.
- **Parked:** set `state: parked` in `ITEM.yaml`, push the branch, and in the `main` worktree
  clear `active_item` but keep the item in `open_items` and the queue; render, commit and
  push. Then remove the other worktrees and switch the checkout to `main`; the branch stays.
  It resumes as step 4 of "Starting a session" says. If its design had not merged and the
  source path has moved on `main` since, merge `main` into the item branch when it resumes
  and set `started_on.source_commit` to that commit; the design method's own source checks
  then see what changed. If it was moved onto a newer kit while parked
  (`upgrade --move-open`), merge `main` into its branch when it resumes, so its checkout reads
  the new kit's files.
- **Rejected:** set `state: rejected` with the reason. If work had started, merge the item's
  records to `main` so the reason is kept: in the no-commit merge, first
  `git restore --source=HEAD --staged --worktree -- <source path>`, so no source change
  lands, then `checkpoint-check --design-merge`. Then end it as for complete. A queued item is
  rejected by editing its header on `main`.

## Your context is not the record

A long item outlives any one context. Compaction will happen, and a workspace can reset at any
time; the records exist so that neither matters.
- **A filling context is never a reason to stop,** or to ask the owner to start a new session.
  Keep working. A model cannot predict when compaction comes, and stopping on a guess turns a
  non-event into an interruption.
- **Write as you go.** Each ruling goes to the decision log when it is made, each gate result to
  `ITEM.yaml` when it is reached, each dispatch to its budget record when it is sent, and
  `NEXT.md` says what is in flight and what comes next at every step boundary and before any long
  step. Never keep anything that matters only in your context. Keep no scratch file of your own
  thoughts either: it drifts from the records and invites the next session to trust it over them.
- **What survives what.** A compaction loses nothing written to disk, committed or not. A
  workspace reset loses what came after the last pushed checkpoint, so checkpoints are pushed at
  the events `checkpoint-policy.md` names, and only the work since the last one runs again.
- **After a compaction, a reset, or any doubt about where things stand, resume from the files,
  never from memory:**
  1. Reread the rules first, since they are what a compaction loses most: `AGENTS.md`, this file,
     and the runbook or skill you are running.
  2. Then the records: `NEXT.md`, the item's `ITEM.yaml`, the run's progress record and budget,
     and the latest rulings.
  3. Compare `git status` and the branch with its pushed copy. Keep local work that fits the last
     checkpoint, and redo the step if it does not; then carry on.
- **The only stops are the ones this file names:** a decision card, a ceiling reached, a pause,
  another session holding the module (*Starting a session*), the work finished (*Ending an
  item*), and the planned handoff below, which never waits for the owner.
- **These rules are for sessions that hold the module,** the coordinator and a build session. A
  dispatched worker follows its brief and `AGENTS.md` "Workers": after a compaction it rereads
  its dispatch and the inputs the dispatch names, nothing else, and never pushes.

## Handing off and stopping

- **Planned handoff** (when this session designed and the design clears, with deep or
  `design-plan-next`, so a fresh session builds): push
  the checkpoint, note anything in flight in `NEXT.md`, write the next step, set
  `held_by: null`, render, and push `main`, and start a scheduled session when one is available. The successor claims the module without asking.
- **When no fresh session can be started,** the same session carries on at once, without
  waiting for the owner, and any code-review
  finding that challenges the design goes to a fresh adjudicator subagent.
- **Before stopping for any reason,** update `NEXT.md`, push the checkpoint and release.

## Resuming

| Interrupted when | Do |
| --- | --- |
| The workspace reset | Clone, restore the last pushed checkpoint, and start a session. Anything after it runs again. No worker is still running. |
| The session restarted in the same workspace | Read `NEXT.md` `## In flight`; check each output path before sending the work again |
| The context was compacted | Resume from the files, as *Your context is not the record* says, and carry on without asking |
| A fold stopped partway | Redo the fold, as `checkpoint-policy.md` says |
| A push did not complete | Compare local and remote branches and push what is missing |

## Handback

`HANDBACK.md` names the exact candidate, the source it was tested on, the assumptions about
its consumers, and the checks still owed in the app, using the method `WORKSPACE.yaml` names.
