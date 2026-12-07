# Context rules: what each role is given and never given

The heart of the deep feature core. Each role gets only what its job needs. A reviewer judges whether the design
works for the goal, the acceptance criteria and the vision, so it gets those and the facts, and
nothing from the authoring discussion. Paths in braces are the binding's (`_shared/feature-deep/binding.md`).

| Role | Gets | Never gets |
| --- | --- | --- |
| Mission writer | Need preset: the unit's need (`paths.need`), `paths.state`, `context.vision`. Change preset: `CHANGE.md`. Gap preset: a gap request, or the review findings sent for research | The code, the draft's argument, advice, the progress record |
| Researcher, any round | The one missions file its dispatch names (the only file of `{work}` it opens); the code, tests and specifications at the named commit; the decision log, skipping the entries its dispatch names; other units' design files, read whole | The current unit's design file, the rest of `{work}`, `withheld_always`, `QUESTIONS.md`, `CHANGE.md`, gap requests, advice, earlier reports, the decision-log entries that rule on the current unit, the progress record |
| Premise verifier | `PREMISES.md` (the only file of `{work}` it opens); the code, tests and specifications; the decision log, skipping the entries its dispatch names; other units' design files, read whole | The current unit's design file, `CHANGE.md`, every report, advice, `withheld_always`, the decision-log entries that rule on the current unit, the progress record |
| Designer | The need, every report, the rulings and any advice they cite, `EVIDENCE.md`, the design-state summary, the specifications, the code | Nothing on the authoring side is withheld; in a fold it gets the review and the main's disposition of each finding |
| Module architect | The draft and its open points; `EVIDENCE.md` and the reports it lists; `context.page`; anything in the repository | The main's reasoning, its preferred answer, a suggested verdict |
| Design reviewer, red-team reviewer | One line naming its skill (`plan-review-ultimate`; `vet4-redteam` in the `architecture` preset) and the design file. It reads the rest itself: `context.checks`, `context.vision`, the specifications, `paths.state`, the code, and the blind reports in `paths.work` (`REPORT-*`, `CHANGE-REPORT-*`, `GAP-REPORT-*`, `VERIFICATION-*`). The design file carries the goal, the acceptance criteria and the settled rulings as text | Earlier reviews, the designer's replies and change log, `DISPOSITIONS.md`, advice, the reasoning behind rulings, the rest of `paths.work` (missions, questions, gap requests, `EVIDENCE.md`, `BUDGET.md`), the progress record |

Every blind worker writes only the output file its dispatch names.

## The rules behind the table

- **Facts produced blind may reach a reviewer. Opinions produced while authoring may not.**
- **Blind workers may read other units' designs whole,** because a planned dependency's contract
  often exists only there. They label each from evidence: approved where its review or a ruling says
  so; built only where the code at the commit shows it; available only where the project's
  availability registry, or the consumer's actual path, admits it. Nobody prepares extracts:
  choosing what goes in one can slant.
- **Blind workers never read the current unit's rulings.** The decision log stays open to them for
  other units' rulings and landings. Each blind dispatch lists, by entry id only, the entries that
  rule on the current unit, and the worker skips them whole. A ruling is an authoring conclusion: a
  verifier who has read "refuted with evidence" is no longer checking blind.
- **Reviewer isolation rests on the checks file.** The reviewer reads the repository, where the work
  folders sit, and `plan-review-ultimate` excludes only earlier reviews. The binding's checks file
  tells every reviewer, the same for all, to open nothing in `paths.work` but the blind reports
  (research, change, gap and verification reports). Those are facts produced blind, and the
  reviewer needs the change reports to check coverage itself. Advice, dispositions, questions,
  gap requests and change logs stay closed. The one-line handoff cannot say it.
- **The design file speaks only as a design.** Its "Unknowns" section says what is unknown and why
  it matters, and asks the reviewer nothing. A section addressed to the reviewer steers the review.
- **The reviewer's handoff is one line,** as `plan-review-ultimate` requires. What every reviewer of
  the module applies is in `context.checks`, the same for every review, never in a dispatch.
- **Each review cycle reviews the current design cold.** Earlier findings are not passed on; the
  main checks that accepted earlier findings were closed.
- **`DISPOSITIONS.md` goes to the readiness check, not to the reviewer.** The reviewer checks
  coverage against the change reports itself.
- **A reviewer may find against a ruling** that makes the design fail the goal or the vision. That
  finding goes to the main.
- **The main tells no agent what to look for,** what it suspects, or what an earlier agent concluded.

## What a report may conclude

Every research and verification report keeps three levels apart:

| The evidence shows | The report may say |
| --- | --- |
| An approved design of another unit defines the interface | Specified and approved |
| The code at the checked commit contains and exercises it | Built |
| The consumer in question can reach it | Available, under the stated conditions |

A premise answered from a design and not from code says so in its answer.
