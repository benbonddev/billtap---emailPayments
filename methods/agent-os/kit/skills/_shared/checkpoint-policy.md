# Checkpoint policy

What a module workspace checkpoint commits, and when. Every runbook follows this file;
`tools/module_workspace/cli.py checkpoint-check` enforces the parts a machine can check.

**The rule:** a checkpoint commits what a fresh session needs to continue correctly, plus
what backs any claim the state makes. Everything else stays out. A checkpoint may be
incomplete, but it says honestly what exists, what is missing and what is pending.

Saving is not clearing:

- **Safe to save:** the package says truthfully where things stand. An open finding never
  blocks saving the design that has it; a failing test never blocks saving a candidate on
  its item branch.
- **Ready to implement:** every required design gate has passed.
- **Ready to close:** implementation and verification obligations are met.

## When

Checkpoints happen at events, not on a timer, and every checkpoint is pushed.

| Event | What it saves |
| --- | --- |
| Workspace set up | Two commits: what was supplied exactly as received, then the setup. The first is checked with `checkpoint-check --supplied`: a secret, archive or dependency folder is left out and listed in the commit message |
| A research round or an investigation finishes | Reports, reproduction, conclusions, uncertainties, next assignments |
| The design changes materially | The current design, its evidence, open issues |
| A review, or one group of a review, returns | The review, verbatim, before it is folded: a method's review where the method put it; a runbook's own output moved from `.work/` to `items/<ID>/unfolded/` and listed under `unfinished`. A reset then loses at most a review still running, never one that came back |
| A review is folded | The updated register and counters |
| A required gate passes | Its final result and the commit it cleared |
| An implementation slice reaches a checkpoint | Code and tests, with verification state labelled honestly |
| The item completes | The whole change, terminal review, verification, handback |
| The session pauses, or a step is about to run long | Partial work and an up-to-date `NEXT.md`. A guess that the context is filling up is not an event: a compaction loses nothing on disk, so the session carries on (`module-coordinator.md`, *Your context is not the record*) |

**Before a review or research dispatch,** commit its inputs locally if they changed, so the
work cites a commit. Do not push then: workers end with the session. The next checkpoint's
push carries these commits, because they sit on the item branch.

**An interrupted fold is redone.** If a session stops partway through a fold, restore the
method's tracked files from the last commit (`git restore --source=HEAD -- items/<ID>/design`),
delete only the untracked files the interrupted fold wrote (those newer than the review being
folded; earlier rounds stay), and fold again from the saved review. Only a review that never
returned runs again.

**Push order:** the item branch first, then `main`'s shared records with the board
re-rendered. If the second push does not happen, the work is safe on the item branch and the
board catches up at the next checkpoint.

## Which reviews are committed

| Review | Committed? |
| --- | --- |
| Not yet folded when a checkpoint happens | Yes: the next session needs it to fold |
| The final result of each required gate | Yes, verbatim or as a short verdict record, even a clean review |
| Every review of the deep feature core (`design-plan-next-deep`, `design-module-evolution`) | Yes, verbatim, in its reviews folder: its main checks that each accepted earlier finding was closed against them, and its rulings cite findings by id. Its reviewers never open earlier reviews |
| Every review, as it returns | Yes, verbatim, before its fold (the events table above), so an earlier round, folded since, is already committed. The register keeps every finding verbatim with its disposition, and the fold's commit message names the review: its verdict, what it examined and the commit it read |
| Rendered review copies | Kept until rebuilt from their sources and found identical; on a mismatch the copy is kept and the gap recorded |
| A module review's raw group reports | Yes, each as it returns, in `items/RV-NNN/unfolded/`, until triage folds it |

A review's text that becomes another dispatch's input is committed as that input.

## Everything else

| Material | Checkpoint |
| --- | --- |
| Request and constraints; current design and handoff | In |
| Findings register: every raise verbatim, with its disposition | In |
| Research, impact, verification and closure reports | In |
| Premise answers, decisions and their reasons | In |
| Pending missions and unfinished unique work, listed in `ITEM.yaml` `unfinished` | In |
| The design method's counters and review debt, in its own records | In |
| Reproductions, scenarios, fixtures, independent expected figures, and the scripts they run with | In |
| Validation results: command, revision, environment, result, failures | In |
| Worker `in/` folders | Out |
| `.work/` | Out |

**Bloat, never committed:** receipts carrying payloads (a receipt holds a path and a
SHA-256), repeated copies of the same output, source snapshots (cite a commit), disposable
orchestration scripts, caches, build output, temporary checkouts, archives, chat
transcripts, tool traces and Git SHA ledgers. A script that a retained claim depends on is
evidence: it moves into `evidence/` and is kept.

**Unfinished work is listed in `ITEM.yaml`, not marked inside the files,** so a file need not
change after it is reviewed.

## What `checkpoint-check` refuses

Run it on the staged files before every commit. Anywhere in the workspace it refuses:

- anything under `.work/` or `node_modules/`;
- archives, by name: `.zip`, `.tar`, `.tgz`, `.gz`, `.bz2`, `.xz`, `.zst`, `.7z`, `.rar`;
- secrets it can recognize: `.env` and `.envrc` files (but not `.env.example`, `.env.sample`
  or `.env.template`), keystores (`.p12`, `.pfx`, `.jks`, `.keystore`), private key blocks, and
  tokens with a distinctive shape (GitHub, Anthropic, OpenAI, Stripe live, npm, AWS, Slack,
  Google);
- a file larger than the limit in `WORKSPACE.yaml` (1 MB to start), unless it is named as an
  exception with the claim it supports: in its item's `ITEM.yaml`, or in `WORKSPACE.yaml` for
  the module's own files;
- on a design merge (`--design-merge`), any change under the source path.

Under `items/`, where workers write, it also refuses:

- anything in a worker `in/` folder;
- a dispatch receipt (`receipt.json`, `receipt.jsonl`) larger than 4 KB: a receipt holds a
  path and a SHA-256;
- a text file with an encoded run longer than 4,096 characters, unless it is named as an
  exception.

It warns, without refusing, about what only a person can judge: a password, secret, key or
token assigned a literal value, a bearer token, or a password in a URL. It also warns when
staged files duplicate each other or a tracked file byte for byte, and reports the total size
staged. With `--supplied`, for the first setup commit, a file over the size limit is a
warning: setup names it as an exception in the second commit if the module needs it.

**Size is a heuristic, not the policy.** A large reproduction can be the decisive evidence;
name it as an exception. Encoded content that is evidence, such as a reproduction of an
encoding defect, is allowed the same way.

## Deep compatibility

deep's own workspace stays whole on disk while it runs. This policy decides only what
enters Git, and nothing already committed is pruned. By reading deep 0.6.0: its designer's
inputs never include `07_CYCLES/`; every raise lives verbatim in `REGISTER.md`; and the only
cycle files a later step reads are the review copy the current closer read (freeze compares
against it, and closure checks are sent it) and the current closer's verdict (freeze rests
on it). `module-coordinator-fix` commits every review as it returns, so those and every
earlier round survive a reset. A behavioral cold-resume run has not confirmed it yet.

Deep 0.6.0's scope triage adds two records. `SCOPE.md` is committed at every checkpoint: it is
the ledger the designer applies. A triage packet takes a raise from its `RAISE-<id>.md` or the
review response in `07_CYCLES/`. After a reset that response may be gone, so the raise's
verbatim text in `REGISTER.md` stands in for it, and the packet says so.

Other design methods, such as `design-plan-next`, have not been read this way: their whole
workspace is committed, except `in/` folders.
