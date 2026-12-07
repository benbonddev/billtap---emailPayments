# Scope triage: the shared contract

<!-- kit/skills/_shared/ · v1.0.0 · One sort, one vocabulary, for every skill that asks an
     architect where a concern belongs: deep's scope triage, evolution's findings, the build's
     consultant, and the module workspace's queue pass. Each skill keeps its own triggers and
     its own record; this file defines the words, their limits and who rules. -->

Reviewers find what can go wrong, and something nearly always can. Triage asks a different
question: is this concern worth preventing in this work, at this layer, now? A valid concern is
not automatically owed. An architect answers, a named role rules, and the owner decides what only
the owner can.

Triage sorts concerns that are valid or plausible. A finding shown wrong on evidence is refuted
first, by the skill's own rules (`finding-disposition-covenant.md` where the skill uses it), and
never reaches triage.

## The words

| Disposition | Meaning |
|---|---|
| `fix-now` | The work's required behavior, or what it must preserve, stays wrong without it |
| `ticket` | Real, but outside this work's required behavior |
| `other-layer` | Owed, but a cheaper mechanism at a named layer satisfies it: a check where the data enters, an error the user can recover from, a format version, a one-off remediation, a documented limit, or a boundary that already rejects the bad state |
| `unreachable` | Nobody can meet it: no population holds the state, and no supported operation produces it (*Where `unreachable` stops*) |
| `settled` | A question bound for the owner that needs no owner: an owner decision, a ruling, a governing contract or the recorded project context already answers it, or it is a technical choice the work leaves to its designer |
| `owner` | A new policy or promise, or a narrowing of what the assignment or a ruling explicitly requires: a decision card |

Older words map onto these: evolution's "outside this unit" is `ticket`, "another layer" is
`other-layer`, "not real" is `unreachable`, and "accepted" is `fix-now`.

## Rules that hold in every skill

- **The architect recommends and never rules.** Its rows are recorded as
  `decided-by: architect-recommendation`, or `existing-decision(<source>)` for `settled`. Who
  rules is set per family (*Who rules*). Only the owner's recorded answer rules an `owner` row.
- **Narrowing is always the owner's.** A disposition that narrows what the assignment or a ruling
  explicitly requires is `owner`, whatever else could be said for it. Reading a requirement by its
  purpose is not narrowing it: a requirement about a population is met by showing, on a dated
  deployment fact, that the population is empty. Narrowing means leaving the required behavior
  wrong for someone who exists, or dropping an outcome the owner asked for.
- **`settled` has limits.** It is never used for a new policy, promise or refusal, for a
  narrowing, for a resource stop, or for a disagreement over one of the architect's own rows.
  Those reach the owner. Every `settled` row is listed for the owner at acceptance and at any stop,
  where he can overrule it.
- **Rarity is not a reason.** A population that does not exist is; a rare one that exists is
  weighed like any other.
- **A missing fact is asked for, never assumed.** When a disposition turns on a deployment fact
  nobody has recorded, the architect returns `owner` and asks for the fact.

## Where `unreachable` stops

`unreachable` needs both:
1. **No population holds the state,** on a dated deployment fact for anything outside the
   repositories, or on the source for anything inside them.
2. **No supported operation produces it,** on the source.

An empty population justifies leaving out repair of history. It never excuses a supported
operation that creates the bad state: that defect is reachable from its first use, even before
anyone holds the result. A state only unsupported means produce (hand-edited storage, a
downgrade, a format nobody issued) is reachable in principle and not real, and may be
`unreachable`.

| Situation | Disposition |
|---|---|
| Nobody holds an old snapshot format, and no supported operation writes it | Migration or repair for it is `unreachable` |
| A supported retry can post twice, though nobody holds a duplicate yet | The producer is wrong: `fix-now` where the work's required behavior covers it, otherwise `ticket` |
| An existing boundary rejects the bad state before it reaches this code | `other-layer`, citing the boundary and how it is observed |
| The protecting boundary is planned but not built | Still owed until it exists, or until a ruling changes the scope |

Keep specified, built and available apart: a planned boundary protects nothing yet.

## Deployment facts and exposure

