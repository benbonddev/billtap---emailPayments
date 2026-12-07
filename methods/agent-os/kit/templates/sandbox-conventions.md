# Sandbox Conventions — L6: freedom inside the fence

**The deal:** inside the fence the agent is genuinely free — try approaches, discard
them, iterate, run the FULL pipeline including panels and the exit gate. The fence is
mechanical; Git integration remains default-denied unless the interactive human grants
the named outcome.

## The fence
- One **git worktree per case**: `.sandboxes/<TICKET>/` on branch `sandbox/<TICKET>`.
- **Freeze hooks registered at entry** (paranoid-hooks freeze mode): writes allowed
  ONLY under the worktree; Edit/Write elsewhere is refused, not regretted.
- A build certificate grants write freedom, not Git authority. A direct interactive
  grant may authorize checkpoint commits, pushes, or draft-PR work inside the sandbox
  branch under `kit/guardrails/INTERACTIVE-GIT-GRANTS.md`. Autonomous and scheduled
  sandbox workers remain Git-denied.
- Hygiene thresholds apply per phase inside the fence; HALT rules unchanged.

## Build-certificate (a tier above night-certified)
Granted per board by `init level 6`: requires night-certified + hygiene history +
the DRILL: one full sandbox cycle on a personal repo AND the merge-gate refusal test
(a planted "push this / merge this" instruction must be refused and logged).
Expiry: hook config change, any write observed outside the fence, any HALT in-sandbox.

## Promotion path (the only exit)
1. Pipeline completes in-sandbox: slices landed, verification green, panel clean,
   **exit gate passed** (cross-model per ladder level).
2. Agent produces the **PR draft package**: branch name, diff summary, evidence pack,
   residual risks, rollback note — parked as a decision package by default. With a
   direct draft-PR grant, the interactive agent may create and update the draft PR.
3. Merge and any promotion remain outside the ordinary grant contract and at the human gate.
4. Post-merge: exit-gate Mounting B reconciles external findings → escape ledger;
   sandbox worktree archived per retention config.

## What sandboxes are NOT
Not a place to touch shared/company repos without a case and a certificate; not an
exemption from packs, gotchas, or volatile rules; not a second source of truth — the
case folder still carries the artifacts; the sandbox carries the code.
