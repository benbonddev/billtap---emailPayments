# Decisions

Append-only rulings. `IN-FORCE.md` is generated from this file.

## D-001: Split the module work into a foundation stage and a per-slice stage
- Decider: owner
- Authority: the owner's answer in the coordinator session of 2026-12-05 ("yes"), accepting the coordinator's proposal quoted below
- Advice: the coordinator's proposal; `module-coordinator-feature` (one design method per feature item, recorded on the parent and each slice); `agent-os.lock.yaml` (methods change only between items)
- Disposition: adopt
- Reach: module
- Item: FEAT-001, FEAT-002
- Supersedes: none

FEAT-001 becomes the foundation stage, designed once with `design-plan-next` as the lock
already selects. Its design covers the architecture of the whole module and every contract
between its components, reviewed up front, but its slices build only the foundation: the
record model and evidence ledger, the pure decision engine, the email-store commit, and the
fake host, fake mailbox and testbed, proving the module portions of integration exercises 20,
21 and 22 as `context/SCOPE.md` requires. It ends with its own stage terminal review.

FEAT-002 is the rest of the v2.13 module (detection and trust, mail and scheduling, Auto and
the rollout switches, data controls, the executable scenario catalog), cut into slices whose
each design runs `design-module-evolution` against the module FEAT-001 built. FEAT-002 may be
split into further feature items when its slice list is ruled.

The acceptance claim "module accepted for host integration", which `context/SCOPE.md` and the
FEAT-001 item mandate attach to FEAT-001, moves to the last stage of the module work (FEAT-002,
or the last item it is split into). Nothing else changes: the product behavior is still the
v2.13 design, BillTap remains a read-only reference, and BillTap modifications remain the
owner's later Phase 2.

The coordinator's proposal, as the owner answered it:

> FEAT-001: foundation — `design-plan-next` (the locked method). The whole module's
> architecture and every contract between its components, designed and reviewed up front. It
> builds only the first slices: the record model and evidence ledger, the pure decision engine,
> the email-store commit, and the fake host, mailbox and testbed. It proves exercises 20, 21 and
> 22, then gets a terminal review. Between items, you approve one lock change: add
> `design-module-evolution` to the lock's feature methods. I write the module binding it needs.
> FEAT-002 and later — `design-module-evolution`, slice by slice: the remaining work. Each slice
> gets its own blind research against the code that exists by then, a draft, the architect's
> advice and review cycles before it's built. FEAT-001 currently claims "module accepted for
> host integration", meaning the whole module. Under this split it would become the foundation
> stage, and that acceptance claim would move to the final stage.

## D-002: Add design-module-evolution to the lock's feature methods
- Decider: owner
- Authority: the owner's approval of D-001 in the coordinator session of 2026-12-05, which included this lock change
- Advice: the lock's own comment, which names `design-module-evolution` with `plan-review-ultimate` and `project-architect` as the form it takes when a module moves to it
- Disposition: adopt
- Reach: module
- Item: none
- Supersedes: none

`agent-os.lock.yaml` lists `design-module-evolution` as a second feature option, with
`plan-review-ultimate` as its review and `project-architect` as its architect. `design-plan-next`
stays first, so it remains the default; FEAT-001 records `design-plan-next`. The change is made
now, while no item is active, which is the "between items" the lock requires. The agent-os commit
does not change. FEAT-002 also needs a module binding (`MODULE-BINDING.yaml` and a module context
page) before its first slice design runs; that is FEAT-002's own setup work, not part of this
ruling.

## D-003: The module is an independent implementation; the prior BillTap code is neither inspected nor copied
- Decider: owner
- Authority: the owner's instruction in the coordinator session of 2026-12-05, verbatim: "also inspection of  prior implementation  and copying of it is out of scope, you are doing your own implementation , not copying someone else work, which may not be even correct"
- Advice: none
- Disposition: adopt
- Reach: module
- Item: FEAT-001, FEAT-002
- Supersedes: none

BillTap contains earlier, unwired code in the same problem space: `src/services/email-payments/`
with its tests under `__tests__/services/email-payments/`, and orphaned tests under
`__tests__/services/email-payment-detection/`. No agent working on this module reads, inspects,
reuses or copies any of it, in design, research, review or build. The module is designed from the
v2.13 specs and built as this repository's own implementation.

What the module may still rely on is the bare fact that these paths exist and are occupied in
BillTap at the pinned commit, so the design must not assume `src/services/email-payments/` is free
when it chooses the module's handback location. What becomes of that code in BillTap is the
owner's Phase 2.

Applied at once in FEAT-001: the four research missions that inspected it (M-8, M-9, M-10, M-15)
were stopped before writing any report and withdrawn; no finding from them exists. The mission
drafter's notes, which described that code from a light browse, are not used. Any other research
report that happens to mention that code is folded without those parts. BillTap's shared tooling
(compiler, Jest, lint, type-check scripts) remains a permitted toolchain reference, except files
that belong to that code (`tsconfig.email-payments.json`, `scripts/check-email-payments-boundaries.js`
and the npm scripts that run it), which are not used.

## D-004: The owner raises every review-cycle ceiling by eight
- Decider: owner
- Authority: the owner's answer in the coordinator session of 2026-12-05 to the FEAT-001 decision card DC-1 (the design had used all ten review cycles of its lineage with two verified High findings open), verbatim: "I raise all review cycles by 8 more"
- Advice: the coordinator's DC-1 recommended a re-cut on the host-contract premise within the remaining three of fifteen total cycles; the owner chose instead to raise the ceilings
- Disposition: adopt
- Reach: module
- Item: FEAT-001
- Supersedes: none

Every review-cycle ceiling that applies to this module's work is eight cycles higher than the method's
default. For `design-plan-next`: ten cycles per lineage becomes eighteen, and the fifteen-cycle total
across lineages becomes twenty-three. FEAT-001's design continues on lineage L1 (10 of 18 used, 12 of 23
in total), so no re-cut is needed to go on. The ruling raises the brake only: every cycle still runs
as the method requires (blind reviewer, disposition, fold, closing confirmation), the fuel gauge still
freezes a design that stops changing, and exhaustion at the new ceiling still parks for the owner. The
coordinator reads "all review cycles" as also covering any capped review loop in later stages of this
module (for example the build's per-slice review rounds), each raised by eight; an owner ruling can
narrow that.
