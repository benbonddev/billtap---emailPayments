# The setup pattern (shared by every os-setup-* skill)

Follow these five steps with the thing's `kit/templates/setup/<thing>/DEFINITION.yaml`.

1. **Understand.** Take everything Ben supplied. Never ask for it again.
2. **Discover.** For each `needs` entry still empty, try its `discover` sources in order:
   the current project, `AREA.yaml`, `backlog/backlog.yaml`, `.local/repositories.yaml`,
   `packs/`, existing cases, leads and agents. Record where each value came from.
3. **Ask.** For each entry that is `required` and still empty, ask its `ask` question: one
   at a time, short, with the options discovery found and a recommended default. Never ask
   an optional entry; give it its `default`. "You decide" means the default; say which.
4. **Create.** From the thing's template files, idempotently: create nothing that exists,
   overwrite no record. Where the definition names `delegates_to` or a `via`, hand the work
   to that verb; never reimplement it.
5. **Make it known and report.** Do what `tells` says. One rule throughout: **register with
   and notify the responsible scope**: the board, else the area, else the project. A project
   with no areas has one config (`projects/<p>/AREA.yaml`) and one responsible lead (the
   Project Lead), and everything registers there; a small project is fully usable with its
   Project Lead and a few cases. Then print: what was created, what was defaulted, what did
   not resolve, the gaps worth a line, the one next action, and **the state reached**, in
   exactly one of these words:
   - `configured`: its files exist, and something it needs to run does not (a playbook, a
     skill, a knowledge file, a registered repository); name what is missing;
   - `ready to invoke`: everything resolves; Ben or a lead can invoke it now, on demand;
   - `enabled for background work`: it is ready, `enabled: true`, and a trigger is installed.
     Setup never reaches this state by itself; it reports it only when it finds it.

Rules: never invent a fact to avoid a question. Never ask more than creation needs. Never
enable, schedule, commit or push. Everything in `never` is refused by name. Re-running is
safe and refreshes discovered paths only.
