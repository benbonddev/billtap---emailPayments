# 06_PREFLIGHT: DESIGN.md revision 2 (move 4a, heavy rung)

Run by the main designer before any review cycle. Each line states the check and its result.

| Check | Result |
| --- | --- |
| Consumer census against the final slice list | Every contract C1..C9 names its consumers; each slice lists "Downstream consumers affected"; FEAT-002 and Phase 2 consumers named for C5, C6, C7, C8 |
| Seam-closure census (C10) | Five changed seams (records, store port, host port, evidence seam, public outputs), every cell filled; no "unknown"; the catalog row was removed with the catalog (DD-10) |
| Requirements trace | O1 → C1..C9, S8, S9; O2 → S2..S8; O3 → S6 (memory store) and S7 (SQLite); O4 → S1 (toolchain, validation), S9 (handback); O5 → S9 and Required Downstream Updates H-01..H-16 |
| Depth | 6 (S1→S2→S3→S4→S6→S7→S9); decomposition audit recorded under Slices; every edge a real ordering |
| Ship criteria name a proving command | all nine |
| Resolution ladder | S1 carries exact files; S2..S9 name files at module level with intent, contract and criterion |
| No assumed contracts | existing shapes cited: BillTap request schema (`paymentAttempt.ts:45-73`), lifecycle results (`billPaymentLifecycle.ts:110-137`), occurrence key (`sourceTarget.ts:23-43`), lock order (`keyedMutex.ts:13-38`); 07's `HostBill` is the spec's shape and the real adapter's conformance is a host obligation; everything else is `proposed — new` |
| Scope law | each section serves O1..O5; the fake mailbox has its contract suite as consumer (DD-11); FEAT-002 ports are types only, the contracts D-001 requires |
| Projection lint | fixed in revision 2 before this preflight: toolchain versions and the full `check` rule set moved into Conventions; the residency brand stated in C7. DD-04, DD-06, DD-09, DD-12, DD-15, DD-16, DD-17, DD-21, DD-22 each appear in a rendered section (S9; C4; C4 and C5; C2 and C3; C4; C6 and Conventions; C3; C5; C4) |
| Smallest change | considered an engine-plus-memory-store foundation; chose the larger set because SCOPE.md requires repository-owned production components and D-001 names the store commit, application layer and test kit |
| Premise registry | P-1..P-4 verified; P-6 verified in use; P-5, P-7, P-8 assumed with flip costs (Residual Risks Accepted) |
| Capability across slices | end-to-end paths: `[EX-20]`, `[EX-21]`, `[EX-22]` run evidence stand-in → `ingestEvidence` → engine → `guardedCommit` → store → reads, through the fake host, first on the memory store (S6), then on SQLite (S7) |
| Discriminating proof | EX-20: owed exactly $20 (not $0, not $70) and both $50 payments still `accepted`, with a card asking whether one did not go through; EX-21: the host's `recordUserPayment` called exactly once across the restart with the same `operationId`, card `saving` before and `applied` after; refused path keeps the card actionable with the reason; EX-22: after Undo the plan revision is higher and the reference engine keeps the reminder, not the receipt; SEQ-29: two taps with one token leave one attempt and one allocation |
| Premortem (three ways this is wrong, each checked) | (1) **03's rules leave some input with no outcome or two:** first-match over an ordered table always yields one; the check that matters is agreement with 03's outcome table, which the S3 enumerator asserts, and the post-S3 checkpoint records any ambiguity as a decision. (2) **The fake host encodes a false BillTap behavior:** every fake behavior the suite pins is cited to research (M-1, M-2, M-3, M-5, M-16) or to 07; the real adapter must pass the same suite in Phase 2 (H-01..H-05); residual risk accepted. (3) **Derived record IDs collide or drift:** IDs are digests of (subject, position, local index); subjects are unique per claim or per (occurrence, prompt); a recompute yields the same IDs by construction, and S2's suite checks `already_applied` on an identical recompute |
| Heavy readiness gate | seam census closed; interleaving matrix C11 both directions for seven competing pairs; crash and restart modeled in C11 and by EX-21; codec, version and reopen named (C2, S7); premises current; every infrastructure component has a real consumer (SQLite store: production and S7; fake mailbox: its suite; `SecretStore`: keyed fingerprints for undone and rejected emails, CYC-17); no test compensates for a missing contract |

Verdict: clean. The opening cycle may be dispatched.
