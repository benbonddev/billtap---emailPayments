---
phase: vet2
status: cleared
verdict: fits-as-is
gate_round: 1
map_source: inline-unreviewed
date: 2026-12-21
---

# Gate Verdict: FEAT-001-S3 cycle-18 repair, re-entry amendment

## Proposal (verbatim summary)

The proposal completes canonicalization and purpose-specific amount selection, retains complete receipt/credit match groups before choosing placement, and carries all affected payment occurrences into consumer projections. It introduces a correction-specific matching endpoint and separately retains qualified dated-zero evidence for earlier payment-settled cycles. Replay moves to a version-2 context containing the exact event key, the original selection state when distinct, and the complete supplied per-invocation engine state; replay reconstructs the unit through ordinary resolution and evaluation.

## Inline Map

**inline — unreviewed**

Source independently inspected at:

`/workspace/scratch/628c0886f810/emailpayments-resume-src`

Its HEAD is the proposal’s pinned commit, `7fede5571de0c24d696acc5c96f7fd839d2dc526`. Below, `src/...` and source-spec references are relative to that root. `ep/...` references are relative to `/workspace/scratch/23f000ce3682`.

- The engine receives typed state and events, produces proposals, and applies changes to simulated state between units. Persistence and delivery belong to other components (`src/engine/types.ts:92`, `src/engine/decide.ts:166`, `src/engine/state.ts:1`; specification `06-Contracts-and-ownership.md:17`).
- Main resolution caches each event’s units. Later normal units and leftover units use those cached objects against later evaluation state (`src/engine/decide.ts:178`, `src/engine/decide.ts:195`). Refinement intentionally preserves cached candidate information on some paths (`src/engine/decide.ts:550`).
- Current capture records evaluation state, projects it to candidate bills, and stores only a coarse unit-owner descriptor. Current replay resolves against that evaluation state and can fabricate a placeholder (`src/engine/decide.ts:1025`, `src/engine/replay.ts:46`).
- Receipt and credit resolution mix membership with placement and contain first-member selection paths (`src/engine/owner.ts:390`, `src/engine/owner.ts:424`, `src/engine/owner.ts:437`, `src/engine/owner.ts:454`, `src/engine/owner.ts:704`).
- Ordinary watch endpoints depend on the next window, which can depend on statement evidence and whether the preceding cycle is settled (`src/engine/relate.ts:75`, `src/engine/relate.ts:110`). Earlier-cycle zero handling currently excludes cycles that are already payment-settled (`src/engine/decide.ts:977`).
- Combined arithmetic already distinguishes dated balance assertions, later failures, counted payments and closure (`src/engine/combine.ts:140`). The proposed evidence retention can use that existing representation.
- `Decision.inputs` remains generic JSON, while the engine owns its typed format and decoder (`src/records/records.ts:150`, `src/engine/types.ts:253`, `src/engine/replay.ts:71`).

Coverage is sufficient for this scoped architecture judgment. This is an independent inline map, not verification of the proposed implementation.

## Assumption Ledger

