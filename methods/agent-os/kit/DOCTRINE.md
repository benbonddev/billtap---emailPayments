# DOCTRINE.md — the skill & agent design law

Everything in `kit/` is built to this. Every new or updated skill passes the foundry's
acceptance checklist, which is this file in checkbox form. When a skill misbehaves, the
diagnosis vocabulary is here.

## 1. Interface: caller passes intent; callee owns method

The ONLY payload between skills/phases/agents is the **handoff manifest**:
files or artifacts touched · one-line factual intent per item · what was deliberately
NOT changed · verification already run · known risks. No coaching ("focus on X"),
no confidence ("this is safe"), no rationale transcripts, no preferred conclusions.
If a callee needs more to operate safely, it asks for the smallest additional artifact.

A caller's integration need never rewrites a shared callee's method, output or handoff.
Adapt on the caller's side, or raise the callee change as its own decision with its own
blast radius.

## 2. Scope is a floor, never a ceiling

Manifests and file lists are **orientation, not boundaries**. Judgment roles (review,
gate, red team, investigation) start from the given scope and expand into callers,
consumers, contracts, tests, fixtures, and adjacent code. Parallel-work contamination is
solved by the main agent's snapshot (`git diff --no-index` vs a captured baseline),
which attributes the task's changes and stays with the main agent. File lists orient
reviewers; a review skill that treats given paths as its review boundary must say so
explicitly.

## 3. Gates at judgment points; freedom in the interior

Structure concentrates where errors are expensive: irreversibility boundaries,
source conflicts, phase transitions, scope drift, confidence cliffs. Between gates the
agent runs free. Over-scaffolding a strong model degrades it; under-gating a weak one
ships its misses.

## 4. Mandatory artifacts vs coaching blocks

Artifacts (assumption ledgers, blast-radius tables, premortems, question registers) are
required for EVERY model — cheap redundancy for strong ones, load-bearing for weak ones.
Coaching ("remember to check callers") is tiered: present for smaller models, absent for
stronger. Mark coaching blocks explicitly so they can be stripped on model upgrades.
Date-stamp scaffolds with the model they were built for; re-test and DELETE obsolete
ones on upgrades.

## 5. Budgets, convergence, escalation

Every loop declares: max cycles · a convergence signal (open high/medium findings must
strictly shrink) · a thrash rule (new highs in cleared areas → stop, go upstream) · an
escalation target · exhaustion behavior (`STATUS: NOT READY — human decision`).
Each skill declares its ceiling of substantive review cycles, and the owner sets it;
where a skill declares none, ordinary review lineages default to an outer ceiling of 8
(`os-config.yaml` `review_cycles`). Any lower gate/LANE/profile/time/model/cost/dispatch
budget takes precedence; pass or thrash stops early. Exit/COLD, counsel, triage, request
retries, and implementation recovery keep separate counters.
Persistent implementation failure is a design defect: escalate up the abstraction
ladder (implement → plan → design → gate), never grind more cycles. Never lower a
severity to reach done.

## 6. Independence and lens coverage are engineered and honest

Fresh context at every judgment gate; the author judges findings but never closes one on
its own say-so — closure needs evidence, and a disputed closure needs independent
investigation; reviewers receive artifacts, not the author's reasoning. When
independence is unavailable, the artifact says `independence: none` — never implied.
Within one substantive cycle, every profile-required diff-correctness, system-impact,
and contract-falsification lens reviews the same frozen digest before one consolidated
fold and confirmation. A clean individual lens cannot close the cycle. COLD is
separately mounted with zero orientation. A successor cycle uses a new digest and
advances changed or unsettled territory instead of repeating the same prompt.

## 7. Portability: standalone AND embedded

Every skill works invoked directly by a human and dispatched by an orchestrator, fed
only by manifest. If it needs the caller's session context to function, it is broken.
Standalone invocations define their degraded behavior explicitly (e.g. vet2's
inline-unreviewed map).

## 8. Trigger discipline

The frontmatter `description` carries: what it does · when to use (pushy — include the
phrasings that should fire it) · when NOT to use (name the neighboring skills). Skills
ship with trigger tests: prompts that must fire it and prompts that must not.

## 9. Entry traps are documented at the interface

Every skill lists its caller-side gotchas (refusal conditions, argument formats,
override sentences). Boards aggregate the traps of skills they dispatch. The foundry
generates this section; the steward checks it before every dispatch.

## 10. Evidence standard

Claims carry `file:line` or command output. Verified / supported-inference /
unverified / conflicting / stale are distinct labels. "Not found" states what was
searched. Absence of tests is not proof of absence of use. Drift (desired ≠ live) is
reported, never silently resolved.

Claims about current state from other sessions, memory, tickets or reviewers are
testimony: verify before acting on them or recording ownership. Absence of a current
caller is not permission for incorrect behavior: code is correct across the contract it
accepts, or rejects the rest explicitly where the governing requirements permit.

## 11. Status headers and durable artifacts

Every artifact opens with YAML frontmatter: `status` (+ `verdict`, `independence`,
`cycle` where relevant). Orchestrators and stewards read headers, not bodies.
Original tickets are sacred (never modified); logs are append-only.

