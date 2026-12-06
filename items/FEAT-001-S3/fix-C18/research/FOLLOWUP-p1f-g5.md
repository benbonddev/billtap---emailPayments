1. Document every place a `ClaimInput[]` or `EngineEvent[]` would be assembled from C6's input, and how `eventIndex` grouping and `bindings[]` expansion are specified. (Gap: the regrouping step has no text and no code.)
2. Establish how the claim ID and `${eventIndex}:owner` key coexist when an event with no single owner carries several claims of one interpretation, and where the seam would learn the owner before writing claims.
3. Establish `position` (0/1-based) and its relation to `Decision.revision` and `supersedes` across the design documents and rulings.
4. Run the same-kind sweep on the shapes listed under "Not run" (unverified or spam mail, template and generic amount sources, overlays and pending payments, mixed kinds with DD-28 pairs, two binding revisions).