A deployment fact says what exists outside the repositories: real users, saved states, issued
files, compatibility promises in force. The owner records each with an id and a date, in the
module workspace's `AUTHORITY.md` or the fix core's `SOURCE.md`:

```markdown
- DF-01 (2026-12-01): No real users. No saved simulation exists outside the test fixtures.
```

- **A changed fact takes a new date; a reworded one keeps it.** When what the fact says
  changes, it takes the new date, and every record that cited the old date is reassessed. When
  only its wording changes and nothing a call could rest on does, it keeps its date, so no
  citation goes stale; the owner decides which it is, and the earlier wording stays below it as
  `was: "<earlier wording>" (until <date>)`. A removed fact leaves its id unused.
- **Every call that rests on a fact cites it with its date,** in an `exposure` line:
  `exposure: none held (DF-01, 2026-12-01)`. The date is how a reader sees what the call assumed.
- **Severity never moves to say so.** Severity is how bad the defect is; exposure is who meets it.
  A P1 that nobody can meet today stays a P1, with `exposure: none held (...)`.

## Who rules

The architect advises in every family; who acts on its rows differs.

| Family | The architect | Who rules |
|---|---|---|
| Fix (`design-fix-plan-next-deep`, `-deep-team`) | `project-architect`, preset `triage` | The designer applies every row and may contest one once, with evidence the triage did not have |
| Feature (`design-plan-next-deep`, `design-module-evolution`) | The module architect | The main rules each finding on the advice |
| Build (`implement-slices-fable`, `-astra`) | The build's architect consultant | The implementer rules every finding, and may rule `other-layer` or `unreachable` only when the consultant recommends it |
| Module workspace (the queue pass, the fact pass) | `project-architect`, preset `queue` | The coordinator places each item |

In every family, an `owner` row goes to the owner as a decision card.

**Independence.** The architect runs on the architect's capability tier, on a model other than
the one whose work it weighs, where the runtime offers one. Where it does not, it runs on the same
model and the roles file records `architect_independence: same-model` for that family. A run below
the architect's tier is provisional and never counts as the consult: the tier is not traded for
independence.

## One call, one outcome

What a disposition does depends on what is being sorted.

**A concern inside a design** (fix, feature, build):
- `fix-now`: the design owns it.
- `other-layer`: the design revises the mechanism at the named layer. After the build (a terminal
  review), it closes only when the protection at that layer exists and is observed; otherwise the
  work there is owed, and the finding stays open until it is built.
- `ticket`: listed under the design's Non-goals, and a ticket is filed. In a module workspace the
  ticket becomes a bug item, placed by the queue pass.
- `unreachable`: listed under the design's Non-goals with its evidence, its `exposure` line, and
  the severity the concern would have, so a fact change can turn it into a bug item.
- `settled` and `owner`: as above.

**A bug that is already an item** (a module workspace), by the queue pass:

| Disposition | The bug item |
|---|---|
| `fix-now` | Queued |
| `other-layer` | Queued, with the named layer recorded in its file as where the fix belongs. When that layer is outside this module (the host application, another module), nothing here can build it: `backlog`, with the layer named as the owner of the work |
| `ticket`, `unreachable` | `backlog`: kept with its file, severity, investigation and `exposure` line; outside `QUEUE.yaml` |
| `owner` | Queued, with the decision it needs as its queue reason; its card is raised when it starts, and only it waits on the answer |

## The queue pass (module workspaces)

Every new bug item enters the queue or the backlog by one rule, wherever it was born: a review's
findings, a fix design's chips, a build's tickets, a stage terminal review's findings.

- **When.** Once per occasion: after a review's last investigation is reconciled, before the
  review completes; otherwise at the merge that brings the new bug files. Until the pass, those
  bugs wait as they do today.
- **What `fix-now` and `ticket` mean for a bug.** Here the bug is the assignment, so "outside this
  work" means outside the module's current scope: what its specs, rulings and mandate have it do
  now. A real bug that someone who exists meets, or that a supported operation produces, inside
  that scope is `fix-now`. It is `ticket` only when its fix belongs to scope the module has not
  taken on yet, named with its source (a later slice, a feature not yet requested). A reachable P0
  or P1 is never deferred on the architect's word: putting it aside is a narrowing, so it is
  `owner`.
