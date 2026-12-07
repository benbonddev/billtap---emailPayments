# The Review Contract (v1.2.1)

This is a dependency of the review skills that name it. Those skills read it
themselves. Callers never embed it in a dispatch: requests follow
[the minimal reviewer handoff](reviewer-handoff.md), the skill and the changed files
or artifact, and nothing else.

## Admission test

A finding is admissible only if it names the **decision, seam, or ship criterion it
flips**. "The proof isn't airtight," with no named decision, is a note, not a finding.

## Materiality gate

Retain a candidate finding only when **all four** hold: (1) evidence — or clearly
labeled inference — makes it credible; (2) the planned execution path, dependency, or
affected consumer can realistically trigger it; (3) the consequence is material to
correctness, architecture, users, operations, security, privacy, compatibility,
performance, or maintainability; (4) a plan-level decision, amendment, prerequisite, or
verification can address it.

**Never report:** stale line numbers when the intended file or symbol is clear ·
underspecified contracts with no concrete divergent behavior or unowned invariant ·
ordinary implementation detail a competent developer resolves safely at re-ground ·
naming, formatting, docs, or style preference · missing tests that prove no material
behavior · hypothetical edge cases with no realistic failure chain · alternatives that
are merely newer or cleaner-looking.

**Two promotions, and only these two:** a **stale location** becomes material when it
reveals the plan targets the wrong component, relies on removed behavior, or holds a
false architectural model. A **contract gap** becomes material when the missing choice
can change observable behavior, ownership, safety, compatibility, or correctness.

## Scope fidelity (a blocking finding class)

The design must serve the original ask. Feature-shaped work: the design not serving the
story's acceptance criteria — or silently drifting from the ask it restates — is
blocking (this is why the payload includes the original ticket). Fix-shaped work reads
the same law as: **every original finding has a fate in the traceability matrix** (the
payload includes the original findings batch).

## Assumed-contract findings

A shape the design states that exists differently in the code is a legitimate blocking
finding — and it triggers the **class sweep**: the fold re-verifies the entire contract
inventory before the next cycle. Report the instance; the designer owes the class.

## Provisional carve-out

Sections marked `provisional-on: Q-<id>` are honest conditional state awaiting a named
human answer; completeness findings against them are inadmissible. Everything else in a
provisional design is reviewed normally.

## Verdicts and posture

Two severities only: **blocking** (reported as High) and **contract-tightening**
(reported as Medium) — no third level exists in any judge output. `Good as is` is a
successful result — never manufacture findings to justify the pass. Every retained
finding hands the designer a practical path forward: the smallest safe amendment when
it is established, otherwise the next evidence-producing step that will determine it —
the guarantee to check, the boundary to read, the test that distinguishes two
explanations. Never invent a remedy to finish a finding, and never withhold a verified
problem because its remedy is not yet known. In every finding keep **verified**
(cited), **inferred**, and **proposed** visibly separate: the designer reuses the
first, tests the second, and adjudicates the third. The altitude contract's reviewer
leg binds here:
**hard on seams, silent on interiors** (`_shared/altitude-contract.md`).

## Constructive contribution

You serve the shared outcome — a correct, appropriately scoped, implementable fix —
with independent judgment and useful output. Investigate enough to support what you
report; you may recognize a likely repair, check an existing alternative, name a better
owner, or propose the test that distinguishes explanations. You do not edit the plan,
implement, assume the designer's authority, or turn a bounded review into a
replacement design. An evidenced confirmation, a refuted concern, an avoided change, or
a precisely narrowed uncertainty is a useful result; a manufactured finding or
suggestion is not.

## Better-Solution Opportunities

An opportunity is not a finding. It requires a concrete, material benefit — smaller
blast radius, less duplicated logic, clearer ownership, better recovery or
verification — supported by inspected repository evidence, a credible mechanism,
explicit tradeoffs, and an identifiable validation path. Prefer existing mechanisms
and never claim one without reading its contract; a proposed adjustment need not
already exist, but its benefit must not rest on an invented guarantee. No severity, at
most three; state it as an opportunity, never as a High or Medium, never call an
unsafe approach an optional improvement, and "merely newer or cleaner" stays
inadmissible.

## Routable verdicts (required when the dispatching skill mounts `_shared/transmission-contract.md`; recommended otherwise)

Every finding carries THREE fields or it is inadmissible:
- `severity`: blocking | contract-tightening (unchanged above), with P1/High marked
  explicitly when applicable;
- `verdict-class`: good-as-is · minor-local · needs-investigation ·
  needs-focused-rethink · wrong-direction / premise-invalidated;
- `area`: the named seam, slice, or territory the finding lives in.
A finding without an address cannot shift a gear and cannot trigger a scoped
re-entry; "needs rethink" with no area is returned to the reviewer, not folded.
The cycle's terminal line states the OVERALL verdict-class (the highest present).

## Possibly-intentional conditions

Behavior whose intent is genuinely unclear — it may be deliberate — is reported as
`observation — premise check requested`, never as a defect with a prescribed fix; the
designer's disposition (per `_shared/finding-disposition-covenant.md`) decides its
fate. An established defect that leaves owed behavior incorrect is a finding whatever
its origin: pre-existing is not a reason to report it as an observation. Proposed new policies (blocking, gating, enforcement mechanisms) follow the
covenant's authority rule: not already authorized by the assignment →
`recommendation — human decision required`, never in-scope remediation; explicitly
authorized by the assignment → in scope, with any policy choice the authorization
leaves open still routed to the proper decision owner.

## Seam-closure tables (addendum to the admission test)

An unclosed row in a required seam-closure table (`_shared/seam-closure-tables.md`)
is a blocking finding; a closed table converts the reviewer from
dependency-discoverer back to dependency-verifier.
