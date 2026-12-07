# The module binding

The deep feature core is generic; a project binds it with one file, `MODULE-BINDING.yaml`, that
names where the project keeps each thing the core reads and writes. The binding holds paths and
settings only, never copies of the project's rules: reference, do not embed. Its schema id stays
`design-module-evolution-binding-v1`, so bindings written for `design-module-evolution` keep
working.

## Finding it

In order: the path named in the request; `context/MODULE-BINDING.yaml` in a module workspace, which
the feature runbook writes when a phased feature starts and fills in phase by phase;
`MODULE-BINDING.yaml` at the project's root; none. With none, stop and offer to write one from
`_shared/feature-deep/templates/MODULE-BINDING.yaml`, with a context page from
`_shared/feature-deep/templates/MODULE-CONTEXT.md`. A filled-in example for a real project is in
`design-module-evolution`'s `examples` folder.

Agent OS's binder skills (`kind: binder`) cannot select this core: the binder schema names only
`design-plan`, `design-fix-plan` or `auto`. So the binding file is the project's way to dress it.

## What it holds

| Key | What it names | Used by |
| --- | --- | --- |
| `project`, `module_root` | The project and the module's source root | Every role |
| `unit` | What one design is called (`slice`, `feature`, `architecture`) | Wording only |
| `paths.design` | The design file of one unit, with `{unit}` (and `{stage}` if used) | Designer, reviewer, main |
| `paths.work` | The unit's work folder, where every record of this core lives | Main, designer, blind workers (one named input each) |
| `paths.reviews` | Where reviews are saved verbatim | Main |
| `paths.decisions` | The decision log the main rules in | Main, architect, blind workers (read, skipping the entries that rule on the current unit) |
| `paths.state` | The design-state summary of decisions in force | Every role but blind workers' neutral inputs |
| `paths.status` | The table of what is specified, built and available | Main, architect |
| `paths.need` | Where a unit's need is written (its row, owed lines, ticket, or the request) | Mission writer (need preset), designer |
| `paths.progress` | The progress record | Main |
| `paths.owner_questions` | Where decision cards for the owner go | Main |
| `context.page` | The module context page for the architect | Architect |
| `context.checks` | The file every reviewer applies (the project's `CLAUDE.md` or `AGENTS.md`). It also tells every reviewer to open nothing in `paths.work` but the blind reports, and what to check for each preset: for `architecture`, real alternatives for each major decision and the altitude; for `foundation` and `slice`, that the frozen architecture is followed and not reopened | Reviewer, designer |
| `context.vision` | Where the module's intent and goals are written | Architect, designer, reviewer |
| `context.authority` | The order of authority among the project's documents | Every role |
| `context.architecture` | The frozen architecture package, when one exists (`ARCHITECTURE.md`, `API.md`, `CONTRACTS-PLANNED.md`) | Every role but blind workers' neutral inputs |
| `context.contracts` | The contracts as built | Researchers, verifier, architect, designer |
| `availability.registry` | The code that decides what a caller can reach, if any | Researchers, verifier, architect |
| `roles.<runtime>` | The roles file for each runtime; absent, the core's `_shared/feature-deep/roles/<runtime>-roles.yaml` | Main |
| `mandate.source` | Where the owner's standing delegation to the main is written | Main, architect |
| `mandate.owner_cases` | The cases that go to the owner (examples, read with `project-architect`'s rules) | Main, architect |
| `limits` | Tighter limits than the core's, if any | Main |
| `commits` | Who commits the records (`main`, or `none` for a read-only run) | Main |
| `withheld_always` | Paths or globs no blind worker opens: every record that states a unit's goal (the status table, the plan, each unit's request and need) and every authoring record (other runs' work folders, reviews and progress records). Other units' design files stay open. Where the source is a checkout of the whole project, as in a module workspace, list them all | Main, in every blind dispatch |

## Two values that are not paths

A key may hold one of two values instead of a path:
- **`not yet: <what produces it>`:** the input has not been produced yet, for example
  `paths.status: "not yet: the slice plan"` during the architecture phase.
- **`none: <reason>`:** the input will never apply, for example
  `availability.registry: "none: an exported library; availability is its exports"`.

The core treats both as absent, never as an error, and names them in every dispatch that would
have read them, so no worker hunts for a file that is not there. Availability still needs evidence
where the binding says `none`; only the registry is absent.

## What exists decides the inputs

The preset sets what a run designs. It does not decide what is read: **every input that exists is
read.** The module's source, its contracts as built, its status table and its availability evidence
are inputs whenever they exist, in every preset. So a large feature on a module that is already
built researches the code that is there, and an architecture amendment after slices have landed
reads their callers, tests and state paths.

What a preset may find absent, for a module that is new:

| Preset | May be `not yet` | Must exist |
| --- | --- | --- |
| `architecture` | `module_root`, `paths.status`, `context.architecture`, `context.contracts`, `availability.registry`, `context.vision` (the request may carry the vision) | `paths.need` (the request), `context.page` (the architect's pointer to the deployment facts, which the reliability strategy rests on), `context.authority`, `context.checks`, `mandate.source`, the roles files |
| `foundation` | `module_root` (the planned path), `context.contracts`, `availability.registry` | Everything `architecture` needs, and `paths.status`, `context.page`, `context.architecture` |
| `slice` | Nothing: each key is a path or `none` | Every key |

## Rules

- The binding never loosens the core: context rules, the approval rule and the limits stand unless
  the owner tightens them.
- **A missing input stops the run only when it should exist by now.** A key the binding names as a
  path that does not exist stops the run before step 1, naming it. A key marked `not yet` stops the
  run only when the preset's table says it must exist. A key marked `none` never stops it. Output
  paths are made by the run: the main creates `paths.work`, `paths.reviews`, `paths.progress`,
  `paths.owner_questions`, and `paths.decisions` and `paths.state` when a new module has neither
  yet; the designer creates the file at `paths.design`. So `paths.decisions` and `paths.state` are
  always bound as paths, never `not yet`: the main writes rulings and the design-state summary from
  the first ruling round of the first run.
- The roles file named for the session's runtime must have a row for every key the loop uses; a
  missing key stops the dispatch rather than falling back to the main's model.