- **What goes in.** Each new bug item's file, verbatim, with its investigation; the module's
  deployment facts; the context the module records. Nothing of the coordinator's own view.
- **What comes back.** `## Direction` first (*Direction*), then one row per bug: its id, the
  disposition, the reason and evidence, the follow-up (the layer for `other-layer`, the `exposure`
  line for `unreachable`, the card for `owner`), and `decided-by`.
- **What the coordinator does.** It places each bug as *One call, one outcome* says, writes the
  disposition and any `exposure` line into the bug's header, and saves the pass in the folder of
  the item that brought the bugs, as `QUEUE-PASS.md`. Combining bugs that share a cause stays the
  coordinator's reconciliation step; the Direction note may suggest it.
- **A backlog item returns** to the queue by a ruling, or when the fact it cites changes.

## When a deployment fact changes (module workspaces)

Reachability expires with the fact it rests on. The check rides on what the coordinator already
does: it reads the board at session start and `AUTHORITY.md` before every merge.

1. **Stale citations.** A citation is a fact's id and date, `(DF-01, 2026-12-01)`, anywhere in a
   record where calls are applied: a bug's header, a design's Non-goals (a table's column
   included), a ruling in force. By convention it sits on the call's `exposure` line, but the
   check reads every one, wrapped lines included. The architect's own returns (`QUEUE-PASS.md`, `FACT-PASS.md`,
   `TERMINAL-TRIAGE.md`, deep's `SCOPE.md`, evolution's `ADVICE-r<n>.md`) are advice and are not
   checked. A citation whose date no longer matches the fact in `AUTHORITY.md`, or whose fact was
   removed, is stale. It stays stale until it is reassessed; rendering the board again never
   clears it.
2. **At each merge.** `checkpoint-check` refuses the merge of an item that holds a stale
   citation, whether this merge brings it or an earlier merge already did; other items' records do
   not stop it. One architect pass, preset `queue` with the occasion `facts`, reassesses those
   citations, and the merge goes on. Every design reaches its build through a design merge, and
   every build reaches `main` through a final merge, so nothing lands on a stale fact, even when
   the fact changes between the two. An item on another branch is checked at its own merge.
3. **Gates.** A gate whose clearance rests on the changed fact is held until that pass rules;
   every other gate stays valid. This is the one exception to the workspace rule that an edit to
   shared records never invalidates a gate.
4. **What is already on `main`.** `views/FACTS.md` lists every citation of each fact, and the board
   shows the stale ones, grouped by item. Whenever the board lists any, the coordinator runs the
   fact pass before the next item starts or the next merge, whichever comes first. So a backlog
   bug whose fact changed returns to the queue without waiting for a merge that happens to cite
   it.
5. **The outcome.** Every citation the pass reassessed is cleared, whatever it concluded: rewritten
   with the new date where its record may change, such as a bug's header, or marked under the
   pass as `- Reassessed: <path> · DF-01 2026-12-01 -> 2026-12-20 · <outcome>` (`-> removed` for a
   removed fact). A frozen design is never edited. A mark may name an item's folder,
   `items/BUG-001/`, to cover every copy of the same call beneath it: the design, the handoff and a
   review that quotes them. Then:
   - a call the fact still covers keeps its disposition;
   - a backlog bug the fact no longer covers returns to the queue at its recorded severity, with
     its `exposure` line removed or rewritten for its new call;
   - an `unreachable` Non-goal it no longer covers becomes a new bug item;
   - a held gate's item goes back to design for the part that rested on the fact.

Each pass is appended under `## Pass <date>`, and an earlier pass is never removed: in
`decisions/FACT-PASS.md` on `main` when it ran from the board, or in the item's `FACT-PASS.md`
when a refused merge ran it. The `Reassessed` lines in all of them are what the board and
`checkpoint-check` read; every mark is kept, so a fact that changed twice is matched against the
pass that reassessed its current date.

## Direction

Every triage return opens with `## Direction`: a few lines of counsel on the smallest coherent
piece of work, any one misreading or concern behind several items, and the rule at its right
scope, or `Direction: none`. What the architect notices beyond the listed items goes here, not in
a row. Direction binds nothing.
