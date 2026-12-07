# The Altitude Contract (v1)

One law, three obligations, held by designer, reviewer, and developer **simultaneously**.
Referenced by the design cores, the reviewer skills, `render-handoff`, and the developer
skills; never restated elsewhere — this file is the single wording.

## The law

**Byte-precision decays; decision-precision doesn't.** Anything written about a slice's
interior is stale by execution time, expensive to produce, and review surface that breeds
findings — while the developer re-grounds the slice against fresher ground than the
designer ever had. Interior precision at design time is negative-value. A plan's job is
to carry what re-grounding **cannot** recover: placement decisions, contracts at slice
boundaries, ordering, invariants, absence semantics, ship criteria.

**Exact at the seams, altitude inside the slice.**

## The seam test — the law's operational form

One question per detail: **does more than one party depend on this?**

- **More than one consumer** (another slice, an existing caller, an API client, a
  serialized store, a test asserting shape) → **seam → specify exactly**, evidence-backed.
  An API response shape is never over-specification; a seam can only be specified or
  dangerously left open.
- **Exactly one consumer** (the slice's own implementer) → **interior → intent +
  constraints + ship criterion**; the developer decides at re-ground.
- **Neither** (line numbers, today's signatures) → **perishable fact** → navigation aid,
  declared as such.

Tie-breakers giving the same answer: the **flip test** (if this turns out different, who
has to move?) and the **recovery test** (can the developer derive it correctly at
implementation time from code + constraints?). The test is constant across feature
sizes — complexity raises the seam count, never the rule.

## Resolution ladder (precision vs. distance from ground)

Depth = the longest chain over ship-criterion-bearing slices. Depth 0–1 slices may carry
exact working sets. Depth ≥ 2 slices get **intent + contract + ship criterion only** —
byte-exact specification of a slice whose ground does not exist yet is fake precision.

## Shelf life

Every design states its `shelf_life`. Past it: **re-ground, don't re-prove.** Claims are
made with commands (`rg …`), never byte manifests.

## Claim labels — the design↔developer interface

Every factual claim carries exactly one label; each label is an instruction:

- **`verified`** (+ `path:line`, as-of) — read from code, not remembered. Developer:
  fast-confirm anchors, then trust. Past shelf life → re-ground.
- **`assumed`** (+ rationale, flip cost) — Developer: **verify before writing any
  code**; decision-altitude wrongness escalates, never silently adapts.
- **`proposed — new`** — the design creates it; a seam decision. Developer: build
  exactly to spec.
- **`provisional-on: Q-<id>`** — awaiting a human answer. Developer: blocked until
  resolved or explicitly excluded from approved scope.

## The three obligations

- **Designer**: seams, decisions, and ship criteria exact and evidence-backed —
  existing-contract shapes cited, never assumed (a cited shape was read and cannot be
  slightly off); interiors at module/contract altitude; depth stated; shelf life
  declared; delegation explicit (a slice reading intent + ship criterion is a visible
  delegation, not an omission).
- **Reviewer**: a finding is admissible only if it flips a decision, a seam, or a ship
  criterion. Stale line numbers, harmless underspecification, and ordinary
  implementation detail are at most notes. Hard on seams — an under-specified seam is a
  blocking contract gap. Silent on interiors.
- **Developer**: ground-or-freshen every slice before code; verify the slice's ASSUMED
  rows first — the cheapest moment a wrong assumption can die; interior deviations
  logged; **decision-altitude deviations escalate — never silently adapt.**

Drop any leg and it collapses: altitude plans + nitpicking reviewers = churn; altitude
plans + no developer re-ground = bugs; exact plans + re-grounding developers = precision
paid for twice.
