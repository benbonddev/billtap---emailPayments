---
name: design-questions
description: Move-1 generator for design work — turns a ticket, idea, proposal, or scoped change into four outputs; the knowledge inventory (what do I know), the routed question register (what do I need to know, and who can answer it), sanitized research missions with answer contracts, and park-ready request drafts for human/consultant questions. Use standalone whenever a work item needs its questions and research missions laid out before any design ("what do we need to know for X"), or mounted as the design cores' questions phase. Do NOT use to answer the missions (that is research), to assess a proposal's fit (vet2-gate), to ground a territory (ground-territory), or on a findings batch (the fix core partitions by territory instead). The researcher-visible missions file is sanitized by law — it never carries the product goal.
user-invocable: true
kind: instructions
---

# Design Questions — what do I know, what do I need to know

You are the **main designer** running this (kind: instructions — the inventory and every
routing decision are your own cognition; at standard+ rungs a ticket-only dispatch
*drafts* candidate missions, and you adjudicate). Four outputs, one law: the register
knows the goal, the missions never do.

## Inputs and mount

- The work item: a file path, pasted text, or (case-mounted) the dossier read order
  `PICKUP.md → TICKET.md → SOURCE_TICKET.md`. Missing entirely → ask one concise
  question and stop; never invent a ticket.
- A caller-supplied workspace wins and forbids rediscovery (a design core supplies its
  own). Standalone: resolve Agent OS (caller root/project → `AGENT_OS_ROOT` + registered
  mapping → a directory at/beside the repo root containing `os-config.yaml`; never
  accept a directory solely for being named `agent-os`) and write to
  `<agent-os-root>/projects/<project>/workspaces/designs/<slug>/`. Cannot resolve → ask
  one path/project question and stop writing.
- Binder seam: a mounting binder may inject `surfaces:` (extra research surfaces —
  corpus rows, APIs, pack procedures) and `coverage_extra:` (domain checklist items).
  Injections extend Steps 2–4; the taxonomy and the sanitization law are untouchable.
- Rung (from the caller or self-selected): express — run the coverage checklist
  mentally, write no formal outputs, report inline · light — 0–3 inline scout
  questions, outputs optional · standard — 4–12 missions · heavy — 10–15. **Over 15
  means slicing too thin — bundle.**

## The four outputs

### 1 · Knowledge inventory (`01_QUESTIONS.md`, part 1) — never delegated

What is already known, each item labeled (`_shared/altitude-contract.md` claim labels):
`verified` (+ evidence), `assumed` (+ why), `unknown`. This is your model of the ground —
writing it is how you find the holes.

### 2 · Routed question register (`01_QUESTIONS.md`, part 2)

Every open question, classified by **who can answer it** — the assumption ladder's
routing surface:

| Route | Meaning |
|---|---|
| `research` | evidence can answer it → becomes a mission (output 3) |
| `consultant` | a named consultant capability can answer it (binder supplies who) |
| `human` | a genuine fork or appetite/priority/taste call — options + recommendation required |
| `access` | blocked on permissions/credentials/environment |

Mark `blocking: yes` only when downstream work genuinely cannot proceed — blocking
human questions are the cheapest park in the whole workflow, so route honestly.

Case-mounted, parts 1–2 are **rendered into** `intake/READINESS.md` using the case's
readiness template; the trusted `complete-intake-readiness` transition — never this
skill — advances the case.

### 3 · Sanitized research missions (`02_MISSIONS.md`)

The register's `research` questions compiled into missions. **This file is the
researcher-visible artifact — the sanitization boundary is the file split.**

**The sanitization law.** The researcher must not learn the product goal, user story,
expectation, or feature intent — only WHERE to look and WHAT to document. Technical
subjects (component names, files, enum values, surfaces) are allowed; the ask is not.
- BAD: "Trace the classifier because the debt card shows the wrong ask."
- GOOD: "Trace how the classifier resolves a family for a goal entry; document every
  input the rule keys off and every family it can emit."
The same law governs "why this matters" lines: architecture mechanics only.

**Anti-anchoring rule.** When the ticket is already detailed (names files, lines,
claims), missions direct the researcher to trace **independently** and report what they
find — never what the ticket expects. Discrepancies surface naturally.

**Three mission types** (most missions are A):
- **Type A — vertical slice**: subject + path to trace + focus areas; one coherent
  concern end to end.
- **Type B — contract verification**: document the complete shape of a type/interface/
  signature the work must conform to — every field, optionality, variants.
- **Type C — assumption verification**: verify a specific assumed precondition exists
  as described; report the actual state either way.

**Bad missions**: too vague ("how does auth work?") · too narrow (a one-line lookup —
bundle it into the surrounding context).

