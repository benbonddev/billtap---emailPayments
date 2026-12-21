---
phase: vet2
status: needs-decision
verdict: incomplete
gate_round: 1
map_source: inline-unreviewed
date: 2026-12-21
---

# Gate Verdict: FEAT-001-S3 cycle-18 repair, re-entry amendment

## Proposal (verbatim summary)

The proposal completes C1–C11 across the existing four repair slices, preserving the pure engine and leaving application persistence, actions and host integration to S6. The new C7a amendment expands non-picker question coverage to the unit occurrence, named payments’ last-held occurrences, named host-entry occurrences and every unreversed allocation occurrence of a named attempt.

## Inline Map

**inline — unreviewed**

Source independently inspected at `/workspace/scratch/628c0886f810/emailpayments-resume-src`, HEAD `7fede5571de0c24d696acc5c96f7fd839d2dc526`. Source references below are relative to that root.

- The engine accepts typed state and returns proposals containing changes, cards and replay inputs. It applies changes in sequence without mutating the supplied state (`src/engine/types.ts:53`, `src/engine/types.ts:282`, `src/engine/state.ts:49`).
- Event resolution is cached at an event’s first main-loop unit. Later units refine that cached resolution against the current evaluation state (`src/engine/decide.ts:180`, `src/engine/decide.ts:550`).
- Allocation status and last-holder selection belong to one leaf module. A correction reverses every allocation of its attempt whose `reversedAt` is absent, including suspended and merged allocations (`src/engine/allocation.ts:14`, `src/engine/allocation.ts:49`, `src/engine/decide.ts:384`).
- A correction may also follow an attempt’s `linkedPaymentId` and create a failed overlay for that host payment (`src/engine/decide.ts:365`, `src/engine/decide.ts:387`).
- Card coverage and payment identities are separate fields. Stored cards carry occurrence revision and host fingerprint maps; proposal cards carry neither stamps nor application actions (`src/engine/types.ts:225`, `src/records/records.ts:153`).
- Decisions store engine inputs as generic JSON. Current replay reconstructs using evaluation state and has a fallback that manufactures a placeholder owner (`src/records/records.ts:150`, `src/engine/replay.ts:46`).

## Assumption Ledger

| # | Assumption | Status | Evidence |
|---|---|---|---|
| 1 | The stated active source exists at the stated revision. | verified | `git rev-parse HEAD` returned the exact stated commit. |
| 2 | The repair can remain inside the pure engine boundary. | verified | `src/engine/types.ts:92`, `src/engine/types.ts:282`, `src/engine/state.ts:49`. |
| 3 | Canonicalization already exists, but some nested collections remain unnormalized before parent ties. | verified | `src/engine/canonical.ts:70`, `src/engine/canonical.ts:95`; bindings, evidence lists, calendar collections and `replaces` are not recursively normalized there. |
| 4 | Financial and display readers currently share fallback selection. | verified | `claimAmount` returns a kind-specific selection or `anyAmount`; correction matching and card display both consume it (`src/engine/relate.ts:189`, `src/engine/owner.ts:631`, `src/engine/decide.ts:720`). |
| 5 | Receipt and credit matching can select an individual member before establishing a complete group and usable anchor. | verified | `src/engine/owner.ts:424`, `src/engine/owner.ts:438`, `src/engine/owner.ts:459`, `src/engine/owner.ts:706`. |
| 6 | Reports are dated claims without payment-attempt identities. | verified | `src/engine/types.ts:70`. |
| 7 | Split allocation populations are representable at the engine boundary. | verified | Allocation is an unconstrained typed record population; `cycleFacts` processes all allocations and groups them by attempt (`src/records/records.ts:123`, `src/engine/types.ts:53`, `src/engine/combine.ts:297`). |
| 8 | Last-held coverage alone does not cover every allocation reversed by a correction. | verified | Last-held selects one allocation, whereas the correction writer reverses every unreversed allocation for the attempt (`src/engine/allocation.ts:49`, `src/engine/decide.ts:384`). |
| 9 | Suspended and merged allocations without `reversedAt` belong to that correction footprint. | verified | `src/engine/allocation.ts:14`, `src/engine/decide.ts:384`. |
| 10 | Existing malformed-event guards distinguish repeated event indexes from duplicate kinds within one interpretation. | verified | `src/engine/decide.ts:112`, `src/engine/decide.ts:128`. |
| 11 | Statements can alter the ordinary watch endpoint through the next occurrence’s window. | verified | `src/engine/relate.ts:75`, `src/engine/relate.ts:110`. |
| 12 | The earlier-cycle zero-past-due path currently skips payment-settled occurrences. | verified | `isOpen` rejects combined-settled occurrences, and the statement loop requires `isOpen` (`src/engine/relate.ts:68`, `src/engine/decide.ts:978`). |
| 13 | Current replay capture omits the cached selection state. | verified | The loop caches units, but context records only its later state and coarse owner (`src/engine/decide.ts:184`, `src/engine/decide.ts:1038`, `src/engine/replay.ts:46`). |
| 14 | Keeping complete per-invocation state avoids relying on bill-local identity joins that the types do not enforce. | verified | Global attempt, allocation, occurrence and payment lookups exist (`src/engine/combine.ts:274`, `src/engine/combine.ts:285`, `src/engine/state.ts:57`, `src/engine/state.ts:211`). |
| 15 | A new replay envelope can remain within the existing generic Decision JSON contract. | verified | `src/records/records.ts:150`; public replay returns the outcome/rule/facts triple (`src/engine/replay.ts:15`). |
| 16 | Historical external decision migration is excluded only for this new repository. | verified | `/workspace/scratch/23f000ce3682/ep/AUTHORITY.md:46` records DF-01 with exactly that limitation. |
| 17 | The explicitly enumerated C7a union covers every host-payment occurrence reachable through a named attempt. | unverified | `APPROACH.md:76`–`86` does not define whether “named host-entry keys” includes host payments reached through `PaymentAttempt.linkedPaymentId`. That relation has an independent correction footprint (`src/engine/decide.ts:365`, `src/engine/decide.ts:387`). |

