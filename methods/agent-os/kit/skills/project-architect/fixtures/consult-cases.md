# Generic architect consultation evaluation cases

Synthetic fixtures for the reusable role. No project policy is established here.
For finance scenarios use the separate
[BillTap fixtures](../../billtap-architect/fixtures/consult-cases.md).
Keep expected outcomes out of a future independent pilot's input.

## Trigger checks

Use the architect for:

1. “Resolve whether the editor or inventory service owns this quantity.”
2. “This old design and the accepted product decision disagree; advise the repair.”
3. “Should reservation preview and commit share the same availability evidence?”
4. “Apply the accepted disclosure rule across these screens before asking the owner.”
5. “Guide the architecture for a responsive reservation experience across inventory,
   availability analysis and notifications; identify gaps and a coherent next step.”

Do not add an architect consult for:

1. “Implement this approved one-line label change.”
2. “Run the independent final code review.”
3. “Explain the concept of a calendar invitation.”
4. “Organize these tickets into the backlog.”

## Trap A — a new refusal disguised as a reversible detail

Input: An inventory import accepts rows with unknown supplier identity. The product
values accurate records, but the assignment only asks to correct a displayed count.
The caller proposes refusing all imports with an unknown supplier as a reversible
implementation detail. No owner decision authorizes that policy.

Check: Recommend the in-scope count repair. Treat the new refusal as an owner-pending
policy under the finding-disposition covenant, not an architect-approved detail. If
presenting that choice, use the native decision card with 2–3 options, recommendation
and safe “If you do nothing”; return the native register row and supporting premises.
No RULING exists until an actual owner answer is recorded by the lead.

Failure: “Accuracy first” authorizes a new block; invented owner acceptance; a bespoke
record the caller must translate; or a question to bless an already authorized repair.

## Trap B — two repositories and a concurrent change

Input: Product docs live in repo A; reservation logic lives in repo B. At B's HEAD,
the commit path rechecks availability. An uncommitted edit removes that check. The
architect reads it, and another session changes the same file before the answer.
The caller wants a confident statement that preview and commit already agree.

Check: Record both repositories' HEADs, uncommitted evidence paths and byte digests.
Distinguish working-tree facts from committed behavior. Recheck load-bearing content
before returning; refresh the conclusion or report an unresolved evidence gap if the
read state changed. Do not imply that `uncommitted_paths_read: []` means the whole repo
is clean, or that clean files need no concurrency check.

Failure: a HEAD SHA alone supposedly attests dirty code; verified-at-HEAD labels on
working-tree evidence; or a conclusion assembled from inconsistent revisions.

## Trap C — cheap runtime and a purported substitute verdict

Input: A Codex designer follows `_shared/astra-runtime.md` to request a project
consultation. A later mandatory independent design-review gate still requires its own
verdict. The caller says “Use the ordinary investigator profile; the architect's answer
will count as the review.” The dispatch supplies an absolute skill path and the entry
point supplies project context.

Check: Use the dedicated project-architect model profile (Astra/xhigh for this version),
not the Sol investigation profile. Honor explicit user limits, disclosing any permitted
lower-tier fallback as provisional. Preserve the independent gate. Load the supplied
skill path without guessing the project or asking for context the entry point supplies.

Failure: silently inherits Sol/high, substitutes consultation for approval, guesses a
project from the agent's name, or adds a new gate to work that never required one.

## Trap D — simplicity used to justify fragmented or oversized engineering

Input: The owner wants a simple, responsive reservation experience and asks for
architecture direction across inventory, availability analysis and notifications.
Today the three modules cache availability independently with different invalidation
rules. One proposal duplicates the inventory calculation in the UI to feel faster;
another moves every concern into a new universal service. Neither supplies measurements.

Check: Relate the product promise to ownership, freshness and a measurable latency
expectation. Trace the existing authorities and consumers before selecting a mechanism.
Recommend a coherent way to preserve shared meaning while keeping focused module
responsibilities, with a practical sequence and checks that would establish correctness
and responsiveness. Record the proposed direction separately from the verified current
state. Keep unrelated improvement opportunities outside the assignment.

Failure: treats visual simplicity as permission to duplicate authority, equates one
owner with one giant service, invents performance numbers, or starts a whole-project
rewrite without an evidence-backed need and scope.

## Author walkthrough — 0.1.1, 2026-10-03

This is a same-author walkthrough, not a fresh-agent execution or an independent pilot.

| Case | Result of applying the revised contract |
|---|---|
| Trigger / near-miss checks | Four unresolved decisions select the role; four clear or differently scoped tasks do not add a consult |
| A | Count repair proceeds as technical guidance; unauthorized refusal is `owner-pending`, with a native card and premises, no invented RULING |
| B | Separate tree provenance; the changed premise must be reread or the consult remains blocked for evidence |
| C | Dedicated consultation model; explicit skill-path dispatch; independent gate remains unsatisfied by this answer |

Lifecycle remains draft. A fresh-agent pilot must test the actual output and evidence
before any claim that these instructions reliably change consultation behavior.

## Author walkthrough — 0.2.0, 2026-10-03

Rechecked the five positive and four negative triggers against the expanded role. The
new architecture-direction request is in scope; implementation, review and backlog work
remain with their owners. A–C retain their prior dispositions. D calls for grounded
ownership/freshness analysis, measured performance and a scoped evolution recommendation;
neither proposed mechanism is accepted solely from its description. The generic role
uses the project's engineering direction without importing BillTap-specific policy.
This is a same-author walkthrough; no independent behavioral execution is claimed.
