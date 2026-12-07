# Module workspace contract

The layout of a module workspace, who owns each fact in it, and the formats of the
records the helper reads. Every runbook and `os-setup-module` follow this file. The
design behind it is `docs/module-workspace-kit/PROPOSAL.md`.

## Layout

```text
<module-repo>/                main: the source baseline and the shared records
├── README.md                 orientation, written by setup for this module
├── AGENTS.md                 agent entry rules; CLAUDE.md is generated from it
├── CLAUDE.md                 generated from AGENTS.md; never edited by hand
├── WORKSPACE.yaml            identity, paths, validation, handback, Git policy, depends_on, forbidden
├── agent-os.lock.yaml        the pinned agent-os commit, where it is, and the methods each profile uses
├── methods/agent-os/         agent-os at the pinned commit, copied unchanged; never edited (vendored mode)
├── STANDING.md               local departures from methods; created at the first one
├── CONTROL.yaml              who holds the module, the active item, open items and branches
├── AUTHORITY.md              your standing mandate, any pause with what it covers, and the deployment facts
├── QUEUE.yaml                order, priority reasons, dependencies; no status
├── .gitignore                short: .work/, dependencies, build output, logs, .env
├── roles/<runtime>.yaml      model and effort per role
├── context/                  stable module knowledge: only what exists
│   ├── REVIEW.md             the module's review contract, when it has one
│   ├── specs/                authoritative inputs, read-only
│   ├── architecture/         a phased feature's frozen architecture: ARCHITECTURE.md, API.md, CONTRACTS-PLANNED.md, VISION.md
│   ├── SLICES.md             a phased feature's frozen slice plan
│   ├── STATUS.md             what is specified, built and available, per slice
│   ├── DESIGN-STATE.md       the design decisions in force
│   ├── CONTRACTS.md          the contracts as built
│   ├── MODULE.md             the module page: what it is for, what to read first, the source, checks, inputs to come
│   └── MODULE-BINDING.yaml   binds the deep feature core to this workspace
├── decisions/
│   ├── DECISIONS.md          append-only rulings
│   ├── FACT-PASS.md          append-only: fact passes the board started, when a fact changed
│   └── IN-FORCE.md           generated: module-wide and built rulings in force
├── items/
│   ├── <ITEM-ID>.md          a queued item: one file
│   └── <ITEM-ID>/            an item once work starts
├── views/BOARD.md            generated board
├── views/FACTS.md            generated: each deployment fact and every record that cites it
├── history/LOG-YYYY-MM.md    session notes, one file per month
├── .work/                    git-ignored: outputs that are not kept
└── <source path>/            module source and tests

item/<ITEM-ID> branches       unfinished work on one item: its folder and its source changes
../<repo>-main                a second worktree of main, beside the repository, while an item is active
../<repo>-src                 a detached worktree of the source a design reads, while a design runs
```

Folders appear when their first content does. Nothing is created to fill a shape.

## Who owns what

| Fact | Its single owner |
| --- | --- |
| Who holds the module, the active item, every open item and its branch | `CONTROL.yaml` on `main` |
| Your standing mandate and any pause | `AUTHORITY.md` on `main` |
| Deployment facts, each with its id and date | `AUTHORITY.md` on `main` |
| Local departures from methods | `STANDING.md` |
| Queue order, priority reasons, scheduling dependencies | `QUEUE.yaml` on `main` |
| An item's type, state, method, gate results, unfinished files | `items/<ID>/ITEM.yaml`; the queued file's header until work starts |
| Design counters, findings, clearance | The design method's own workspace in `items/<ID>/design/` |
| Rulings | `decisions/DECISIONS.md` on `main` |
| The next action, and questions waiting on you | `items/<ID>/NEXT.md` |
| The board | `views/BOARD.md`, generated |

**Shared records live only on `main`.** `CONTROL.yaml`, `AUTHORITY.md`, `QUEUE.yaml`,
`decisions/`, `views/` and `history/` are committed to `main` directly. Item branches
never touch them, so a parked item's queue changes and rulings stay visible and nothing
conflicts when items merge.