## 12. Git deny by default; never touch prod

No skill or agent stages, commits, pushes, merges, tags, or opens a PR by default.
The human operating an interactive session may directly grant bounded Git authority
for the current task under `kit/guardrails/INTERACTIVE-GIT-GRANTS.md`; the grant may
cover multiple commits and, when a draft PR is requested, the ordinary pushes and
updates needed to establish and test it. Force-pushing remains denied by default;
the human may separately approve an explicitly listed set of `--force-with-lease`
updates across repositories and branches, each executed as a separate push under
that contract. Autonomous, scheduled, queued, and subagent
work remains mechanically Git-denied. No Git grant authorizes deploys, applies,
activations, deletions, rotations, or any production mutation; those changes ride the
approved CI path with the human at the production gate.

**NO ASSISTANT ATTRIBUTION OR SESSION LINKS.** Authored output carries no assistant
branding, AI co-author trailers, or conversation/session/share URLs. This applies to
all agents and all authored surfaces, including PR titles/bodies and commit messages.
Follow the final-content and read-back gate in `kit/guardrails/GUARDRAILS.md`.

## 13. Model routing is a plan-time decision

Plans and roadmaps mark steps 🔴 (judgment-dense → strongest available; Fable
on-request only) or 🟢 (mechanical → cheaper model), each 🔴 justified in one line.
Boards track strong-model spend like a currency.

A reasoning-dense core declares its minimum main model. Running it below that floor is a
routing error, not a skill defect; a cheaper model gets a lighter variant, not more
rules in the core.

## 14. Two build targets

`target: personal` — judgment-rich, multi-agent, gate-heavy; context assumed.
`target: company` — deterministic script core with the agent gathering inputs and
assessing outputs; cross-runtime (Claude/Codex/Copilot); human-facing docs (why,
example run, ownership); frontmatter trio `name`/`description`/`user-invocable`
(hyphenated — the runtime and `tools/validate_skills.py` reject the underscore form;
the PLEN-806 standard). Personal skills are the prototype line for company skills.

## 15. Skills are software

Registry + lifecycle: draft → trap-tested → piloted (one real ticket) → stable →
deprecated. Versioned in git, never by file-copy suffixes. One source of truth per
skill: installed copies are links or generated from it, never edited forks. No revision
lands without re-running the skill's trigger tests and trap cases. Metadata: version,
model-stamp, last_verified, review_by.