The proposed algorithms and future regression guarantees are treated as new behavior, not as existing premises. Prior gate opinions and approval status were not used as evidence.

## Verdict & Reasoning

**incomplete**

The direction fits the existing engine boundaries: preserve selection inputs for replay, separate financial meaning from display fallback, collect matching groups before placement, and project card coverage independently of ownership and options. C7a correctly recognizes that one attempt’s correction footprint can span several allocation occurrences.

Its declared occurrence union nevertheless leaves one existing relationship undefined: **a named attempt can affect a host payment through `linkedPaymentId`, even when that host payment’s occurrence is outside the attempt’s allocation set.**

The source does not derive this paired target from allocation placement. `pairOf` returns an explicit `linkedPaymentId` directly; the correction writer then emits a failed overlay for that payment (`src/engine/decide.ts:365`–`390`). Overlay effects belong to the host payment’s occurrence, and the store explicitly leaves that occurrence mapping to S6 (`src/store/effects.ts:119`–`122`).

A read-only source probe confirmed the distinction:

| Input | Result |
|---|---|
| Same-bill attempt `att`, allocated only to November 15, linked to host payment `p-linked` on October 15; unsigned numbered return | Review names `att`, anchored on November 15, with no explicit host-payment identity. |
| Identical state and claim with an accepted verified verdict | Correction writes `put_overlay(p-linked)`; October 15 changes from remaining `0` to `10000`. |

The explicit unit/last-held/unreversed-allocation expansion yields only November 15. “All named host-entry keys” might intend to include the linked October payment, but that inclusion is neither stated nor recoverable from the question’s explicit `payments` field. Inferring it would silently enlarge a contract on which the engine projection, S6 target mapping and stale-answer proof all depend.

This is a card-target seam gap. It does not require a product or scope decision, and it does not justify building application actions in this repair.

## Missing Elements

1. Define whether the non-picker occurrence union includes host payments reached through each named attempt’s existing `linkedPaymentId`, independently of allocation placement and explicit question payment lists. The complete-target guarantee must cover that relation, or identify an already enforced invariant that makes the extra occurrence impossible.
2. Include a discriminating coverage proof where the linked host payment occupies an occurrence outside every allocation occurrence of the named attempt. The proof must preserve the stated separation between coverage, anchor, options, actions and financial allocation.

## Resolution Record
