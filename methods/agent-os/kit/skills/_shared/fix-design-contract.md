# Deep fix design contract

<!-- kit/skills/_shared/ · v0.4.0 · Read by every role in the deep fix cores
     (design-fix-plan-next-deep and design-fix-plan-next-deep-team): the main session,
     plan1-turn-into-questions-fix, plan2-research-questions-fix, plan3-design-fix,
     verify-premises-fix, and the architect in its triage preset. It says what each
     role sees, how it is dispatched, and what
     counts as evidence. Each role's own skill says how it works. -->

Deep splits discovery across fresh workers so that no one certifies their own work.
The designer never researches its own hypothesis or checks its own blast radius.
Blind workers establish the facts, and the designer answers them.

## Roles and what each sees

| Role | Receives | Never receives | Returns |
|---|---|---|---|
| **Main session**: designer and dispatcher in `-deep`, dispatcher only in `-deep-team` | everything | (nothing withheld) | dispatches, persisted returns, routing, the human conversation; in `-deep`, the design too |
| **Mission writer** (`plan1-turn-into-questions-fix`) | problem: the source verbatim, plus any open gaps or review raises verbatim · change: `CHANGE.md` | the designer's diagnosis, candidate or confidence; reports; verdicts | `MISSIONS.md` for researchers, `QUESTIONS.md` for the designer |
| **Researcher** (`plan2-research-questions-fix`) | one group of missions and the repository | the source, findings, design, other researchers' reports | `REPORT.md`, `FOLLOWUP.md` |
| **Designer** (`plan3-design-fix`; the main session in `-deep`, a fresh dispatch in `-deep-team`) | the source, rulings, questions, reports, impact reports, verification, the current design and register | in `-deep-team`, any summary or opinion from the main session | the diagnosis, `CHANGE.md`, premises, the design, dispositions, a verdict |
| **Premise verifier** (`verify-premises-fix`) | neutral questions and the repository | reports, design, decisions, expected answers | `VERIFICATION.md` |
| **Gate, reviewers, investigator** | what their own skill names (`_shared/reviewer-handoff.md`, `_shared/investigator-handoff.md`) | prior verdicts, the designer's reasoning, coaching | their native result |
| **Architect** (`project-architect` or the project's entry point, preset `triage`) | the source, the change set, the approach and design once they exist, the raises and gate responses it is asked about verbatim, the evidence behind any re-triage, every research, impact and verification report, the scope ledger, the project's own context, the repositories | the diagnosis, the changelog, the register's answers, any summary from the main session | `SCOPE.md`: a Direction note (counsel), then one disposition per item |

A worker that needs something its column withholds says so in its result. The
main session never relays withheld material in a message.

## Dispatch

One line, nothing else:

```text
Use <absolute path to the role's SKILL.md> (<preset>) on <absolute dispatch folder>.
```

The dispatch folder holds `in/` and `out/`. The main session fills `in/` by copying the
files the role's skill declares for that preset, plus `CONTEXT.md`: the application
repository roots, the revision each is at, and any command grant, and nothing else.
The worker reads `in/` and the repositories, writes only to `out/`, and ends its
final message with the list of files it wrote. Model, effort and budgets are set in
the dispatch arguments, never in the message.

This contract governs deep's roles in place of `_shared/research-contract.md`. They
load it themselves, nothing is embedded in the dispatch, and they write their own
`out/` files.

A worker writes `out/RESULT.md`. Its first line is `verdict: <word>`, using only
the words its skill names. A short summary follows. Every request for further work
is listed as its own line.

**Isolation is procedural.** The worker shares a filesystem with the workspace and is
instructed to read only `in/` and the repositories. Where the host can mount `in/`
alone, record `isolation: enforced`. Never describe procedural isolation as enforced.

**Fresh, independent and blind are different properties.** A *fresh* worker has no
chat history. An *independent* worker has not seen the author's reasoning or earlier
verdicts on the same question. A *blind* worker has not seen the source narrative or
the candidate. A worker given its own earlier report is continuing work, not
rechecking it. A recheck that should be independent gets the current questions and
the repository again, without earlier answers.

## Neutral missions and questions

A mission or question is **neutral** when the worker could reach any conclusion the
code supports, including one the author would not like. Neutral wording keeps every
technical identifier (paths, symbols, record and field names, entry points) and drops
advocacy: no suspected cause, no proposed remedy, no expected answer, no verdict.

> Leading: "Confirm that moving this read to its own connection fixes shutdown."
> Neutral: "From each place the app starts work, trace which operations acquire the
> database writer, when they release it, and what else waits on it."

The mission writer's skill does the neutralizing. The main session copies files and
adds no wording of its own.

## Authority and claims

A requirement stated by the assignment, a ruling or a governing contract is
**authoritative**. A statement about how the code meets it, why it fails, or how to
fix it is a **claim**, and claims get researched. "An exact retry must not apply a
payment twice" is authoritative. "The duplicate happens because preparation drops the
prefix" is a claim until source or a granted reproduction establishes it.

## Evidence

- Cite every statement about code as `path:line` with what is there. Tests show
  intended behavior. Repository prose is context, never proof of behavior.
- **State** includes returned values, serialized tokens and generated artifacts, as
  well as stores, files, caches and memory. A pure function can lose an identity.
- Read a generated file (declarations, schemas, codegen output) when anything consumes
  it, and trace it to its generator.
- After three distinct search strategies find nothing, stop and mark the question
  `trail cold`, listing the searches. That is a dead end, not proof of absence.
- Running code needs a grant: `CONTEXT.md` names the commands. Then only reproduce
  failures, only on a disposable copy, and leave Git state untouched.

**Say how far a claim reaches.** Use one of these words:
- *observed*: these cases were read or reproduced;
- *enumerated*: a defined, finite population was fully examined;
- *derived*: a source invariant covers the whole class;
- *excluded*: evidence puts the population outside the boundary;
- *unresolved*: part of the claim is still open.

An observed example never closes a class. "These two histories produce identical
bytes" says nothing about a family of histories.

## Unknowns

A fact whose different answer would change the repair's ownership, mechanism,
compatibility, ordering or proof stays **open** until evidence settles it or the
design stops depending on it. Labeling it `assumed` does not make it ready.

When only doing the work can settle a fact, the design may place it behind a
**pilot**: what the pilot tests, its observable pass condition, and the stop or
fallback path if it fails. The design never assumes the pilot's result.

An open fact is resolved by whoever can settle it most cheaply: the source, a
researcher, the pilot, the implementer at re-ground (only for facts that change
nothing above), or the human.

## Scope

The repair contains what the item's required behavior needs, plus what preserves the
behavior it affects. An improvement, an independent defect or a new policy found
along the way is recorded and routed to a backlog chip or a human question. It is
never absorbed. A broader principle that also governs unrelated behavior never widens
the item.

**Reachable is not real.** That the code could have produced a state shows the state
is reachable, not that anyone holds it. Whether persisted or issued data exists
outside the repositories is a deployment fact, recorded in `SOURCE.md`. Protection
for a population nobody has shown to exist is a question for the scope triage, never
a default. A state a supported operation produces is real from its first use: an empty
population excuses leaving out repair of history, never the producer
(`_shared/scope-triage.md`).

## The human

Only these reach the human, batched, each with options and a recommendation:
- a product choice the assignment leaves open;
- a deployment fact only the owner holds;
- an authorization or access boundary;
- a resource policy that has run out.

The architect's scope triage sees each of these first, except a question it raised
itself. It answers what an existing decision already settles, and otherwise its
recommendation travels with the question.

A technical unknown is never resolved by asking the human what the code does.
