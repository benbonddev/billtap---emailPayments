# Evidence stays current, and the readiness check

A design reaches review only with evidence that applies to it as it stands now. After prepare,
revise and fold, only the checks whose support changed run again, so nothing restarts from scratch.

## The recheck rule

- Every new or changed change entry needs change research that covers it. An entry whose Where,
  After, Relies on or Must keep true changed is changed, even under the same id.
- Every added or changed premise the design depends on needs a fresh verifier answer.
- A change to the code a report read, or to a ruling it relied on, reopens the evidence that rests on
  it.
- Evidence that covers only an earlier draft cannot approve the current one.
- Every report names the draft revision and the commit it covers.

**The exception: a disproved contract.** When a review or a check shows the design assumed an
existing contract that the code does not provide, every contract the design relies on is re-verified
before the next review cycle, changed or not. This is `plan-review-ultimate`'s class sweep
(`_shared/review-contract.md`, "Assumed-contract findings"). The designer lists every such contract
as a premise; the verifier answers them all, keeping contracts seen in code apart from contracts
specified for later work. It uses the existing roles and counts against the research limit.

## The evidence index

The main keeps `EVIDENCE.md` in the work folder (`_shared/feature-deep/records.md`, "Evidence index"): which
round currently covers each premise and change entry, the commit each read, the level each reached
(specified, built, available), and which answers are superseded or reopened. The readiness check and
the architect both read it. The latest report alone is not the evidence set: later rounds cover only
what changed, so still-valid earlier rounds stay listed.

## Impact dispositions

The designer records the outcome of every material item in every change report in `DISPOSITIONS.md`.
Each ends in one of five states:

| Disposition | What the settled design must show |
| --- | --- |
| Change required | The Build item that owns it, and how acceptance observes it. In the `architecture` preset, which has no Build items: the decision, contract or group that owns it, and the acceptance obligation that will observe it once a slice builds it |
| Behaviour kept | The obligation to keep it, and the check that proves it |
| Verified safe | The evidence that the change does not affect it |
| Outside this unit | Boundary evidence, and the owner of any work owed |
| Unresolved | The decision it affects and the next investigation; a material one blocks review |

The table goes to the readiness check, not to the reviewer.

## The readiness check (step 8)

Before any review the main checks five things:

1. Every required outcome and acceptance criterion of the unit is covered.
2. Every material discovery of a change report has a disposition.
3. Every changed entry and premise has evidence for the current draft, as `EVIDENCE.md` shows.
4. No unresolved material dependency remains that the design's correctness depends on. Any remaining
   unknown is outside that reliance, or sits behind a defined investigation or pilot with observable
   pass, stop and fallback conditions. Recording an unknown does not by itself make the design ready.
5. The rulings separate settled decisions from pending ones.

A pass sends the reviewer its one-line handoff and nothing else. A failure goes to the role that can
fix it:

| Readiness failure | Goes to |
| --- | --- |
| Missing or stale facts | The premise check, or a mission and research round |
| Missing Build coverage, acceptance or disposition | The designer, to revise or fold |
| An unsettled decision within the mandate | The main's ruling, with the architect if needed |
| A decision outside the mandate | The owner, as a decision card; the dependent work waits |

Another research round never fixes missing design work, and another verifier never makes a ruling.
