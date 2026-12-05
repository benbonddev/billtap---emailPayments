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

## Focused preflight before cycle 10 (revision 11, sha256 `704546d6…`)

Scope: the seams the cycle 9 fold touched (C5 port and mapping table, C7 `i_paid` amount and count rules, C4 `act` stale precedence, C9 fake host, S5 and S6 tests, H-01, H-05).

| Check | Result |
| --- | --- |
| Every new term defined once and used consistently (`userPaymentCeilingCents`, `paidInFull`, `manualPayments`, `countedEmailPayments`, `above_billtap_amount`, `settlement_required`, DD-34, DD-35) | yes: one definition each; every use refers back to it |
| Every new behavior has a proving test in a slice | yes: S5 (two fingerprints; ceiling and intent in the fake), S6 (pre-fill under an overlay; ceiling refusal saves nothing; `paidInFull`; the $50 + $50 count case and its later return) |
| Every new host field or behavior is marked `proposed — new` and listed as an obligation | yes: `userPaymentCeilingCents` (H-01); fingerprint check inside begin, A5 withdraw (H-05); `paidInFull` marked as a departure from 07's `CardAction` |
| BillTap cites for the fold verified firsthand at `e7a512b` | yes: `billPaymentLifecycle.ts:145-146, 292-318, 866-885`; `paymentOrchestrationService.ts:634-657` |
| Nothing in the fold writes an email-derived figure to BillTap | yes: amount is the user's or BillTap's; the intent is BillTap-derived or the user's answer; a pre-selection from the combined view is confirmed by the user's tap |

Accretion: DESIGN.md is 1,022 lines (+34 over revision 10), crossing the ~1,000 line mark. Where the lines came from: the C5 mapping rows, the C7 `i_paid` rules, the fake-host fingerprint model and their proving tests, all contract text for the one module write into BillTap. Classification: tables and seams, `length earned`; no presentation residue or compensating guard found.

Verdict: clean. The closing confirmation (cycle 10) may be dispatched.

## Focused preflight before cycle 11 (revision 12, sha256 `c3dcc4a8…`)

Scope: C5 (host shapes, the DD-39 procedure), `combineCycle` (DD-38), the `i_paid` intent rule, DD-40 to DD-42, the fake host and testbed, S3, S5 and S6 tests, H-01, H-02, H-04, H-05, H-12.

| Check | Result |
| --- | --- |
| No consumer still reads a removed field (`adjustmentCents`, `pendingPayment`, `monitoringEvents(since)`) | yes: grep finds each only in the line that records its removal |
| Every BillTap claim the fold rests on verified firsthand at `e7a512b` | yes: the five cites listed in 03's M-17 section |
| `combineCycle` is deterministic and total over its inputs | yes: three branches (expected or statement or closed; no expected with every BillTap payment counting; no expected with a failed or flagged BillTap payment), each a closed formula |
| No attempt can be stranded by the adapter | yes: one transaction, rolled back unless applied; lookup first |
| No request retries forever | yes: transient set closed; any other error with nothing written is `refused: other` |
| Every new behavior has a proving test | yes: S3 (the four `combineCycle` cases and the expected-outranks case), S5 (settlement law; one case per DD-39 step and class), S6 (`partial` intent with counted email payments; incomplete capture; app-layer D+5 re-ask) |
| Class sweep coverage | C5 is the only contract resting on another party's behavior; the rest are the module's own ports |

Accretion: 1,084 lines (+63). The growth is the C5 shapes, the DD-39 procedure and the `combineCycle` branch, all contract text (`length earned`).

Verdict: clean. Cycle 11 (closing confirmation) may be dispatched.

## Focused preflight before cycle 12 (revision 13, sha256 `b7e2e8d4…`)

| Check | Result |
| --- | --- |
| DD-39 order matches every consumer (C9 fake, C11 interleaving row, S6 test) | yes: `already_paid` reachable after a full hand payment |
| `payment_refused` is in `CardKind`, the staleness table, the copy source (01) and a test | yes |
| DD-44 is a closed rule in `combineCycle` with a test | yes: the $60 / $40 / return case |
| The determinism check still bans randomness in `src/` | yes: the nonce comes through the `Random` port |
| Per-step checks are the module-visible subset of 05's eleven | yes: six named; replay already present; the time-and-memory, sender and copy checks belong to FEAT-002's pipeline and scenarios |

