# Records: formats

Every record lives in the unit's work folder (the binding's `paths.work`) unless named otherwise.
Round files (`-r<n>`) are never overwritten: a later round is a new file, so a ruling that cites an
earlier round can always be followed.

## PREMISES.md (designer)

One neutral question for every fact about the code, another unit's design or the specifications
whose different answer would change a decision in the design. No suggested answers. Each carries an
id (`P01`…) and, after the first round, a mark: `added`, `changed` or `carried`. In a contract sweep
every contract the design relies on is listed, whatever its mark.

## CHANGE.md (designer)

One entry per surface the design touches in existing or planned mechanisms, mechanics only:

```text
## C<k>. <surface>              (new | changed | carried)
- Where: <path, symbol, state or door>
- Before: <today's behaviour, as mechanics>
- After: <the behaviour after the change>
- Newly refused, allowed, delayed, emitted or stored: <...>
- Relies on: <the state, contract or guarantee it uses>
- Must keep true: <quoted from the specifications or a ruling>
```

It leaves out why, alternatives, confidence and any consumer the designer already knows about: the
change researchers must find the consumers themselves. An entry whose Where, After, Relies on or Must
keep true changed is `changed`, even under the same id.

## GAPS-r<n>.md (designer)

Each unknown, the decision it affects, and what would settle it, stated neutrally: no proposed
answer, nothing of the design's argument.

## DISPOSITIONS.md (designer)

One row per material item of every change report: the report and item, one of the five states
(`_shared/feature-deep/evidence-and-readiness.md`), and what the design shows for it (the Build item, the
preservation check, the evidence, the boundary and owner, or the next investigation).

## CHANGELOG.md (designer)

Each revise and fold: what moved and why, and every departure from a ruling, review or report with
its reason. The main reads it; no reviewer does.

## ADVICE-r<n>.md (module architect)

```yaml
status: complete            # or blocked, naming the decisive gap
consult_mode: delegated
model: <the actual model and effort>
provisional: false          # true when run below the role's capability tier
tree:
  - repository: <absolute root>
    head: "<sha>"
    draft_revision: "<the design file's commit>"
    uncommitted_paths_read: []   # or each path with its sha256
```

Then, only the parts that carry something:

1. **Open points.** One entry each, id `AD-<unit>-r<n>.<k>`: the recommendation; the rationale with
   evidence (`path:line`, specification section); the alternatives that matter; `decided-by`
   (`existing-decision(<entry>)`, `architect-recommendation` or `owner-pending`); the premises it
   rests on, by id.
2. **Framing challenges,** each with evidence.
3. **The expansion note:** what existing code grows, why, and how it leads into later units.
4. **Decision cards,** for `owner-pending` only: two or three real options, the recommended one
   marked, what changes under each, and "If you do nothing".
5. **Proposed record updates** to the design-state summary and the architecture record, as exact
   text. The main writes them.

## Rulings (main, in the decision log)

Each numbered decision carries its own authorship line; an entry with one decision may put it at the
entry's head:

```text
4. <the rule, stated in full>. Sources: <specification sections; premises with their round>.
   Decided by: main · Authority: <the mandate's source>
   Advice: AD-<unit>-r<n>.<k> · Disposition: adopted
```

"Decided by" is `main`, `owner` or `existing-decision(<entry>)`. "Disposition" is adopted, departed
(with its reason: missing context, new evidence, a legitimate alternative, or the main's own
judgment), owner-pending, or sent to another owner. For each review finding the ruling also records,
in the words of `_shared/scope-triage.md`: refuted with evidence; `fix-now`; `ticket` (the ticket and
its owner); `other-layer` (the layer and mechanism); `unreachable` (the `exposure` line with the
fact's id and date, or the code, and the severity the finding would have); or `owner` (the card).

## BUDGET.md (main)

A counts table (each limit, used, total) and one appended line per dispatch: number, time (UTC),
step, role key, actual model and effort, round, inputs and the commit read, output file, result, and
any substitution or provisional run. A stop writes the limit reached, every count, the draft's
revision, the open question, the evidence in hand and the next dispatch that would settle it.

## EVIDENCE.md (main)

Two tables and two lists:

- **Premises:** id, round asked, file answered in, commit read, answer (holds; holds differently;
  does not hold; cannot be settled), level reached (specified, built, available), still covering the
  draft (yes; superseded by r<n>; reopened, with why).
- **Change entries:** id, state in the draft (new, changed, carried), report researched in, commit
  read, material items, dispositions written, still covering the draft.
- **Reopened** by a code or ruling change: what changed, what it reopens, the dispatch that will
  cover it.
- **Contract sweeps:** the finding that triggered it, its round, the premises it re-verified.