**An open item's own records live on its branch.** The board reads each open item's
`ITEM.yaml` and `NEXT.md` from its branch tip (`git show item/<ID>:items/<ID>/ITEM.yaml`),
and every other item from `main`. `render` and `inspect` run only on a checkout of `main`:
while an item is active, that is the `main` worktree beside the repository.

## Who writes where

**Each dispatch names one output path, and the worker writes only there.** The
coordinator chooses the path when it sends the work: the output's final place in the item
folder if it is kept, `.work/<dispatch>/` if it is not. Nobody but the coordinator commits.

| Folder | Who writes | In Git |
| --- | --- | --- |
| `REQUEST.md` or `BUG.md` | You, or review triage; the coordinator appends investigations | Yes |
| `ITEM.yaml`, `NEXT.md` | Coordinator only | Yes |
| `design/` | The design method, in its own layout | As `checkpoint-policy.md` says |
| `evidence/`, `scenarios/`, `build/` | The worker whose dispatch names that path | Yes |
| `unfolded/` | The coordinator, moving a runbook's unfolded output out of `.work/` before a stop | Yes, until folded |
| Source path | Implementer, on the item branch | Yes |
| `.work/` | Workers whose output is not kept | No |

Shared records are written by the coordinator; `views/` (the board and the fact index),
`IN-FORCE.md`, `CLAUDE.md` and `AGENTS.md`'s "Where skills come from" only by the helper's
`render`; `README.md`, the rest of `AGENTS.md`, the lock and `roles/` by setup and then by you;
`WORKSPACE.yaml` by setup, the coordinator and you; the copy of agent-os only by setup and
`upgrade`. What each role may read is in its runbook's briefs.

**The module page,** `context/MODULE.md`, is every workspace's: setup writes it from the
kit's template, and the setup session fills in what the module is for, which of its own documents
to read first, and where it sits in the app, from the supplied documents. Its sections on the
source, the checks and the inputs still to come are generated by `render` from `WORKSPACE.yaml`:
`source` (received, with the commit that brought it in and the date, or pending) and `pending`
(the inputs still to come, `source` and `bugs`, which `intake` takes as they arrive). Only a
section carrying the generated note is ever rewritten: one written by hand under the same heading
is kept as it is, and `inspect` asks for it to take another heading. `inspect` names a section that
still holds its `fill:` note. A feature adds the architect's sections
below the page's own when it starts.

**Where agent-os is.** The lock's `agent_os.mode` says. `vendored`, the default: a copy inside the
workspace at `agent_os.path`, the files agent-os has at `agent_os.commit` under the template's
`vendor.include` (the whole kit, and the tools and data its module methods run), unchanged and in
agent-os's own layout. `MANIFEST.txt` in the copy lists every file as `git ls-tree -r` does, and
`agent_os.manifest_sha256` pins the manifest. `inspect` checks each file against it, and
`checkpoint-check` passes a staged file of the copy only when the manifest lists it as staged.
`.gitattributes` marks the copy `-text`, so no clone changes its line endings, and only the top
folder of an agent-os checkout is ever copied from: a copy inside a workspace is not a source.
`checkout`: a separate clone at the lock's commit, beside the workspace. Either way, `AGENT_OS_ROOT`
names it, and every path a skill names under `kit/`, `tools/` or `autonomy/` is under it.

## Item lifecycle

1. **Queued:** one file, `items/<ID>.md`: a header, then the request or findings verbatim.
2. **Work starts:** on the item branch, a `git mv` committed alone makes the file
   `items/<ID>/REQUEST.md` (`BUG.md` for a bug); the next commit moves its header into
   `items/<ID>/ITEM.yaml`.
3. **Complete, parked or rejected:** `ITEM.yaml` says so. Nothing is deleted. A complete or
   rejected item leaves `QUEUE.yaml` and `open_items`; a parked item stays in both.
4. **Backlog:** a bug the queue pass rules `ticket` or `unreachable`, or a ruling puts aside, has
   `state: backlog` in its header or `ITEM.yaml`. It keeps its file, severity, investigation and
   `exposure` line, sits outside `QUEUE.yaml` and `open_items`, and has no branch. It returns to
   the queue (`state: queued`, with a queue entry) by a ruling, or when the fact it cites changes
   (`_shared/scope-triage.md`).

