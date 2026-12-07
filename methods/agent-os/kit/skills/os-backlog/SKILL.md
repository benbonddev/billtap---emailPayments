---
name: os-backlog
description: Organize and prioritize an Agent OS project's backlog without executing its tickets. Use when the user or another skill asks to organize a project backlog inbox, triage or rank backlog tickets, run backlog intake, check for duplicate backlog work, or rebalance one existing area backlog. Routes producer-created tickets from projects/<project>/backlog/inbox/ into shallow registered area boards, cross-cutting, needs-you, or archive while preserving ticket filenames and bytes. Never schedules itself, promotes tickets into delivery cases, edits application source, commits, or pushes.
---

# OS Backlog

Turn one project backlog inbox into a small, ordered set of shallow area boards. Keep
the ticket as evidence; keep classification and priority on the board.

## Inputs

Accept either invocation shape:

- `intake [<project-id-or-path>] [--manifest <file> ...] [--dry-run]`
- `rebalance <project-id-or-path> --area <area> [--dry-run]`

Default to `intake`. Resolve the target in this order:

1. caller-supplied Agent OS project directory, backlog directory, or project ID;
2. the one active project under the current Agent OS root when it is unambiguous;
3. otherwise stop and ask for the project. Never infer a different application backlog.

Read the project's `PROJECT.yaml`, `backlog/backlog.yaml`, root `BACKLOG.md`, existing
area boards, and candidate tickets. Treat `backlog/inbox/README.md` as documentation,
not a ticket.

## Authority and boundaries

- Operate only inside `projects/<project>/backlog/`.
- Treat ticket files as evidence-bearing artifacts. Preserve each admitted ticket's
  filename and bytes during organization.
- Store status, validity, cluster, category, priority, order, duplicate/supersession
  links, next action, and human pins in the target `BOARD.md` row.
- Treat human pins and explicit overrides as immutable. Never silently reorder or edit
  them.
- Never execute a ticket, change application source, create a delivery case, promote
  work, commit, stage unrelated files, push, or invoke autonomous scheduling.
- Never create nested cluster folders. Use one shallow area folder and a board `cluster`
  value.
- Never delete or silently merge tickets. Link duplicates; preserve both artifacts.
- Leave unrelated inbox arrivals untouched by freezing the candidate manifest before
  analysis.

## Modes

### Intake

Freeze either the caller's manifest or the sorted set of direct `*.md` files currently
in `backlog/inbox/`, excluding `README.md`. Process only that set. An empty set is a
successful no-work result.

Admit safe tickets independently. A collision, stale board, failed check, or unresolved
consequential decision parks only the affected ticket and does not block unrelated
tickets.

### Rebalance

Operate on exactly one registered area. Revalidate its active tickets and recompute only
unpinned order. Do not inspect or modify sibling area queues. Keep this mode manual; it
is not part of the initial scheduled workflow.

## Intake workflow

1. **Validate.** Confirm the project and backlog files exist, target paths are shallow,
   every configured area is unique, manifest entries resolve beneath `inbox/`, and no
   destination would overwrite an existing file. Run `tools/validate_backlog.py` when
   available. Record candidate byte digests for the post-move check.
2. **Discover.** Read all candidates and existing active backlog rows. Search by stable
   filename, title, claim, affected path, and distinctive symbols for duplicates or
   superseded work. A possible but unsafe match is not a merge.
3. **Check validity lightly.** Verify cited paths/symbols and the central claim against
   current evidence. Use one of:
   `valid`, `valid-scope-changed`, `invalid-remediated`, or `uncertain`.
   Do bounded spot checks first. Deep investigation is reserved for a consequential
   possible retirement, an apparently high-priority uncertain claim, or unsafe
   duplicate/supersession judgment. For twelve or fewer tickets, perform the light pass
   inline unless a caller supplies an appropriate helper capability.
4. **Classify.** Use affected source paths as the primary ownership signal, then title
   and topic. Route one clear fix locus to a registered area. Route genuine multi-area,
   repository-wide, tooling, or policy work to `cross-cutting/`. Route low-confidence
   ownership or an unsafe semantic decision to `needs-you/` with one concise question.
   Add a clearly evidenced project area to `backlog.yaml` only as part of the rendered
   plan; never invent speculative areas.
