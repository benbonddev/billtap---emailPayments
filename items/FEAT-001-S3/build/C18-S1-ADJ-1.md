# C18-S1-ADJ-1: adjudication of the Slice 1 review's P3 ("A newly moved key can wipe a redacted closure from the successor")

- Rule applied: agent-os `kit/skills/_shared/module-build.md`, "Adjudication".
- Inputs read:
  - the cleared handoff `items/FEAT-001-S3/fix-C18/08_HANDOFF.md` (digest cc93c498);
  - the finding, verbatim, from `/tmp/c18adj/finding.md`;
  - the code at the slice's commit `eee4930` (detached checkout `/home/claude/billtap---emailpayments-c18s1`), and `f91b06b` for the gate before the change.
- Also read, to place the finding against the design's own records:
  - `fix-C18/SCOPE.md` (X2 triage row at line 41, ticket T-X2 at lines 60-63);
  - `build/C18-S1-REPORT.md`, "Review dispositions".
- No test was run, because the checkout has no `node_modules`. The mechanism is established by reading the code below. The reviewer's probe and the implementer's reading agree with it.

## Verdict: **the design holds**

The finding is real, but it is not a defect of the design. The design names this exact defect as out of scope and tickets it (Non-goal T-X2). The slice builds what the design specifies. The finding goes to triage like any other finding, and is filed under T-X2.

## Evidence

### 1. The mechanism is real (built, at eee4930)

- `state.ts:27-30`: `MOVED_FIELDS` includes `closedRedacted`.
- `state.ts:184-199`: `move_cycle_state` copies every moved field that is not `undefined` onto the target (`:188-191`).
- `records.ts:200`: `closedRedacted` is a required `bool`, and `cycleStateOrNew` (`state.ts:40`) creates it as `false`. So every move writes the source's value onto the successor.
  - A source key holding `false` therefore overwrites a successor's `true`.
- `combine.ts:364`: this is the only reader. `closedRedacted === true` gives `closed: details_removed`. Losing it makes the successor read open and owing.
- `displace.ts:66-67`: the gate now admits a key holding only non-live allocations when a successor exists.
- `displace.ts:69-76`: such a key's move emits the same `move_cycle_state`.

### 2. The design specifies exactly what was built

- Slice 1, Change: "a stored cycle's key that a host occurrence lists in `replaces` ... is moved when it holds email state or any allocation".
- Seams, "Lineage move (C1)": "The `Change` kinds stay `reallocate` ... and `move_cycle_state`".
- C18-1b requires "one move" for a key whose only email state is an ended payment. The successor's figures in that case come from the moved state.
- The move is also what sets the source key's `displacedAt` (`state.ts:196`). `displace.ts:59` relies on that mark to skip the key on later reads.
- So emitting `move_cycle_state` for an allocation-only key is required by C1, not an implementation choice.
- Dropping the move for such keys, the only change inside the slice, would contradict the seam and C18-1b. The implementer saw this correctly (`C18-S1-REPORT.md`, option 3).

### 3. The defect is the design's declared Non-goal T-X2, already triaged with this exact mechanism

- Handoff, Non-goals: "T-X2: the lineage move's cycle fields (a target holding state, redaction fields, holds after a move): ticket ... None is done here, and none may be done here under this design."
- `SCOPE.md:41` (X2 triage row), part (b): "`closedRedacted` is a required boolean, so the source's `false` overwrites a successor's `true` (`state.ts:188-190`); nothing built sets it true yet".
- Part (a) of the same row names both of the finding's cases: "a successor that already holds state, which turns on S6's run order or on two keys replaced by one".
- `SCOPE.md:61-62`, ticket T-X2:
  - (a) "Cases: a successor holding a newer statement; two keys replaced by one ... decide and record the rule";
  - (b) "Redaction ... Owner: S3 engine. Due no later than FEAT-002's data controls, the first writer."
- The finding's two cases are T-X2 (a)'s two named cases, through T-X2 (b)'s named field.

### 4. The slice adds reach, not a new defect class, and nothing it must do is left wrong

- **Already reachable before this change.** At `f91b06b`, `holdsEmailState` already counted a live allocation (`displace.ts:44-45` there).
  - So a key holding only a live allocation, with no cycle fields, already moved and already wrote `closedRedacted: false`.
  - The finding says the same: "The same overwrite already happened before this change for any K2 that held real email state."
- **What C1 adds.** Keys whose only allocations are reversed, suspended or merged can now write the same `false`. That is wider reach within an existing, ticketed class.
- **No built writer sets `closedRedacted` to `true`.** A search of `src` (excluding tests) finds only:
  - the schema (`records.ts:200`);
  - the default `false` (`state.ts:40`);
  - the reset to `false` on the source key (`state.ts:195`);
  - the reader (`combine.ts:364`).
- So the case is not reachable at this revision. Its first writer is FEAT-002's data controls, which is T-X2 (b)'s due point.
- **Cautious direction only.** The successor reads open and owing, never a false "paid". The finding says so itself.
  - R1 ("no false paid") and principle 7 are not violated.
  - None of R1 to R8 is made incorrect. In particular, R2 is about arrival and supply order. `displace.ts:53` sorts by key text, which is deterministic and independent of supply order.
- **The proposed fix would decide T-X2's open rule early.**
  - The fix direction is "carry a redacted closure forward only". That is a merge rule: which key's redaction survives when two keys, or a key and an existing target, meet on one successor.
  - T-X2 (a) leaves that rule to be decided and recorded ("Either the engine merges by recency, or S6 guarantees displacement runs before any decision reads the new key"). Fixing one field here would decide (a) for that field only, outside the ticket.
  - It would also change `move_cycle_state`, which the handoff lists under "Verified Safe Without Changes".
  - Both are forbidden under this design.

## Disposition for triage (the design holds)

- **Confirmed, P3.** No reachable path exists at this revision, because nothing writes `closedRedacted: true`. The error direction is cautious.
- **Not fixed in Slice 1.** Filed under T-X2, parts (a) and (b), with one added fact for the ticket: C1 (cycle 18) widens the source keys that reach `move_cycle_state` to keys holding only non-live allocations, so the overwrite of a successor's `closedRedacted: true` is reachable from those keys too.
  - T-X2's acceptance should include the finding's two cases:
    - two keys replaced by one, the first redacted-closed and the second holding only an ended allocation;
    - an allocation-only key moving onto a successor that is already redacted-closed.
  - It should also include the key-order dependence the finding notes.
- **Gate impact.** It is P3, and D-008's gate passes when a cycle finds nothing above P3. It does not block the slice.
- **What the slice's tests must not do.** They must not pin the cycle fields that two moves write onto one successor. `C18-S1-REPORT.md` already leaves them unasserted, which is correct: pinning them would pin this P3 behavior against T-X2's later rule.
