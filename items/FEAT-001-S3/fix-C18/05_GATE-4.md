---
phase: vet2
status: cleared
verdict: fits-as-is
gate_round: 1
map_source: inline-unreviewed
date: 2026-12-21
---

# Gate Verdict: FEAT-001-S3 C7b non-picker coverage amendment

## Proposal (verbatim summary)

The amendment extends non-picker question coverage from placement and allocation keys to host occurrence keys reached through explicit payment links and existing implicit pairing. It preserves payment membership, placement, options, financial changes and action authority. Its proposed regressions distinguish explicit links, secondary implicit partners, repeated host payment IDs, evaluation-prefix changes and codec replay.

This gate addresses the scoped C7b question stated in APPROACH.md. Prior gate conclusions were not used as evidence.

## Inline Map

**inline — unreviewed**

Repository inspected: `/workspace/scratch/628c0886f810/emailpayments-resume-src`, clean at `7fede5571de0c24d696acc5c96f7fd839d2dc526`.

- The pure engine evaluates units against the state left by earlier proposals; `applyChanges` supplies the next state (`src/engine/decide.ts:180–201`).
- `CardSpec` separates occurrence coverage, named attempts, named user payments and picker options (`src/engine/types.ts:225–240`). Current non-picker question builders generally emit only their placement occurrence (`src/engine/decide.ts:668–683`, `822–855`).
- Correction pairing prefers an attempt’s explicit link; otherwise it computes the complete per-occurrence held map (`src/engine/decide.ts:365–371`). Correction changes reverse every unreversed allocation and may write a failed payment overlay (`src/engine/decide.ts:374–391`).
- Email rows originate from allocations on the requested key. Pairing considers the full eligible email and host populations, existing links, overlays and manual exclusions (`src/engine/combine.ts:203–233`, `297–335`).
- Overlay projection uses payment IDs, without a bill filter (`src/engine/combine.ts:333–343`). Question freshness belongs to the later application/finalizer boundary; existing card records already support occurrence lists and revision/fingerprint maps (`src/records/records.ts:153–157`; foundation `items/FEAT-001/design/DESIGN.md:364–394`).

## Assumption Ledger

Evidence paths below are relative to the inspected source repository.

| # | Assumption | Status | Evidence |
|---|---|---|---|
| 1 | Question construction has the current pre-unit evaluation state, including earlier in-call changes. | verified | `src/engine/decide.ts:180–201`, `634–656` |
| 2 | Occurrence coverage can be widened independently of placement, named identities and picker options. | verified | `src/engine/types.ts:225–240`; `src/engine/decide.ts:668–683`, `822–855` |
| 3 | A payment question remains distinct from a cycle picker. | verified | Non-picker identity fields at `src/engine/decide.ts:668–683`; picker options at `734–751`, `835–841` |
| 4 | The existing last-held rule selects one allocation and includes ended/suspended distinctions. | verified | `src/engine/allocation.ts:14–18`, `29–60` |
| 5 | A correction can affect secondary suspended or merged allocations: reversal tests only whether `reversedAt` is absent. | verified | `src/engine/decide.ts:384–385` |
| 6 | Correction’s explicit-link lookup uses the first matching attempt and takes precedence even when the linked host row is absent. | verified | `src/engine/decide.ts:366–371` |
| 7 | Without an explicit link, correction obtains its partner from the complete existing per-key pairing calculation. | verified | `src/engine/decide.ts:369–371` |
| 8 | Every key capable of producing an implicit partner has an allocation for that attempt. | verified | Email rows are emitted inside the allocation loop after the key test: `src/engine/combine.ts:297–329` |
| 9 | Correct implicit pairing requires competitors, existing links, effective overlays and manual exclusions. | verified | `src/engine/combine.ts:189–200`, `207–231` |
| 10 | Pairing produces selected partner IDs; collecting every plausible equal-amount entry would change its meaning. | verified | Greedy candidate selection and `taken` handling at `src/engine/combine.ts:218–231` |
| 11 | A failed overlay can affect every supplied occurrence containing its payment ID, including another bill’s row. | verified | Overlay collection has payment-ID membership alone at `src/engine/combine.ts:333–343`; arithmetic applies that overlay at `104–118` |
| 12 | The public input shape does not enforce uniqueness of payment IDs across host occurrences or bills. | verified | `src/ports/host.ts` supplies payment arrays; `src/engine/types.ts:53–67` supplies unrestricted host arrays; lookup/projection behavior is explicit at `src/engine/combine.ts:274–277`, `333–343` |
| 13 | Attempt IDs and host payment IDs are separate identities, even when their text is equal. | verified | Separate `CardSpec.attempts`/`payments` at `src/engine/types.ts:235–238`; pairing requires an explicit association or selected map result at `src/engine/decide.ts:366–371` |
| 14 | Current generic card records can carry the wider key set without a durable shape addition. | verified | `src/records/records.ts:153–157` |
| 15 | The generic store does not itself complete host-payment occurrence revision propagation or application card stamping. | verified | Overlay occurrence propagation is assigned to S6 at `src/store/effects.ts:119–122`; finalizer and action contracts are defined at foundation `items/FEAT-001/design/DESIGN.md:364–394` |
| 16 | Current replay returns only outcome, rule and facts, so full card-key replay proof needs the proposed internal proposal reconstruction seam. | verified | `src/engine/replay.ts:15–19`, `63–64` |

The widened coverage calculation and its regressions are proposed behavior, not assumed existing behavior. Their unrun implementation proof does not establish a built guarantee.

## Verdict & Reasoning

**fits-as-is**

C7b follows the existing engine boundaries. It derives a coverage projection from the same evaluation snapshot and association semantics already used by corrections, while leaving the correction’s chosen placement and partner unchanged.

The explicit-link branch precisely preserves `pairOf`’s precedence and absence semantics. A missing linked host row therefore adds no invented occurrence and does not activate an implicit fallback.

The implicit branch has a finite, source-grounded search domain. `cycleFacts` cannot emit an email row for an attempt without an allocation on that key. Computing the complete existing pairing map for each such supplied key therefore retains every defined partner without substituting a new equal-amount matching policy.

The final payment-ID scan is necessary. Overlay readers can affect a host row outside the attempt’s allocations, and their reach is not bill-filtered. Including every supplied occurrence containing a selected ID matches that existing behavior; sorting and deduplicating keys preserves deterministic coverage.

The amendment also preserves the important semantic distinctions:

- Coverage keys do not become payment choices, picker options or action authority.
- Unreversed allocation coverage and last-held coverage remain independent.
- Repeated payment IDs contribute all affected keys without requiring an unsupported uniqueness guarantee.
- Pairing is recomputed for the current prefix rather than reused across changed evaluation states.

C18-7k and C18-7l provide discriminating ship criteria for the newly exposed paths. The October balance control distinguishes a financially affected linked occurrence from display placement. The implicit-partner controls distinguish the selected partner from competitors, exclusions and text-only ID coincidences.

The existing schema already supports the expanded projection. S6’s secondary-key stamping and stale-action proof remain explicit obligations, consistent with the existing application boundary. No architectural opening is required for this amendment.

## Resolution Record