| # | Assumption | Status | Evidence |
|---|---|---|---|
| 1 | The active source contains the stated cached-unit decision architecture. | verified | `src/engine/decide.ts:178` caches units; `:190` and `:199` evaluate them against evolving state. |
| 2 | Selection state and evaluation state can differ within one event. | verified | `src/engine/decide.ts:184` resolves once; `:192` applies intervening changes. `src/engine/state.ts:220` can change binding state. |
| 3 | Preserving only binding/revision does not reproduce every cached candidate input. | verified | Cached candidates include their binding view, bill, claims and related email claims (`src/engine/owner.ts:88`, `:96`). The saved descriptor contains only owner kind and binding/revision (`src/engine/decide.ts:1038`). |
| 4 | Current replay can use a different selection or substitute incomplete resolution data. | verified | It resolves from `ctx.state`, selects by kind, and conditionally constructs a placeholder (`src/engine/replay.ts:46`, `:51`, `:55`). |
| 5 | Reconstructing the original unit and then running ordinary refinement/evaluation follows the existing engine boundary. | verified | `unitsOf` constructs units (`src/engine/decide.ts:80`); `decideUnit` performs refinement, facts, rule selection and proposal construction (`:566`). |
| 6 | Exact event key and nullable claim kind represent distinct unit forms. | verified | Single claims and owner decisions receive different keys (`src/engine/decide.ts:80`); several-cycle single-owner units can have `:owner` keys with non-null claims (`:83`). |
| 7 | Duplicate kinds within one interpretation and duplicate event indexes are already refused, while cross-interpretation/cross-event kinds remain valid. | verified | `src/engine/decide.ts:123`, `:128`, `:155`. |
| 8 | Bill-only state projection is not automatically equivalent to the full supplied population. | verified | Global occurrence lookup scans host bills (`src/engine/combine.ts:274`); attempt lookup builds a global ID map (`:285`); allocation grouping is global (`:297`); overlay projection joins payment IDs (`:333`). |
| 9 | Related email claims are selected through the candidate bill’s bindings rather than arbitrary foreign event interpretations. | verified | `src/engine/owner.ts:96` filters interpretations through `state.bindings` and the candidate bill. |
| 10 | Capturing the union of relevant bindings across selection and evaluation states can preserve that event-reader boundary while retaining complete state. | verified | The existing event dependency is binding/bill based (`src/engine/owner.ts:99`); selection and evaluation use different states (`src/engine/decide.ts:184`, `:190`). |
| 11 | Current canonicalization has entry and nested-list gaps; parent ties can observe child order. | verified | Direct `resolveOwner` calls resolution without normalization (`src/engine/owner.ts:117`); `applyChanges` normalizes only its result (`src/engine/state.ts:50`, `:225`); state bindings and cycles are sorted without first normalizing their nested membership (`src/engine/canonical.ts:95`). |
| 12 | Evidence sequence and Change order have operational meaning and cannot be treated as membership sets. | verified | Evidence is appended in `src/engine/state.ts:102` and `:107`; changes execute sequentially from `:83`. |
| 13 | Financial readers currently inherit general amount fallback behavior. | verified | `claimAmount` falls back to any usable amount (`src/engine/relate.ts:189`); correction and credit matching consume fallback amounts (`src/engine/owner.ts:631`, `:705`); scheduled facts do likewise (`src/engine/decide.ts:334`). |
| 14 | Receipt group membership can be truncated by an earlier unplaceable member or first-match selection. | verified | Placement can return null (`src/engine/owner.ts:395`, `:406`); exact-number and multi-match branches choose an initial member (`:438`, `:455`). |
| 15 | Withdrawn matching currently precedes a live exact-number match. | verified | `src/engine/owner.ts:424` precedes `:435`. |
| 16 | Current receipt failure handling can collapse several matching dates into one. | verified | Ended-attempt and reported-failure branches use `find` (`src/engine/owner.ts:459`, `:468`); host entry failure lookup also selects an initial pair (`:337`). |
| 17 | Credit matching can discard later usable anchors and complete group identities. | verified | It selects one matching attempt and only then checks its allocation (`src/engine/owner.ts:706`, `:712`). |
| 18 | Ordinary watch behavior has consumers beyond the correction amount route. | verified | Receipt failure relation uses it (`src/engine/owner.ts:330`); earlier revisions use it (`:621`); credit amount matching uses it (`:710`). |
| 19 | Matching correction amounts and retaining dated-zero evidence solve separate defects. | verified | Correction admission uses watch endpoints (`src/engine/owner.ts:636`); earlier-zero handling separately skips non-open cycles (`src/engine/decide.ts:978`). |
| 20 | Existing balance arithmetic can retain zero evidence and later add back a failed payment without creating a closure. | verified | Dated assertions and closures have separate changes (`src/engine/types.ts:179`, `:185`); assertion arithmetic adds later failures (`src/engine/combine.ts:150`). |
| 21 | D-012/D-013/D-014 support the stated newer-figure, same-figure and dated-zero distinctions. | verified | `ep/decisions/DECISIONS.md:259`, `:279`, `:295`. |
| 22 | C1/C2 can remain one shared allocation-state/last-holder mechanism. | verified | Shared rules are in `src/engine/allocation.ts:14` and `:49`; lineage preserves allocation marks while re-keying (`src/engine/displace.ts:65`). |
| 23 | Version 2 can change engine-owned context without changing generic Decision JSON. | verified | `src/records/records.ts:150`; source `context/CONTRACTS.md:108`; engine format and decoder are in `src/engine/types.ts:253` and `src/engine/replay.ts:71`. |
| 24 | Rejecting version 1 does not abandon externally retained decisions from this new repository. | verified | The recorded owner confirmation expressly establishes that limited fact (`ep/context/MODULE.md:58`). It makes no claim about BillTap’s population. |
| 25 | Host integration, commit/recovery and effect delivery remain separate obligations. | verified | Specification `06-Contracts-and-ownership.md:17`, `:39`, `:41`; `ep/context/MODULE.md:56`. |
| 26 | The amendment’s proposed correctness and capture cost have already been demonstrated. | unverified | The approach explicitly says no candidate implementation has been tested. These remain implementation acceptance obligations, not premises used to establish fit. |

## Verdict & Reasoning

**fits-as-is**

The proposal follows the existing pure-engine, explicit-input and proposal-output architecture. It repairs the meanings carried through existing seams without introducing acquisition, persistence, host mutation or delivery responsibilities into the engine.

C3 preserves the distinction between unordered membership and ordered operations. Purpose-specific financial amounts also match the specification’s requirement that field meaning survive extraction and decision processing; deterministic selection alone cannot supply that semantic guarantee (`02-Detection-and-trust.md:237`).

C4–C7 preserve the distinction between identifying every possible payment and finding an occurrence on which to present the answer. Choosing an anchor after collecting membership addresses the demonstrated first-member behavior without treating missing placement as evidence that the remaining matches do not exist. Keeping complete identities and affected occurrences is consistent with asking when ownership is ambiguous (`03-Decisions-and-scheduling.md:131`, `:158`).

C10’s correction-only endpoint is a bounded proposed policy completion within existing matching. Its restrictions preserve ordinary-window consumers, earlier-revision limits, cancellation behavior and existing ambiguity handling. Separately retaining qualified zero as a balance assertion uses the existing dated arithmetic while preserving the narrower authority required to close an earlier open cycle. That separation is material: matching changes cannot replace missing dated balance evidence.

C11 directly preserves the two inputs the current execution model distinguishes: the state that selected the cached unit and the state that evaluated it. Reusing the resolver and evaluator avoids inventing a second decision procedure. Retaining complete supplied state is justified by the present global joins; a smaller bill projection would require identity guarantees the current public arrays do not establish. Related-event filtering remains aligned with the actual binding/bill reader, and equal-state elision does not discard a distinct input.

The version-2 transition is contained within the engine-owned input format, with an explicit unsupported-version boundary and a recorded population fact supporting rejection of version 1. It does not imply historical migration or future host compatibility has been completed.

The gate clears architectural fit only. The amendment’s regression results, exact reconstruction, canonical bytes, complete consumer projections and capture measurements remain unproved until implementation verification.

## Resolution Record
