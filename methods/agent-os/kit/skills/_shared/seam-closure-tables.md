# seam-closure-tables.md — claimed tables for the front moves
<!-- kit/skills/_shared/ · v1.0.0 · Used by: Move 1/2 (build them), preflight (verify
     them closed), reviewers (an unclosed required row = blocking finding).
     These are CLAIMED structures: a cell may say "none — earned by search" with the
     search cited; it may never be blank or "unknown" and still pass. The point:
     make "70% front-loaded" enforceable — reviewers verify dependency models, they
     do not repeatedly complete them. -->

## 1. Seam-closure census
**Required for every CHANGED shared or persisted seam** (standard rung and above;
`enforcement: strict` installations require it whenever any seam changes).

| Seam | Writer(s) | Readers | Serializer / sanitizer | Version / migration | Cache / hydration | Terminal rules | Delete / reset surfaces | Fingerprint / equality | Concurrency peers |
|---|---|---|---|---|---|---|---|---|---|

Row rules: one row per seam (a type, schema, file format, event, or contract another
component depends on) · every cell filled or explicitly earned-empty with the search
cited · a new state/field added to a persisted shape fills the WHOLE row (a
persisted-schema change spans types, sanitization, loading, terminal classification,
and writer preconditions — never "local behavior") · each cell's entry cites
`path:line` or `proposed — new`.

**Catches (field-proven classes):** completion states missing from
sanitizer/loader/classifier/writer · a digest consuming a raw structure that changed
· mutation inside a transaction helper · delete surfaces outside the live menu ·
cache lifecycle divergence.

## 2. Interleaving matrix
**Required on ordering / money / persistence triggers (heavy rung), for every pair of
competing operations** — and note the symmetry law: modeling A→B without B→A is the
one-sided-fix failure; both directions or the row is open.

| Op A | Op B | A → B | B → A | Crash after A | Restart / recovery |
|---|---|---|---|---|---|

Row rules: every ordered pair over shared state gets both directions · "crash after
A" states what a restart observes and which invariant holds · "impossible" is a
claim — cite the fence that makes it impossible · a fence in one direction implies a
question in the other, never an answer.

## 3. Heavy-rung readiness gate (preflight verifies before the first candidate freezes)
- [ ] Seam census complete and closed for every changed seam
- [ ] Interleaving matrix: both directions modeled for every competing pair in scope
- [ ] Crash/restart modeled for every persisted transition touched
- [ ] Every persisted shape has codec + version + reload coverage named
- [ ] Product/data premises re-verified still true (premise registry current)
- [ ] Every infrastructure component has a real population AND a real consumer in
      THIS design — dormant enablers are split into their own slice or deleted
- [ ] No test requirement is compensating for a missing contract
Only then does the first review candidate freeze.