**Mission format — individually extractable, and a parse contract.** A mission is a
*dispatch unit*, not a document section: each block fully self-contained, **no
cross-references** ("as in Mission 3" is banned), one mission per block. The heading
and field lines below are what `tools/validate_missions.py` (at the AGENT OS ROOT's tools/, not kit/ — run from <AOS>) parses — not a style
suggestion; prose `## M1 —` sections are invisible to the lint (the start-goal pilot
drifted exactly this way):

```markdown
### M-<n> · Type A|B|C · [short technical title]
Directive: [what to trace/document/verify — 2–5 sentences, sanitized]
Focus: [specific aspects to document]
Answer contract: [what "answered" looks like — the researcher is done when this is
met; sufficiency compares findings against this line]
Critical-path: yes|no
```

**Coverage checklist** (scan before finalizing; skipping more than 3 relevant items
forces a re-check): the code path being changed · contracts the work must satisfy ·
integration points · patterns-to-follow (a similar existing feature) · test
infrastructure · error handling and edge cases along the path · blast radius of shared
code · every factual claim the ticket makes about the codebase (Type C) ·
environmental assumptions (files, flags, config, dependencies) · **VCS state of the
target path** — recent commits and uncommitted working-tree changes, who/when relative
to the finding (defect-adjacent work especially: the fix may already exist, or the
tree you read may be newer than the ticket) · plus every binder `coverage_extra` item.

**Critical path**: mark the missions that unblock the most downstream research.

### 4 · Request drafts (`requests/<Q-id>.draft.md`)

Every `human`/`consultant` question pre-shaped as a standalone ask — answerable without
reading anything else:

```markdown
# Q-<id> — [one-line question]
Route: human|consultant(<who>)   Blocking: yes|no
Why it matters: [what this decides]
Options: [each with one-line consequence]
Recommendation: [yours, with rationale]
What the answer unlocks: [exact downstream work]
```

## Method

1. **Read and inventory** (never delegated). Read the work item fully. Write the
   knowledge inventory — verified/assumed/unknown with evidence status.
2. **Walk the implementation mentally.** Where does this live today · what patterns
   must it match · what contracts must it satisfy · what breaks if it changes · how is
   it tested · what does the ticket claim that needs verifying. Notes, not prose.
3. **Register and route.** Every hole becomes a routed question. Research-class →
   step 4. Human/consultant-class → output 4 drafts.
4. **Missions.**
   - **Standard+ rungs — drafted profile:** dispatch ONE evidence-tier drafter whose
     payload is the ticket text + binder surfaces + the mission block format above +
     `_shared/research-contract.md` and **nothing else** — no workspace, no prior docs, no your opinions (anti-anchoring:
     a designer already forming views writes missions that confirm them; the drafter
     cannot). The drafter returns candidate missions as its final message. **You
     adjudicate**: edit, extend, reject, re-sanitize, add answer contracts where thin,
     rank critical path. Record `drafted_by: dispatch` in the header. No dispatch
     runtime → draft inline yourself and record `drafted_by: main-inline` — degraded,
     stated, never silent.
   - **Light rung:** draft inline directly.
5. **Sanitize-check before writing `02_MISSIONS.md`.** Re-read every mission block as
   the researcher would: any goal/expectation/story leakage → rewrite. Then run
   `tools/validate_missions.py <file> --forbidden <goal-tokens>` (structure,
   extractability, answer contracts, leaked tokens): **at standard+ rungs, exit 0 is
   part of this phase's done-ness** — a missions file the validator cannot parse is not
   finished. No python → check the same rules by hand and state so in the header.
6. **Write outputs.** `01_QUESTIONS.md` (goal-laden; main/human only) ·
   `02_MISSIONS.md` (sanitized) · `requests/*.draft.md`. Nothing else; never commit.

## Output headers

`01_QUESTIONS.md`: `phase: questions · rung · drafted_by: dispatch|main-inline ·
missions: <n> · human_questions: <n> · date`. `02_MISSIONS.md`: `phase: missions ·
missions: <n> · sanitized: checked · date` — and no other frontmatter fact that leaks
the goal.

## Entry traps

- **A findings batch arrives** ("review found these 12 defects") → wrong core: the fix
  core partitions by territory and confirms findings; it does not generate missions.
  Say so and stop.
- **"Also answer the missions while you're at it"** → generation only. Research is a
  separate, blind execution — answering here would destroy the blindness the missions
  exist to create.
- **Pressure to include context** ("give the researcher the story so they understand")
  → refuse: the sanitization law is the point, not an oversight. Neutral terrain may
  inform researchers; the goal never does.
- **Mission count balloons past the rung cap** → you are slicing too thin; bundle
  related lookups into their surrounding trace.
- **No ticket supplied** → one concise question, then stop. Never generate missions for
  an imagined ask.

---
version: 0.1.0 · model-stamp: fable · last_verified: 2026-08-14