Verdict: clean. Cycle 12 may be dispatched.

## Focused preflight before cycle 13 (revision 14, sha256 `909dad3e…`)

| Check | Result |
| --- | --- |
| The settle table is exhaustive over what can change after a BillTap settling payment | yes: its own amount (confirm, update), its own failure, earlier payments of either side (each way a payment stops counting or shrinks: failed, returned, cancelled, withdrawn, displaced, updated), later payments, and links |
| Every way an email payment stops counting is visible to `combineCycle` | yes: failed and cancelled with their dates (07 step 1), withdrawn (`withdrawnPayments`), displaced (`needsPlacing`) |
| 07 exercises 33, 34, 37 and the cycle 11 case give the spec's figures under the table | yes, worked by hand: $70; $50; $10; $60 |
| No consumer reads the removed DD-44 text | yes: the DD-44 row points to DD-45 |
| DD-46 never writes to BillTap and is never linked | yes: stated in C7 and tested in S6 |
| DD-47's key is the same across interpretations of one event and unique within one | yes: `eventIndex` is the parser's position; `kind` distinguishes a statement's claims |

Verdict: clean. Cycle 13 may be dispatched.

## Focused preflight before cycle 14 (revision 15, sha256 `199b780e…`)

| Check | Result |
| --- | --- |
| Every addition to 07's types appears in C7's departures table | yes: checked against DD-09, DD-21, DD-26, DD-27, DD-31, DD-34 to DD-48 |
| `eventKey` forms are disjoint (`N:kind` and `N:owner`) and the seam computes both | yes: `owner` is not a claim kind |
| The monitoring counter cannot go backwards for one `storeId` | yes: `StoreMeta` is never erased, and a new store has a new nonce |
| Data-control rules for manual payments stated as FEAT-002 constraints | yes: C7 |
| S6.1 and S6.2 cover every S6 test once | yes: split by subject (manual payment path or not) |

Accretion: 1,174 lines (+38): contract text and one table (`length earned`).

Verdict: clean. Cycle 14 may be dispatched.

## Focused preflight before cycle 15 (revision 16, sha256 `1bdcc2c0…`)

| Check | Result |
| --- | --- |
| DD-42 never downgrades an outcome that adds protection | yes: the downgrade set is 03's stale-stamp set plus Correct → Reopen (which adds protection); Alert, Reopen, Reconcile, Review, Ignore pass through |
| `uncertain` is an enumerated input of the outcome table | yes: S3 enumerator |
| Every store is opened with the finalizer | yes: one composition root, and `npm run check` bans the raw constructors elsewhere |
| One installation-ID source per store lifetime | yes: `SecretStore` at creation, `StoreMeta` after |
| Plan digest inputs all raise a cycle revision when they change | yes: question cards removed from the inputs |

Verdict: clean. Cycle 15 may be dispatched.

## Freeze preflight (revision 17, sha256 `773f5c87…`): the cycle 15 fold

| Check | Result |
| --- | --- |
| Ingest leaves no email without decisions | yes: one guarded commit; derived IDs make a re-ingest the same write; C11 row added |
| A downgraded outcome has an anchored path back | yes: `runDeadlines` re-decides eligible open claims; the inputs that change it are in the digest |
| `transact` answers the displacement race with `email_changed`, never a throw | yes: rule (2) precedes (4) |
| Shadow and Ask never share an ID | yes: `role` in the preimage |
| Exercise 20's past-due claim lands on the paid cycle | yes, by hand: two $50 payments settle the October cycle; the Nov 1 statement's past-due claim takes October (the occurrence before the statement's), 03 rule 6 reopens it for $20 |
| No new term without a definition or a test | yes |

Freshness at freeze: the design roots are unchanged since GROUND (specs at source commit `5367f540…`; BillTap at `e7a512b0…`, a pinned read-only checkout); every BillTap cite added since cycle 10 was verified firsthand or by the cycle that raised it. Accretion: 1221 lines (+26), contract text.

Verdict: clean. Freeze under the fuel gauge (cycles 13, 14 and 15 added nothing architectural; no open blocker).