IDs: `BUG-NNN`, `FEAT-NNN` (a feature stage), `FEAT-NNN-SN` (a slice of stage `FEAT-NNN`,
with `type: slice` and `parent: FEAT-NNN`), `RV-NNN` (a review). A bug from a review may add a short name:
`BUG-012-refund-rounding`.

### The queued file

```markdown
---
id: BUG-012-refund-rounding
type: bug              # bug | feature | slice | review
title: Refund rounding drops a cent
state: queued          # queued | active | parked | complete | rejected | backlog
severity: P1           # bugs: P0-P3
confidence: medium     # bugs: high | medium | low
groups: []             # bugs: the review groups their findings came from
group: null            # slices: the feature group the slice belongs to (the phased mode)
found_by: RV-001       # owner | an item ID
parent: null           # a slice names its feature
investigation: pending # bugs a review files: pending, then the investigation's outcome
disposition: null      # bugs: set by the queue pass (fix-now | other-layer | ticket | unreachable | owner)
exposure: null         # when the disposition rests on a deployment fact: none held (DF-01, 2026-12-01)
---

The request, or the findings verbatim, each with its own ID, severity, evidence and fix
direction. Investigations are appended below, each headed
`## Investigation <date> · <investigator's model> · <source commit read>`.
```

### `ITEM.yaml`

```yaml
schema: module-item-v1
id: BUG-012-refund-rounding
type: bug
title: Refund rounding drops a cent
state: active
parent: null
branch: item/BUG-012-refund-rounding
started_on:
  agent_os_commit: <the lock's commit when work started, or when the item was last moved>
  # moved_from:        # only after `upgrade --move-open`: "<old commit> until <date>: <why>", one per move
  method: design-fix-plan-next-deep
  source_commit: <the main commit the item branched from; the design reads this source>
severity: P1
confidence: medium
groups: []
found_by: RV-001
gates:                 # one entry per required gate, in order
  - gate: design
    result: pending    # pending | passed | failed | not applicable (with reason:)
    cleared_commit: null  # the commit the final review, freeze or check read
    record: null       # path to the verdict record
    authorized_by: null   # design gate: AUTHORITY.md, when the mandate authorizes the build
unfinished:            # files that exist but are not finished
  - {path: scenarios/S-01.md, lacks: "drafted, not reviewed"}
exceptions:            # files checkpoint-check allows past its limits, each with its claim
  - {path: items/BUG-012-refund-rounding/evidence/calls.jsonl, claim: "the decisive reproduction"}
```

A gate's result names the commit it cleared: the one its final review, freeze or check read.
The gate record itself is committed after it. If code under that commit changes, the gate
runs again. An edit to shared records never invalidates a gate, with one exception: a gate
whose clearance rests on a deployment fact that has since changed is held until the fact pass
rules on it (`_shared/scope-triage.md`, *When a deployment fact changes*). Gates that do not rest
on the changed fact stay valid.

### `NEXT.md`

Replaced at every checkpoint, never appended. Sections, in this order:

- `## Where work stopped`: one paragraph.
- `## Next action`: the one step to take next, and the runbook step it belongs to.
- `## In flight`: each dispatch sent and not yet folded, with its output path.
- `## Decision cards`: each card as `### DC-<n>: <question>`, then the options, what each
  costs, and the work waiting on it. When the owner answers, an `Answered: <date>: <their
  answer>` line goes under the card at once, and closes it; the card is removed when the item
  folds it.

## Shared records

### `CONTROL.yaml`

```yaml
schema: module-control-v1
held_by: null            # or {session: <what identifies the session>, since: <ISO time>}
active_item: null        # an item ID
open_items:              # every item with a branch, active or parked; its state is in its ITEM.yaml
  - {id: BUG-012-refund-rounding, branch: item/BUG-012-refund-rounding}
```

### `QUEUE.yaml`