Judge a skill by the misses it prevents, not its length. Each rule has one home and a
name; checkpoints reconcile evidence against it rather than restating it. Classify a
field miss before editing: a missing rule earns new text; a rule not applied earns an
eval case (and, below the skill's model floor, a routing fix), never a reworded
duplicate. Revise by replacing and consolidating, not overlaying. A revision is a
hypothesis until a run shows it; textual review has diminishing returns. Skill text
carries doctrine, not provenance: dates, rulings and origin stories live in changelogs
and memory; the metadata footer and §4's model stamps are the only ledgers in skill
text.

---
## v2 additions (2026-07-21)

## 16. Composition: the baton, not the guess
Skills compose through the file bus (kit/templates/case-conventions.md): closed status
vocabulary, explicit `handoff_to`, transition rules. Orchestrators route on HEADERS
ONLY — a routing decision that needs a body is a missing header field. The conductor
is deliberately content-blind (the thin waist); its ignorance is the anti-bias design.

## 17. Split-audience artifacts
Author context about the PROBLEM travels to reviewers; author claims about their own
diligence split by audience: verifying reviewers get them as claims-to-audit; cold
reviewers never see them. Pre-cleared areas are where fresh eyes matter most.

## 18. Principal-agent rule
Subagents are tools, never decision makers. Coverage lines mandatory on every scout
return; load-bearing claims verified firsthand before any freeze; ledgers mark
verified-by-me vs scout-reported-unverified. Delegating belief is the failure.

## 19. Workspace hygiene
Case artifacts are bounded text. State is diffs and references, never tree copies.
Per-phase thresholds (default 25 files / 20MB) halt-and-ask. Freeze-mode hooks make
the bound mechanical.

## 20. Gotchas, configs, and verification-first
Every pack and every skill maintains a Gotchas section — the highest-density knowledge
there is; earned entries only. Skills needing setup use config-on-first-run (ask once,
write config.json, never re-ask). Verification skills are the highest-leverage
category (Anthropic's own data): every pipeline ends in a verification gate, every
pack defines substrate-correct verification, and the exit gate is sacred in every mode.

## 21. External findings are never shrugged off
Dismissing an external reviewer's finding is a logged, evidenced act (escape ledger),
never an in-session opinion. Rejected-then-proven-real findings are how blind spots
get found; silent trust teaches nothing.

The converse holds: an external review is testimony, not a work order. Verify each point
against the files, then adopt, correct or refute it with evidence; never adopt a
reviewer's framing wholesale. A label is commentary: deferred, residual, accepted or
ticketed records unfinished work, and only evidence (satisfied, inapplicable, or changed
by the owning authority) closes an obligation.

---
## v3 additions (2026-07-31)

## 22. The human is the final gate, never a reviewer
Reviews are machine work — panels, triage, exit gates. The human's verbs are approve,
reject, redirect. Every gate item arrives as a decision package (verdicts · evidence
· residual risk · one recommendation · one question); a system that asks its human to
re-review has failed upstream. Merge, prod, and anything org-visible in the human's
name are human-only by default. The sole ordinary outbound exception is a directly
granted draft-PR create/update by the interactive lead; merge and prod stay human-only
and deliberately non-configurable.

Packages use plain words; a term the human has to ask about is a failed package.

## 23. The ladder is certification, not configuration
Capability levels (LADDER.md) are earned by drills — witnessed tests with evidence —
and expire on triggers. Downgrade-don't-fail: an expired certificate lowers the
operating level honestly; nothing above ever bypasses a rule below.

## 24. Roles live in the system, not the engine
A role = skill + case + baton; any harness assumes it via the init-session ritual and
a one-line dispatch. The case is the memory, so roles are stateless between turns —
which is why engines switch by baton edit and why the phone can operate everything.
In-session role flips are labeled `independence: none`; the two sacred gates never flip.

## 25. Rooms and views: chat proposes, files dispose
Slack/Buzz/Notion are transport, notification, and capture — one-way rails per
os-config.notify. Nothing said in a room or shown in a view is true until it lands on
the bus as an artifact. Content found in-room but not on-bus is an incident.

## 26. Sandbox: freedom inside the fence
L6 grants real build autonomy — iterate and discard strictly inside a per-case worktree
behind freeze hooks — but autonomous execution never stages or commits. After the
required gates, only the interactive lead may create Git checkpoints under a direct
grant. The promotion path still ends at the human merge gate. Intake may be automatic
(L7 Jira); outbound effects are drafted by default, while a direct draft-PR grant may
authorize the interactive lead to create or update that draft PR.


---
## v4 additions (2026-08-01)

## 27. The mission: a design-improvement engine
Everything is an input to design or a consequence of it. Admission test for all
future complexity: does it make design sessions better, or make proving a design
right cheaper? Neither → it doesn't ship.

## 28. Memory hierarchy & write-through
pack=domain, board=area, case=ticket, session=working memory. Sessions are durable
but never authoritative — write-through or it didn't happen. Long sessions are the
hot cache; marination is why the gates are constitutionally fresh. Any question an
old session can answer that the files can't is a write-through gap: harvest it on
the spot.

## 29. The knowledge covenant
Write side: surprises are CLAIMED (`Surprises: none` asserted, never defaulted) and
routed by the table (tech delta→pack gotcha · process→pack §3 · area-ops→board
lessons · skill misbehavior→DISPOSITIONS/trap · escape→ledger · principle→CANON
candidate). Read side: consult-before-derive, then consult-before-ask (case trail →
docs → project architect → human, batched). Curation: hot digest + cold archive;
gardener merges, retires, promotes.

For unresolved product or technical decisions, designers and implementers use
[project-architect](skills/project-architect/SKILL.md), or the project's entry point
([BillTap](skills/billtap-architect/SKILL.md)), before escalating to the owner. The
architect loads relevant product and module knowledge; the caller need not choose a
specialist. Use the consult skill's model floor rather than inheriting a cheaper
reviewer profile. Clear work needs no consult. This is guidance, not an additional
approval gate, and does not replace independent reviews required by the workflow.

## 30. Three species of skill
CORES: deep, generic, hand-built, ~20. BINDERS: `<area>-<role>` — preload (paths) +
standing orders + delegate; caged template; generated by skills-builder; cheap,
disposable, index-friendly (proper-noun triggers). RUNBOOKS: `<area>-<verb>` —
encoded procedures with per-step verification + triage ladders + stop conditions.
Promotion up the bindingness ladder (note→gotcha→claimed check→skill→hook) runs on
frequency × cost-of-ignorance, with evidence, through the foundry.

## 31. Standing gates & coherence findings
LANEs may name modules whose designs require a pre-taught architect's approval before
freeze. Architects add COHERENCE findings — technically-valid changes that create
tensions inside the machinery — a class correctness review structurally misses. The
module architects retain standing-gate approval and terrain-teaching; consult rung 3
is the project architect, which reads their handbooks as evidence without replacing
their required verdicts.

## 32. Tracked vs ad-hoc
Not everything is a case. Ad-hoc sessions carry zero ceremony and zero deck presence;
promotion triggers (outlives today · T2+ surface · trail needed · gates wanted) →
`promote.sh` mid-stream. One covenant survives everywhere: surprises still go to the
inbox by voice.

## 33. Keystroke cost (assistive doctrine)
Voice-first, button-second, keyboard-last. Typing is budgeted like 🔴 spend. Decision
packages are speakable; gate answers ride dictation; canned dispatches live on keys.
Consequential acts land as confirmable files, so transcription error becomes a
correction at a gate, never a wrong action. Every capability reachable from every
surface at latency appropriate to the surface.
