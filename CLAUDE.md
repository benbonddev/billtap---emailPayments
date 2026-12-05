<!-- Generated from AGENTS.md by module_workspace render. Edit AGENTS.md, not this file. -->

# emailPayments: instructions for every agent

This repository is the module workspace for **emailPayments**. Its planned source root is
`src`; no implementation was supplied, and feature design may refine this layout. Work is run as items by one coordinator session at a time. These
instructions are the same for every agent and every item. `CLAUDE.md` is generated from
this file; edit this one.

## The order of authority

1. The owner's mandate and explicit work boundary in `AUTHORITY.md` govern scope and decision authority. Read `context/SCOPE.md` and `context/HOST-REFERENCE.md`: BillTap is a read-only reference; host modifications are deferred. Within that boundary, the specs in `context/specs/` govern product behavior.
2. A ruling in `decisions/DECISIONS.md` governs where it applies; a later ruling governs an
   earlier one it supersedes. `decisions/IN-FORCE.md` lists those in force; the ruling wins
   over the list.
3. `context/` records what is known about the module: its architecture, contracts and limits.
   `context/REVIEW.md`, when it exists, is the module's review contract: every code review
   follows it.
4. Code and tests establish what is built, never what the module ought to do. Where a
   document and the code disagree, say so.

## Rules never broken

- Resolve gaps through research and design, record justified decisions under the owner's mandate, and continue. A question about what existing code does goes to source research. Ordinary design gaps do not automatically become blocking owner questions.
- Do not present an assumption or a proposed rule, default, fee, tie-break or destination as an established contract. Review proposed behavior against the product intent and record its rationale. Keep host changes as future obligations; do not implement them in BillTap.
- Never produce an expected figure from the code under test.
- Keep three claims apart in every report: specified (the specs or an approved design define
  it), built (the code at the commit read contains and exercises it) and available (a
  consumer can reach it, under stated conditions).

### Module rules, from the supplied documents

Source: `context/specs/BillTap-Email-Payment-Detection/00-Overview.md`, "Design principles". The following is verbatim.

Seven rules govern every decision in this spec; when a design choice conflicts with one, the principle wins.

1. **On-device only.** The phone talks directly to Google: the Gmail API for mail and Google Public DNS for billers' public signing keys. BillTap servers never see mail, tokens, extracted fields or lookups. The only BillTap traffic about email is the one-way download of the rules file and its freshness stamp. The daily wake-up push on iOS is identical for every install and carries no data.
2. **No AI.** Detection uses sender bindings, signatures, templates, built-in patterns and keyword lists; downloaded rules are literal text only. No language models run, on-device or in the cloud, and nothing is trained.
3. **Deterministic and explainable.** The same email, rules and stored verdict always give the same result. Every decision stores the rule that fired, the verification verdict and the email it came from. Every automatic action can answer four questions: what happened, to which payment and bill, on what evidence, and with what authority to change it.
4. **Trust follows direction.** Evidence that changes a payment or holds a reminder must carry a verified signature. Weaker evidence may warn or ask, because a mistake there costs a tap, not a late fee, but it never changes the bill on its own. BillTap never presents an unverified email as coming from the biller.
5. **The user is the fallback.** When rules cannot decide, BillTap asks a one-tap question. It never guesses.
6. **Minimum data.** Fetch only messages from bound senders, headers first. Store extracted fields, a verdict and identity keys, never the email body.
7. **Asking beats being wrong.** A missed detection costs one reminder. A false "paid" can cost a late fee. When in doubt, ask.

Principle 3 extends BillTap's fiduciary-grade standard: every claim is reproducible from inputs. A verdict is recorded when an email is first processed and never recomputed against later DNS, so replay uses the stored verdict.

## The coordinator

The session that holds the module is the coordinator. It starts by reading this file and
`views/BOARD.md`, then follows agent-os `kit/skills/_shared/module-coordinator.md` and the
runbook `agent-os.lock.yaml` names under `runbooks:` for the item's type.

## Where skills come from

Skills and shared rules come from an agent-os checkout at the commit `agent-os.lock.yaml`
pins, and from no other commit. On a host without one:

```bash
git clone https://github.com/benbonddev/agent-os.git ../agent-os
git -C ../agent-os checkout --detach "$(awk '/^  commit:/ {print $2; exit}' agent-os.lock.yaml | tr -d '"')"
export AGENT_OS_ROOT="$(cd ../agent-os && pwd)"
```

Then check the workspace before starting work:
`python3 "$AGENT_OS_ROOT/tools/module_workspace/cli.py" inspect --workspace .`
Models for each role are in `roles/<runtime>.yaml`.

## Workers

- Read only what your dispatch names, plus this file. A blind role does not open files its
  brief rules out, even when they are on disk.
- Write only the output path your dispatch names.
- Never commit, push, or edit `CONTROL.yaml`, `AUTHORITY.md`, `QUEUE.yaml`, `decisions/`,
  `views/` or `history/`.

## Git

Only the coordinator stages, commits and pushes. Shared records are committed to `main`;
each item's work is on its branch, `item/<ITEM-ID>`. Stage explicit paths, run
`checkpoint-check` before every commit, and never force-push.