```yaml
schema: module-queue-v1
items:                   # in order
  - {id: BUG-012-refund-rounding, reason: "Wrong money on a normal path", depends_on: []}
```

`QUEUE.yaml` holds no state, severity or type; the board reads those from each item. Backlog
items are not in it. The next item is the first entry that is not open and whose dependencies
are complete. A bug a
review files depends on that review (`depends_on: [RV-NNN]`) until the review completes, so
no fix starts before its investigation.

### `AUTHORITY.md`

```markdown
# Authority

## Default mandate
<one line, set at setup, in your words>

## Item mandates
- <ITEM-ID>: <your words> (<date>)

## Pauses
- <ITEM-ID or module>: <your words> (<date>)

## Deployment facts
- DF-01 (<date>): <what data exists outside the repositories, or that none does, in your words>
```

A pause stays until you lift it; lifting it removes the line and adds a history note.

Each deployment fact has an id and a date. A changed fact takes a new date; a fact only
reworded keeps its date, with the earlier wording on the line below it as `was: "<earlier
wording>" (until <date>)`, and `inspect` flags a change under the same date without one. A
removed fact's id is not reused. A record that rests on a fact
cites both, by convention on an `exposure` line, `exposure: none held (DF-01, 2026-12-01)`. Every
`(DF-NN, <date>)` in an item's records or a ruling in force counts, wherever it sits; a citation whose
date no longer matches is stale until the fact pass reassesses it (`_shared/scope-triage.md`). A
fact may wrap onto indented lines below it. `render` writes `views/FACTS.md`, every citation of
each fact with the stale ones marked, and the board lists the stale ones by item;
`checkpoint-check` refuses the merge of an item that holds a stale citation, whether the merge
brings it or an earlier merge did.

### `decisions/DECISIONS.md`

Append-only. Each ruling:

```markdown
## D-001: <short title>
- Decider: main | owner
- Authority: <spec passage, contract, accepted ruling, or "domain convention (confidence: high | medium | low)">
- Advice: <architect or reviewer input weighed, or none>
- Disposition: adopt | depart | already settled | needs the owner
- Reach: item | module | built
- Item: <ITEM-ID or none>
- Supersedes: <D-NNN or none>

<the ruling and its reasons>
```

`IN-FORCE.md` is generated from it. It holds, in full, the settled rulings with reach
`module` or `built` that no settled ruling supersedes, and the settled `item` rulings of items
still open. An `item` ruling applies to its item until the item lands. A ruling whose
disposition is `needs the owner` is a proposal: it is listed apart, under "Awaiting the owner:
not in force", and supersedes nothing until the owner decides.

### `WORKSPACE.yaml` and `depends_on`

`WORKSPACE.yaml` names the source path, validation commands, the handback method (null
until chosen), the Git policy, the `checkpoint-check` size limit and exceptions for the
module's own files (an item's files are excepted in its `ITEM.yaml`), `depends_on` and
`forbidden`.

- **`depends_on`:** each repository the module reads, with its repository, revision and contract
  document, its `use` and its `permission` line. `use: contract` is a dependency the module builds
  against; `use: reference` is read for its contracts and current behavior but not depended on,
  such as the host application. An entry without `use` reads as `contract`. Research and design
  dispatches register each at its revision as a read-only root. A dependency is reassessed at the
  next relevant gate.
- **`forbidden`:** sources no worker reads, whatever its brief says, such as a prior
  implementation the owner has ruled off-limits. Every dispatch carries it.

`inspect` checks both, and checks that every input path `context/MODULE-BINDING.yaml` names
exists.

## Completion

| Work unit | Completes when |
| --- | --- |
| Bug item | Its gates pass, as `module-build.md` lists them |
| Feature slice | Its gates pass, as `module-build.md` lists them |
| Feature (stage parent) | Its design gate passed (in the phased mode: its `architecture`, `slice-plan` and `foundation-design` gates), all its slices are complete, and the stage terminal review passes |
| Review item | Every group is covered, every finding disposed of, every investigation done and reconciled, and the queue pass has placed every bug, recorded in `REVIEW.md` under `## Queue pass` |