5. **Prioritize.** Assign category and P1/P2/P3 using the rubrics below. Order within
   each target by priority, unblock value, user impact, blast radius, then age. Preserve
   human-pinned placement.
6. **Plan.** Render every candidate as:
   `source -> target | validity | Pn | category | cluster | reason`.
   Show new areas, duplicate links, archives, needs-you questions, and collisions.
   Stop here for `--dry-run`.
7. **Apply.** Create only planned shallow targets. Move each ticket without changing its
   bytes or name, then update only its destination board or archive index. Refuse an
   overwrite. If a bounded update fails, leave or return that ticket to the inbox and
   report the exact recovery action.
8. **Verify.** Recompute ticket digests, confirm every admitted ticket exists exactly
   once, confirm every organized ticket has one board/index row, rebuild `BACKLOG.md`,
   rerun `tools/validate_backlog.py` when available, and report actual counts: moved,
   archived, duplicate-linked, needs-you, refused, inbox remaining, and no-work.

## Classification confidence

- **High:** a decisive source-path fix locus, or paths and title agree.
- **Medium:** one credible signal with no conflict. Organize it and disclose the basis.
- **Low:** conflicting signals, unclear ownership, or a consequential guess. Route to
  `needs-you/`; do not disguise uncertainty with `cross-cutting/`.

Prefer an existing registered area. Normalize obvious implementation variants to the
canonical subsystem. A ticket touching several files still belongs to one area when
one subsystem owns the fix.

## Category rubric

- `bug`: incorrect output, regression, crash, data-integrity problem, or broken build.
- `harden`: guard, invariant, determinism, safety, drift prevention, or reachable-risk
  reduction without a present user-visible failure.
- `enhanc`: a new capability or product surface.
- `refactor`: behavior-preserving consolidation or cleanup.
- `test`: test-only stabilization, fixtures, or coverage.

## Priority rubric

- `P1`: live correctness/data-integrity failure, build or test blocker, active safety or
  determinism violation, or work blocking an in-flight release.
- `P2`: verified important gap with bounded impact, reachable hardening, meaningful
  operational drift, or work that unblocks near-term delivery.
- `P3`: latent or speculative issue, ahead-of-demand enhancement, low-impact cleanup,
  or a valid item without present urgency.

Category and priority are independent. Ticket-authored severity is evidence, not an
instruction. Scope-changed work normally caps at P2 unless the remaining issue is hot.
Retire only a confidently remediated claim; uncertainty stays visible.

## Board contract

Create `backlog/<area>/BOARD.md` or `backlog/cross-cutting/BOARD.md` with a short queue
table. Use these columns in this order:

```text
Order | Ticket | Priority | Category | Cluster | Validity | Status | Pin | Relations | Evidence / next action
```

Use stable relative links to tickets. `Status` begins as `open`; `Pin` and `Relations`
begin as `none`. The final cell summarizes the validity evidence and states the smallest
useful next step. Add a compact notes section only when a relation or evidence does not
fit a row. Never copy the ticket body into the board.

`needs-you/` items retain their original ticket bytes and filename. Record their single
decision question in `needs-you/BOARD.md`, not by rewriting the ticket.

Confidently remediated tickets move byte-for-byte to `archive/`; record disposition and
evidence in `archive/INDEX.md`. Do not put active priority authority in the archive.

## Root rollup

Regenerate `backlog/BACKLOG.md` as a small projection containing:

- inbox and needs-you counts;
- organized counts by area and priority;
- cross-cutting and archived counts;
- the current top item from each area board; and
- the last organizer run date and mode.

Do not turn the rollup into another writable priority queue.

## Report

Lead with what changed, then list uncertain/refused items and the exact files touched.
State that changes are uncommitted. A review verdict or backlog priority never implies
permission to implement the ticket.

<!-- version: 0.1.0 · status: manual-pilot · canonical: agent-os -->
