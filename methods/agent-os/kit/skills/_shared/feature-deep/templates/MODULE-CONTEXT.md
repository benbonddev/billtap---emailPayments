# The module architect's context: where each kind of knowledge lives

A page of pointers for the module architect. It states no rule of its own; every rule lives in the
file it points to, and that file wins. Kept by the main. Replace each line with the project's own
file and section; leave out a line the project has no file for, never invent one.

## The order of authority

Which document wins on behaviour, which on intent, which on outside contracts, and how a later
decision governs an earlier one. Where the owner's standing instructions are written. Old plans are
evidence of an intended design, not proof it shipped; live code shows what is built, not what the
module ought to do.

## Four kinds of knowledge

| Layer | The question it answers | Where it lives |
| --- | --- | --- |
| A. Intent and boundaries | What is the module for, and what will it never own? | The vision, goals and "what it will not do" sections; the specifications |
| B. Verified implementation | What exists, and what can the next unit rely on? | The code at HEAD; the availability registry, if any; the status table; the progress record's last note |
| C. Decisions in force | What is settled, by whom, and what is still waiting? | The decision log (the authority); the design-state summary; the unit's `EVIDENCE.md` |
| D. Future direction | What will later units need from this one? | The roadmap or unit list with what each owes the next; the architecture record |

## Deployment facts

What data exists outside the repositories (users, saved states, issued files) and which
compatibility promises are in force, each with its date and where it is recorded. "None yet" is a
fact worth writing, with its date. Code that could produce a state shows it is reachable, not that
anyone holds it.

## Who owns what outside the module

The neighbouring modules, the caller and the specification's authors, each with what they decide and
where its open questions are kept.

## Summaries known to be stale

Each document known to lag the code or the decisions, and what to read instead.
