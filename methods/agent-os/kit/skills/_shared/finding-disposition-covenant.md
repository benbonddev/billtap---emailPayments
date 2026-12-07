# The finding-disposition covenant
<!-- kit/skills/_shared/ · v1.2.0 · Governs EVERY session that receives findings —
     skill-mounted or naked, design or implementation. A reviewer's job is to flag; the
     adjudication step between the flag and the act is the designer's, and this covenant
     makes it mandatory. It constrains SEQUENCE, never content. -->

**A review finding is testimony, not a work order.** Before acting on any finding —
from a reviewer, a subagent, a colleague, or your own earlier pass; under any heading
(finding, observation, residual, premise check, opportunity, a note inside a clean
verdict): any statement that required behavior is incorrect enters here. Only a
suggestion that claims nothing is incorrect is exempt, and it is adopted or declined
with a reason.

1. **Verify the premise firsthand.** Flagged behavior may be intentional. Check
   history, config, comments, docs — or ask. "Flagged" is not "wrong." Separate what the
   finding **verified** (its cites), what it **inferred**, and what it **proposed**; a
   proposed remedy is a claim like any other.
2. **Check scope authority.** A fix outside the original ask is never
   self-authorized — however good it looks. Route it: chip to the backlog, or
   surface it as a question. New *policies* (blocking, gating, enforcement) **not
   already authorized by the assignment** are recommendations for a human decision,
   never in-scope remediation; implementing an explicitly authorized policy is in scope,
   and material policy choices the authorization leaves open still go to the proper
   decision owner.
3. **Record the disposition, then act.** One line carrying three separate answers;
   one evidence anchor may support several, and a label never substitutes for one.
   **Truth** — what is established about the reported behavior or the proposed
   candidate: `confirmed · confirmed-in-different-form (say which part) · refuted
   (the distinguishing observation) · intentional (the intent evidence) ·
   already-remediated (the fixing code) · inconclusive (proposition · next check)`.
   **Relationship** — what the authorized outcome would leave wrong if this were
   unresolved: `owed (the required behavior, its authority, the path) · unrelated
   (the boundary evidence) · opportunity · pending (next check)`. The authorized
   outcome is read from the assignment, the governing contracts and the preservation
   obligations the work carries — for a fix, the item's required behavior; for a
   feature, the story's acceptance criteria and what it must not break — never from
   the chosen patch. Origin — pre-existing, not worsened, another module, no current
   caller — establishes neither answer.
   **Closure** — what the current candidate has done about it: `open · addressed
   (the mechanism, owner and acceptance observation) · inapplicable (the evidence) ·
   superseded (the authority, and the replacement obligation recorded separately) ·
   needs-human`. In a design, `addressed` means a grounded mechanism, an owning slice,
   exact contract changes and an acceptance observation that would detect failure —
   never an implemented or tested fix. In implementation, `addressed` means observed
   proof of the required behavior at its final consumer. A pending relationship and an
   inconclusive truth both stay `open` to their next discriminating check and never
   support clearance — with one exception: when evidence independently shows the claim
   could not affect any owed obligation even if true, record truth `inconclusive`,
   relationship `unrelated` with that boundary evidence, closure `inapplicable`, and
   never present it as a refutation. An opportunity carries no severity; unadopted it
   never blocks an otherwise ready candidate; adopted it is a design change that takes
   normal routing and confirmation. `chipped` is a routing note on an `unrelated`
   relationship, not a closure.

**Discrimination rule.** Refuting a finding names the disputed proposition and the
observation that distinguishes your explanation from the finding's under its stated
conditions; an explanation that is merely compatible with the finding refutes nothing.
Excluding or narrowing a finding instead needs evidence of the applicable boundary or
authority, and never requires pretending the finding is false. **Label rule.** A
supported defect that leaves the authorized outcome, an owed obligation, a dependency
or required preservation wrong stays `open` whatever it is called — deferred, residual,
accepted, chipped, a declined option, a reviewer's note. Only evidence that the
obligation is satisfied, inapplicable or changed by applicable authority closes it.

Acting on a finding without a recorded disposition is the violation — even when the
fix would have been right. Strong models pass through this in one honest line;
mechanical models are forced into the judgment moment instead of around it. The
interior — which answers, on what evidence — is entirely yours.
